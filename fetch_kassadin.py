import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

API_KEY = os.environ.get("RIOT_API_KEY", "").strip()
if not API_KEY:
    raise RuntimeError("Defina a variável de ambiente RIOT_API_KEY")

HISTORY_FILE = "history.json"
MATCHES_PER_ACCOUNT = 25

ACCOUNTS = [
    {"key": "acc1", "nick": "Lontra#9120", "platform": "jp1", "routing": "asia"},
    {"key": "acc2", "nick": "Julia Malvada#br3", "platform": "jp1", "routing": "asia"},
    {"key": "acc3", "nick": "Lontr4#br2", "platform": "br1", "routing": "americas"},
]

KEYSTONE_NAMES = {
    8112: "Eletrocutar",
    8021: "Agilidade nos Pés",
    8369: "Primeiro Ataque",
    8010: "Conquistador",
    8229: "Cometa Arcano",
    8214: "Invocar Aery",
    8230: "Ímpeto Gradual",
    8128: "Colheita Sombria",
    8437: "Aperto dos Mortos-Vivos",
}

SUMMONER_NAMES = {
    1: "SummonerBoost",
    3: "SummonerExhaust",
    4: "SummonerFlash",
    6: "SummonerHaste",
    7: "SummonerHeal",
    11: "SummonerSmite",
    12: "SummonerTeleport",
    14: "SummonerDot",
    21: "SummonerBarrier",
}

SKILL_SLOT_MAP = {1: "Q", 2: "W", 3: "E", 4: "R"}


def riot_get(url: str, retries: int = 3):
    req = urllib.request.Request(
        url,
        headers={
            "X-Riot-Token": API_KEY,
            "User-Agent": "Mozilla/5.0",
        },
    )
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                retry_after = float(e.headers.get("Retry-After", "2"))
                time.sleep(max(retry_after, 1.5))
                continue
            if e.code >= 500 and attempt < retries - 1:
                time.sleep(1.5 * (attempt + 1))
                continue
            raise

def get_puuid(game_name: str, tag_line: str, routing: str) -> str:
    gn = urllib.parse.quote(game_name, safe="")
    tl = urllib.parse.quote(tag_line, safe="")
    url = f"https://{routing}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/{gn}/{tl}"
    return riot_get(url)["puuid"]


def get_match_ids(puuid: str, routing: str, count: int) -> list:
    url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/by-puuid/{puuid}/ids?start=0&count={count}"
    return riot_get(url)


def get_match(match_id: str, routing: str) -> dict:
    url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/{match_id}"
    return riot_get(url)


def get_timeline(match_id: str, routing: str) -> dict:
    url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/{match_id}/timeline"
    return riot_get(url)


def get_primary_rune(me: dict) -> str:
    try:
        styles = me.get("perks", {}).get("styles", [])
        if styles:
            perk_id = styles[0].get("selections", [{}])[0].get("perk")
            if perk_id in KEYSTONE_NAMES:
                return KEYSTONE_NAMES[perk_id]
    except Exception:
        pass
    return ""


def get_full_perks(me: dict) -> dict:
    try:
        styles = me.get("perks", {}).get("styles", [])
        if len(styles) >= 2:
            return {
                "primaryStyle": styles[0].get("style"),
                "primary": [s.get("perk") for s in styles[0].get("selections", [])],
                "subStyle": styles[1].get("style"),
                "secondary": [s.get("perk") for s in styles[1].get("selections", [])],
            }
    except Exception:
        pass
    return {}


def find_opponent(participants: list, me: dict):
    my_team = me.get("teamId")
    my_pos = me.get("teamPosition") or me.get("individualPosition")
    if my_pos and my_pos != "INVALID":
        for p in participants:
            if p.get("teamId") != my_team and (
                p.get("teamPosition") == my_pos or p.get("individualPosition") == my_pos
            ):
                return p
    for p in participants:
        if p.get("teamId") != my_team and p.get("teamPosition") == "MIDDLE":
            return p
    return None


def extract_timeline_details(timeline: dict, my_pid: int, opp_pid: int | None):
    frames = timeline.get("info", {}).get("frames", [])
    build_path = []
    skill_order = []
    laning = {}

    for frame in frames:
        for ev in frame.get("events", []):
            ev_type = ev.get("type")
            ts_min = round(ev.get("timestamp", 0) / 60000)

            if ev.get("participantId") == my_pid:
                if ev_type == "SKILL_LEVEL_UP" and ev.get("levelUpType") == "NORMAL":
                    slot = ev.get("skillSlot")
                    if slot in SKILL_SLOT_MAP and len(skill_order) < 18:
                        skill_order.append(SKILL_SLOT_MAP[slot])
                elif ev_type == "ITEM_PURCHASED":
                    item_id = ev.get("itemId")
                    if item_id and item_id not in (2003, 2055, 3340, 3363, 3364):
                        build_path.append({"id": item_id, "min": ts_min})

    if len(build_path) > 12:
        build_path = build_path[-12:]

    idx_15 = min(15, len(frames) - 1) if frames else -1
    if idx_15 >= 0:
        pf = frames[idx_15].get("participantFrames", {})
        me_f = pf.get(str(my_pid), {})
        opp_f = pf.get(str(opp_pid), {}) if opp_pid else {}

        me_cs = me_f.get("minionsKilled", 0) + me_f.get("jungleMinionsKilled", 0)
        opp_cs = opp_f.get("minionsKilled", 0) + opp_f.get("jungleMinionsKilled", 0)
        me_gold = me_f.get("totalGold", 0)
        opp_gold = opp_f.get("totalGold", 0)
        me_xp = me_f.get("xp", 0)
        opp_xp = opp_f.get("xp", 0)

        laning = {
            "meGold": me_gold,
            "oppGold": opp_gold,
            "goldDiff": me_gold - opp_gold,
            "meCs": me_cs,
            "oppCs": opp_cs,
            "csDiff": me_cs - opp_cs,
            "meXp": me_xp,
            "oppXp": opp_xp,
            "xpDiff": me_xp - opp_xp,
        }

    return build_path, skill_order, laning


def load_existing() -> list:
    if not os.path.exists(HISTORY_FILE):
        return []
    try:
        with open(HISTORY_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []


def main():
    existing = load_existing()
    seen_ids = {
        str(item.get("matchId")).strip().lower()
        for item in existing
        if item.get("matchId")
    }
    new_entries = []

    for acc in ACCOUNTS:
        game_name, tag_line = acc["nick"].split("#", 1)
        print(f"Buscando {acc['nick']} ({acc['platform'].upper()})...")
        try:
            puuid = get_puuid(game_name, tag_line, acc["routing"])
            match_ids = get_match_ids(puuid, acc["routing"], MATCHES_PER_ACCOUNT)
        except Exception as e:
            print(f"Erro ao buscar conta {acc['nick']}: {e}")
            continue

        for match_id in match_ids:
            norm_id = str(match_id).strip().lower()
            if norm_id in seen_ids:
                continue
            time.sleep(0.25)
            try:
                match = get_match(match_id, acc["routing"])
            except Exception as e:
                print(f"Erro em {match_id}: {e}")
                continue

            info = match.get("info", {})
            participants = info.get("participants", [])
            me = next((p for p in participants if p.get("puuid") == puuid), None)
            if not me or me.get("championName") != "Kassadin":
                continue

            opp = find_opponent(participants, me)
            opponent_name = opp.get("championName", "Desconhecido") if opp else "Desconhecido"
            my_pid = me.get("participantId")
            opp_pid = opp.get("participantId") if opp else None

            build_path, skill_order, laning = [], [], {}
            try:
                time.sleep(0.25)
                timeline = get_timeline(match_id, acc["routing"])
                build_path, skill_order, laning = extract_timeline_details(timeline, my_pid, opp_pid)
            except Exception as e:
                print(f"Sem timeline para {match_id}: {e}")

            if opp:
                laning["meDmg"] = me.get("totalDamageDealtToChampions", 0)
                laning["oppDmg"] = opp.get("totalDamageDealtToChampions", 0)

            win = bool(me.get("win"))
            ts_ms = info.get("gameEndTimestamp") or info.get("gameStartTimestamp") or 0
            played_at = (
                datetime.fromtimestamp(ts_ms / 1000, tz=timezone.utc).strftime("%d/%m/%Y")
                if ts_ms
                else datetime.now().strftime("%d/%m/%Y")
            )
            k, d, a = me.get("kills", 0), me.get("deaths", 0), me.get("assists", 0)
            rune = get_primary_rune(me)
            summ1 = SUMMONER_NAMES.get(me.get("summoner1Id"), "SummonerFlash")
            summ2 = SUMMONER_NAMES.get(me.get("summoner2Id"), "SummonerDot")

            final_items = [me.get(f"item{i}", 0) for i in range(6) if me.get(f"item{i}", 0)]

            entry = {
                "id": f"auto_{match_id}",
                "matchId": match_id,
                "account": acc["key"],
                "champion": opponent_name,
                "result": "win" if win else "loss",
                "rune": rune,
                "note": f"KDA {k}/{d}/{a} (auto)",
                "playedAt": played_at,
                "timestamp": ts_ms,
                "durationMin": round(info.get("gameDuration", 0) / 60),
                "summoners": [summ1, summ2],
                "items": final_items,
                "buildPath": build_path,
                "skillOrder": skill_order,
                "perks": get_full_perks(me),
                "laning": laning,
            }
            new_entries.append(entry)
            seen_ids.add(norm_id)

    merged = existing + new_entries
    merged.sort(key=lambda x: x.get("timestamp", 0), reverse=True)

    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)

    print(f"Concluído: {len(new_entries)} novas partidas de Kassadin adicionadas.")


if __name__ == "__main__":
    main()