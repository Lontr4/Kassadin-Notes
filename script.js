const STORAGE_KEY = "kassadin_matchups_spreadsheet_v2";
const RUNE_STORAGE_KEY = "kassadin_custom_runes_v1";
const DDRAGON_BASE = "https://ddragon.leagueoflegends.com";
const RUNE_ICON_BASE = "https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles";

const RUNE_ICONS = {
  "Eletrocutar": `${RUNE_ICON_BASE}/Domination/Electrocute/Electrocute.png`,
  "Agilidade nos Pés": `${RUNE_ICON_BASE}/Precision/FleetFootwork/FleetFootwork.png`,
  "Primeiro Ataque": `${RUNE_ICON_BASE}/Inspiration/FirstStrike/FirstStrike.png`,
  "Conquistador": `${RUNE_ICON_BASE}/Precision/Conqueror/Conqueror.png`,
  "Cometa Arcano": `${RUNE_ICON_BASE}/Sorcery/ArcaneComet/ArcaneComet.png`,
  "Impacto Repentino": `${RUNE_ICON_BASE}/Domination/SuddenImpact/SuddenImpact.png`,
  "Caça Suprema": `${RUNE_ICON_BASE}/Domination/UltimateHunter/UltimateHunter.png`,
  "Presença de Espírito": `${RUNE_ICON_BASE}/Precision/PresenceOfMind/PresenceOfMind.png`,
  "Golpe de Misericórdia": `${RUNE_ICON_BASE}/Precision/CoupDeGrace/CoupDeGrace.png`,
  "Faixa de Fluxo de Mana": `${RUNE_ICON_BASE}/Sorcery/ManaflowBand/ManaflowBand.png`,
  "Tempestade Crescente": `${RUNE_ICON_BASE}/Sorcery/GatheringStorm/GatheringStorm.png`,
  "Osso Revestido": `${RUNE_ICON_BASE}/Resolve/BonePlating/BonePlating.png`,
  "Ventos Revigorantes": `${RUNE_ICON_BASE}/Resolve/SecondWind/SecondWind.png`,
  "Entrega de Biscoitos": `${RUNE_ICON_BASE}/Inspiration/BiscuitDelivery/BiscuitDelivery.png`,
  "Calçados Mágicos": `${RUNE_ICON_BASE}/Inspiration/MagicalFootwear/MagicalFootwear.png`
};

const SUMMONER_SPELL_OPTIONS = [
  { id: "SummonerFlash", label: "Flash" },
  { id: "SummonerDot", label: "Ignite" },
  { id: "SummonerTeleport", label: "TP" },
  { id: "SummonerBarrier", label: "Barrier" },
  { id: "SummonerBoost", label: "Cleanse" },
  { id: "SummonerExhaust", label: "Exhaust" },
  { id: "SummonerHaste", label: "Ghost" },
  { id: "SummonerHeal", label: "Heal" }
];

let selectedMatchupSpells = ["SummonerFlash", "SummonerDot"];

function parseSpellsFromSetup(setupStr) {
  const s = String(setupStr || "").toLowerCase();
  const found = [];
  if (s.includes("flash")) found.push("SummonerFlash");
  if (s.includes("ignite")) found.push("SummonerDot");
  if (s.includes("teleport") || /\btp\b/.test(s)) found.push("SummonerTeleport");
  if (s.includes("barrier") || s.includes("barreira")) found.push("SummonerBarrier");
  if (s.includes("cleanse") || s.includes("purificar")) found.push("SummonerBoost");
  if (s.includes("exhaust") || s.includes("exaust")) found.push("SummonerExhaust");
  if (s.includes("ghost") || s.includes("fantasma")) found.push("SummonerHaste");
  if (s.includes("heal") || s.includes("curar")) found.push("SummonerHeal");
  return found.slice(0, 2);
}

function getMatchupSpells(m) {
  if (Array.isArray(m?.spells) && m.spells.length > 0) return m.spells.slice(0, 2);
  const parsed = parseSpellsFromSetup(m?.setup);
  return parsed.length > 0 ? parsed : ["SummonerFlash", "SummonerDot"];
}

function renderMatchupSpellsInline(spells) {
  if (!Array.isArray(spells) || spells.length === 0) return "";
  return `
    <span class="matchup-spells-inline">
      ${spells.map((sp) => `<img class="matchup-spell-mini" src="${getSpellIconUrl(sp)}" alt="${escapeHtml(sp)}" title="${escapeHtml(SUMMONER_SPELL_OPTIONS.find((o) => o.id === sp)?.label || sp)}" loading="lazy" />`).join("")}
    </span>
  `;
}

function renderSpellPicker() {
  const picker = document.getElementById("matchupSpellPicker");
  const hidden = document.getElementById("matchupSpellsInput");
  if (!picker) return;
  if (hidden) hidden.value = selectedMatchupSpells.join(",");

  picker.innerHTML = SUMMONER_SPELL_OPTIONS.map((sp) => {
    const isActive = selectedMatchupSpells.includes(sp.id);
    return `
      <button type="button" class="spell-pick-btn ${isActive ? "active" : ""}" data-spell-pick="${sp.id}">
        <img src="${getSpellIconUrl(sp.id)}" alt="${escapeHtml(sp.label)}" loading="lazy" />
        <span>${escapeHtml(sp.label)}</span>
      </button>
    `;
  }).join("");
}

function syncSpellsTextIntoSetup() {
  const input = document.getElementById("matchupSetupInput");
  if (!input) return;
  const labels = selectedMatchupSpells
    .map((id) => SUMMONER_SPELL_OPTIONS.find((o) => o.id === id)?.label || id)
    .join(" + ");
  const parts = input.value.split("·").map((p) => p.trim()).filter(Boolean);
  if (parts.length > 0 && /flash|ignite|tp|teleport|barrier|cleanse|exhaust|ghost|heal/i.test(parts[0])) {
    parts[0] = labels;
  } else {
    parts.unshift(labels);
  }
  input.value = parts.join(" · ");
}

document.getElementById("matchupSpellPicker")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-spell-pick]");
  if (!btn) return;
  const spId = btn.dataset.spellPick;
  if (selectedMatchupSpells.includes(spId)) {
    if (selectedMatchupSpells.length > 1) {
      selectedMatchupSpells = selectedMatchupSpells.filter((x) => x !== spId);
    }
  } else {
    if (selectedMatchupSpells.length >= 2) selectedMatchupSpells.shift();
    selectedMatchupSpells.push(spId);
  }
  renderSpellPicker();
  syncSpellsTextIntoSetup();
});

const DEFAULT_RUNE_PRESETS = [
  {
    id: "r_elec",
    name: "Eletrocutar",
    tree: "Dominação · Impacto Repentino · Caça Suprema",
    effect: "Acertar 3 ataques ou habilidades distintas em 3s causa dano mágico explosivo adicional. Excelente no Kassadin pós-6 com R + E + Q/W para bursts rápidos.",
    when: "Matchups de kill pressure / troca curta (Ahri, Yone, magos imóveis).",
    minors: ["Impacto Repentino", "Caça Suprema"],
    secondary: ["Osso Revestido", "Ventos Revigorantes"]
  },
  {
    id: "r_fleet",
    name: "Agilidade nos Pés",
    tree: "Precisão · Presença de Espírito · Lenda: Aceleração",
    effect: "Atacar com 100 acúmulos cura vida e concede velocidade de movimento. Ajuda demais a sobreviver aos níveis 1–5 contra poke constante.",
    when: "Poke pesado no early (Akshan, Orianna, Syndra, Lucian).",
    minors: ["Presença de Espírito"],
    secondary: ["Ventos Revigorantes", "Osso Revestido"]
  },
  {
    id: "r_fs",
    name: "Primeiro Ataque",
    tree: "Inspiração · Calçados Mágicos · Entrega de Biscoitos",
    effect: "Começar o combate contra um campeão concede ouro bônus e dano adicional por 3s. Acelera seu spike de Malevolência e Arcanjo.",
    when: "Matchups passivas ou melee que você consegue escalar livre.",
    minors: ["Calçados Mágicos", "Entrega de Biscoitos"],
    secondary: ["Faixa de Fluxo de Mana", "Tempestade Crescente"]
  },
  {
    id: "r_conq",
    name: "Conquistador",
    tree: "Precisão · Presença de Espírito · Golpe de Misericórdia",
    effect: "Ganha Poder de Habilidade cumulativo em lutas longas e cura parte do dano causado quando atinge o máximo de acúmulos.",
    when: "Comps tanqueiras / lutas longas onde você stacka rápido.",
    minors: ["Presença de Espírito", "Golpe de Misericórdia"],
    secondary: ["Faixa de Fluxo de Mana", "Tempestade Crescente"]
  },
  {
    id: "r_comet",
    name: "Cometa Arcano",
    tree: "Feitiçaria · Faixa de Fluxo de Mana · Tempestade Crescente",
    effect: "Acertar uma habilidade dispara um cometa no local do alvo. Fácil de acertar com a lentidão do E antes do nível 6.",
    when: "Lanes de poke seguro com Q + E antes do 6.",
    minors: ["Faixa de Fluxo de Mana", "Tempestade Crescente"],
    secondary: ["Osso Revestido", "Ventos Revigorantes"]
  }
];

const CHAMPION_ALIASES = {
  "wukong": "MonkeyKing",
  "monkey king": "MonkeyKing",
  "aurelion sol": "AurelionSol",
  "asol": "AurelionSol",
  "leblanc": "Leblanc",
  "lb": "Leblanc",
  "twisted fate": "TwistedFate",
  "tf": "TwistedFate",
  "kai'sa": "Kaisa",
  "kaisa": "Kaisa",
  "kha'zix": "Khazix",
  "khazix": "Khazix",
  "cho'gath": "Chogath",
  "chogath": "Chogath",
  "vel'koz": "Velkoz",
  "velkoz": "Velkoz",
  "kog'maw": "KogMaw",
  "kogmaw": "KogMaw",
  "rek'sai": "RekSai",
  "reksai": "RekSai",
  "bel'veth": "Belveth",
  "belveth": "Belveth",
  "k'sante": "KSante",
  "ksante": "KSante",
  "renata glasc": "Renata",
  "renata": "Renata",
  "nunu": "Nunu",
  "nunu & willump": "Nunu",
  "drmundo": "DrMundo",
  "dr. mundo": "DrMundo",
  "dr mundo": "DrMundo",
  "jarvan iv": "JarvanIV",
  "jarvan": "JarvanIV",
  "lee sin": "LeeSin",
  "master yi": "MasterYi",
  "miss fortune": "MissFortune",
  "xin zhao": "XinZhao",
  "sol": "AurelionSol"
};

let ddragonVersion = "14.24.1";
let ddragonMap = null;

function normalizeChampKey(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, "")
    .trim();
}

function resolveChampionId(name) {
  const key = normalizeChampKey(name);
  if (!key) return null;
  if (CHAMPION_ALIASES[key]) return CHAMPION_ALIASES[key];
  if (ddragonMap && ddragonMap.has(key)) return ddragonMap.get(key);

  const compact = key.replace(/[\s']/g, "");
  if (ddragonMap) {
    for (const [k, id] of ddragonMap.entries()) {
      if (k.replace(/[\s']/g, "") === compact) return id;
    }
  }
  return compact.charAt(0).toUpperCase() + compact.slice(1);
}

function getChampionPortraitUrl(name) {
  const id = resolveChampionId(name);
  if (!id) return "";
  return `${DDRAGON_BASE}/cdn/${ddragonVersion}/img/champion/${encodeURIComponent(id)}.png`;
}

function getChampionSplashUrl(name) {
  const id = resolveChampionId(name);
  if (!id) return "";
  return `${DDRAGON_BASE}/cdn/img/champion/loading/${encodeURIComponent(id)}_0.jpg`;
}

function getItemIconUrl(itemId) {
  return `${DDRAGON_BASE}/cdn/${ddragonVersion}/img/item/${itemId}.png`;
}

function getSpellIconUrl(spellName) {
  return `${DDRAGON_BASE}/cdn/${ddragonVersion}/img/spell/${spellName}.png`;
}

function renderPortrait(name, sizeClass = "") {
  const initials = escapeHtml(getInitials(name));
  const url = getChampionPortraitUrl(name);
  if (!url) {
    return `<span class="champ-avatar ${sizeClass}"><span class="champ-fallback">${initials}</span></span>`;
  }
  return `
    <span class="champ-avatar ${sizeClass}">
      <img
        src="${escapeHtml(url)}"
        alt="${escapeHtml(name)}"
        loading="lazy"
        onerror="this.remove(); this.parentElement.innerHTML='<span class=\\'champ-fallback\\'>${initials}</span>';"
      />
    </span>
  `;
}

function renderRuneIcon(name, isSmall = false) {
  const url = RUNE_ICONS[name];
  if (!url) return "";
  if (isSmall) {
    return `<img class="rune-icon-sm" src="${escapeHtml(url)}" alt="${escapeHtml(name)}" onerror="this.remove()" />`;
  }
  return `
    <span class="rune-icon">
      <img src="${escapeHtml(url)}" alt="${escapeHtml(name)}" onerror="this.remove(); this.parentElement.textContent='${escapeHtml(getInitials(name))}';" />
    </span>
  `;
}

async function initDDragon() {
  try {
    const vRes = await fetch(`${DDRAGON_BASE}/api/versions.json`);
    if (!vRes.ok) return;
    const versions = await vRes.json();
    if (Array.isArray(versions) && versions[0]) {
      ddragonVersion = versions[0];
      const patchEl = document.getElementById("patchLabel");
      if (patchEl) patchEl.textContent = `Patch ${ddragonVersion.split(".").slice(0, 2).join(".")}`;
    }

    await initRunesReforged();

    const cRes = await fetch(`${DDRAGON_BASE}/cdn/${ddragonVersion}/data/en_US/champion.json`);
    if (!cRes.ok) return;
    const cJson = await cRes.json();
    const map = new Map();
    Object.values(cJson.data || {}).forEach((champ) => {
      map.set(normalizeChampKey(champ.name), champ.id);
      map.set(normalizeChampKey(champ.id), champ.id);
    });
    ddragonMap = map;

    const kAvatar = document.getElementById("kassadinAvatar");
    if (kAvatar) {
      kAvatar.innerHTML = `<img src="${DDRAGON_BASE}/cdn/${ddragonVersion}/img/champion/Kassadin.png" alt="Kassadin" onerror="this.remove(); this.parentElement.textContent='K';" />`;
    }
    renderAll();
  } catch {
    const kAvatar = document.getElementById("kassadinAvatar");
    if (kAvatar && !kAvatar.innerHTML) kAvatar.textContent = "K";
  }
}

async function syncHistoryFromJson() {
  try {
    const res = await fetch(`./history.json?t=${Date.now()}`);
    if (!res.ok) return;
    const remote = await res.json();
    if (!Array.isArray(remote) || remote.length === 0) return;

    const byMatchId = new Map();
    data.history.forEach((h) => {
      if (h.matchId) byMatchId.set(String(h.matchId).trim().toLowerCase(), h);
    });

    let changed = 0;
    for (const item of remote) {
      const mId = String(item.matchId || "").trim().toLowerCase();
      if (mId && byMatchId.has(mId)) {
        const cur = byMatchId.get(mId);
        if ((!cur.laning && item.laning) || (!cur.perks && item.perks)) {
          Object.assign(cur, item);
          changed++;
        }
        continue;
      }
      data.history.unshift(item);
      if (mId) byMatchId.set(mId, item);
      changed++;
    }

    if (changed > 0) {
      data.history.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      saveData();
      renderAll();
    }
  } catch {}
}

setInterval(() => {
  syncHistoryFromJson();
}, 60 * 60 * 1000);

const defaultData = {
  accounts: {
    list: [
      { key: "acc1", nick: "Lontra#9120", region: "JP1", serverLabel: "Japão" },
      { key: "acc2", nick: "Julia Malvada#br3", region: "JP1", serverLabel: "Japão" },
      { key: "acc3", nick: "Lontr4#br2", region: "BR1", serverLabel: "Brasil" }
    ],
    dedupeMerged: true
  },
  history: [
    {
      id: "h1",
      matchId: "JP1_1001",
      account: "acc1",
      champion: "Ahri",
      result: "win",
      rune: "Eletrocutar",
      note: "Puni o E no nível 6",
      playedAt: new Date().toLocaleDateString("pt-PT")
    },
    {
      id: "h2",
      matchId: "JP1_1002",
      account: "acc2",
      champion: "Yone",
      result: "win",
      rune: "Eletrocutar",
      note: "Escala após Malevolência",
      playedAt: new Date().toLocaleDateString("pt-PT")
    },
    {
      id: "h3",
      matchId: "BR1_1003",
      account: "acc3",
      champion: "Zed",
      result: "loss",
      rune: "Agilidade nos Pés",
      note: "Poke de Q antes do 6",
      playedAt: new Date().toLocaleDateString("pt-PT")
    }
  ],
  notes: [
    {
      id: "n1",
      title: "Build Agressiva & Runas",
      category: "Build & Runas",
      body: "• Runas: Eletrocutar\n• Feitiços: Flash + Ignite\n• Core: Malevolência → Cajado do Arcanjo\n• Spike: CDR da R antecipa o power spike do 16 para o 11.",
      updatedAt: new Date().toLocaleDateString("pt-PT")
    },
    {
      id: "n2",
      title: "Macro, Rotação e Recall",
      category: "Macro & Waves",
      body: "• Recall em wave de canhão para não perder XP.\n• Checar minimapa no Nexus antes da wave chegar.",
      updatedAt: new Date().toLocaleDateString("pt-PT")
    }
  ],
  matchups: [
    {
      id: "m1",
      champion: "Yone",
      difficulty: "Skill",
      spells: ["SummonerFlash", "SummonerDot"],
      setup: "Flash + Ignite · Eletrocutar",
      plan: "• Respeitar Q3 antes do 6.\n• Troca curta quando E entrar em cooldown.\n• Após Malevolência, acompanhar side/trades.",
      updatedAt: new Date().toLocaleDateString("pt-PT")
    },
    {
      id: "m2",
      champion: "Ahri",
      difficulty: "Fácil",
      spells: ["SummonerFlash", "SummonerDot"],
      setup: "Flash + Ignite · Eletrocutar",
      plan: "• Punir quando errar Q ou E.\n• No 6, guardar R para desviar do Charm.",
      updatedAt: new Date().toLocaleDateString("pt-PT")
    },
    {
      id: "m3",
      champion: "Zed",
      difficulty: "Difícil",
      spells: ["SummonerFlash", "SummonerDot"],
      setup: "Flash + Ignite · Eletrocutar",
      plan: "• Evitar Q grátis no early; pegar XP.\n• Punir janela sem W.",
      updatedAt: new Date().toLocaleDateString("pt-PT")
    },
    {
      id: "m4",
      champion: "Akshan",
      difficulty: "Dodge/Ban",
      spells: ["SummonerFlash", "SummonerTeleport"],
      setup: "Flash + TP · Fleet / Osso Revestido",
      plan: "• Pressão forte nos níveis 1–5.\n• Priorizar XP sem perder metade da HP por 1 CS.",
      updatedAt: new Date().toLocaleDateString("pt-PT")
    }
  ]
};

function regionToServer(region) {
  const r = String(region || "").toUpperCase();
  if (r.startsWith("JP")) return "Japão";
  if (r.startsWith("BR")) return "Brasil";
  return r || "Outro";
}

function normalizeData(parsed) {
  const list = Array.isArray(parsed?.accounts?.list) && parsed.accounts.list.length > 0
    ? parsed.accounts.list.map((acc, idx) => ({
        key: acc.key || `acc${idx + 1}`,
        nick: String(acc.nick || `Conta${idx + 1}`).trim(),
        region: String(acc.region || "JP1").trim().toUpperCase(),
        serverLabel: acc.serverLabel || regionToServer(acc.region)
      }))
    : JSON.parse(JSON.stringify(defaultData.accounts.list));

  return {
    accounts: {
      list,
      dedupeMerged: parsed?.accounts?.dedupeMerged ?? true
    },
    history: Array.isArray(parsed?.history) ? parsed.history : [],
    notes: Array.isArray(parsed?.notes) ? parsed.notes : [],
    matchups: Array.isArray(parsed?.matchups) ? parsed.matchups : []
  };
}

let data = loadData();
let runePresets = loadRunes();
let selectedAccounts = new Set(data.accounts.list.map((a) => a.key));
let activeTab = "matchups";
let activeDifficulty = "Todas";
let activeHistoryResult = "Todas";
let activeNoteCategory = "Todas";
let activeRuneView = "winrate";
let expandedMatchupId = null;
let expandedRuneId = null;
let expandedHistoryId = null;
let selectedMatchupId = data.matchups[0]?.id || null;

const newBtn = document.getElementById("newBtn");
const tableView = document.getElementById("tableView");
const carouselView = document.getElementById("carouselView");
const matchupsTableBody = document.getElementById("matchupsTableBody");
const matchupCount = document.getElementById("matchupCount");
const matchupsCarousel = document.getElementById("matchupsCarousel");
const matchupDetail = document.getElementById("matchupDetail");
const matchupSearchInput = document.getElementById("matchupSearchInput");
const historyTableBody = document.getElementById("historyTableBody");
const historyCount = document.getElementById("historyCount");
const historySearchInput = document.getElementById("historySearchInput");
const notesGrid = document.getElementById("notesGrid");
const noteSearchInput = document.getElementById("noteSearchInput");
const matchupModal = document.getElementById("matchupModal");
const noteModal = document.getElementById("noteModal");
const accountsModal = document.getElementById("accountsModal");
const historyModal = document.getElementById("historyModal");
const runeModal = document.getElementById("runeModal");

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.notes) && Array.isArray(parsed.matchups)) {
        return normalizeData(parsed);
      }
    }
  } catch {}
  return JSON.parse(JSON.stringify(defaultData));
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadRunes() {
  try {
    const saved = localStorage.getItem(RUNE_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return JSON.parse(JSON.stringify(DEFAULT_RUNE_PRESETS));
}

function saveRunes() {
  localStorage.setItem(RUNE_STORAGE_KEY, JSON.stringify(runePresets));
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getInitials(name) {
  return String(name || "?").trim().slice(0, 2).toUpperCase();
}

function getAccountByKey(key) {
  return data.accounts.list.find((a) => a.key === key) || null;
}

function getActiveScopeDescription() {
  const allKeys = data.accounts.list.map((a) => a.key);
  if (selectedAccounts.size === allKeys.length) {
    return `Todas mescladas (${allKeys.length})`;
  }
  const names = data.accounts.list
    .filter((a) => selectedAccounts.has(a.key))
    .map((a) => a.nick);
  if (names.length === 1) return names[0];
  return `Mescladas: ${names.join(" + ")}`;
}

function getScopedHistory() {
  const list = data.history.filter((item) => selectedAccounts.has(item.account));
  if (selectedAccounts.size <= 1 || !data.accounts.dedupeMerged) {
    return list;
  }

  const seen = new Set();
  return list.filter((item) => {
    if (!item.matchId) return true;
    const key = String(item.matchId).trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getMatchupStats(championName) {
  const champLower = String(championName || "").trim().toLowerCase();
  const entries = getScopedHistory().filter(
    (h) => String(h.champion || "").trim().toLowerCase() === champLower
  );
  const wins = entries.filter((h) => h.result === "win").length;
  const losses = entries.filter((h) => h.result === "loss").length;
  const total = wins + losses;
  const winrate = total > 0 ? Math.round((wins / total) * 100) : null;
  return { wins, losses, total, winrate };
}

function getRuneStats(runeName) {
  const lower = runeName.toLowerCase();
  const scoped = getScopedHistory();
  let wins = 0;
  let total = 0;

  scoped.forEach((h) => {
    const runeMatch = String(h.rune || "").toLowerCase().includes(lower);
    const noteMatch = String(h.note || "").toLowerCase().includes(lower);
    const matchup = data.matchups.find(
      (m) => m.champion.toLowerCase() === String(h.champion || "").toLowerCase()
    );
    const setupMatch = matchup && String(matchup.setup || "").toLowerCase().includes(lower);
    if (runeMatch || noteMatch || setupMatch) {
      total += 1;
      if (h.result === "win") wins += 1;
    }
  });

  return {
    wins,
    losses: total - wins,
    total,
    winrate: total > 0 ? Math.round((wins / total) * 100) : null
  };
}

function renderRuneVisualizer(runeObj) {
  const mount = document.getElementById("runeVisualizerMount");
  if (!mount) return;
  const active = runeObj || runePresets[0];
  if (!active) return;

  const minors = active.minors || [];
  const secondary = active.secondary || [];
  const stats = active.stats || getRuneStats(active.name);

  mount.innerHTML = `
    <div class="match-viz">
      <div class="viz-card">
        <div class="viz-card-head">
          <span class="viz-title">Setup Ativo · ${escapeHtml(active.name)}</span>
          <span class="viz-meta">${stats.total > 0 ? `${stats.winrate}% WR (${stats.wins}V/${stats.losses}D)` : "Sem amostra"}</span>
        </div>
        <div class="viz-grid">
          <div>
            <div class="viz-sublabel">Árvore & Menores</div>
            <p class="setup-text" style="margin-bottom:8px;">${escapeHtml(active.tree)}</p>
            <div class="rune-sub-grid" style="margin-top:6px;">
              ${renderRuneIcon(active.name)}
              ${minors.map((m) => `<span class="rune-sub-pill">${renderRuneIcon(m, true)}${escapeHtml(m)}</span>`).join("")}
            </div>
          </div>
          <div>
            <div class="viz-sublabel">Runas Secundárias</div>
            <div class="rune-sub-grid" style="margin-top:6px;">
              ${secondary.map((s) => `<span class="rune-sub-pill secondary">${renderRuneIcon(s, true)}${escapeHtml(s)}</span>`).join("")}
            </div>
            <div class="viz-sublabel" style="margin-top:12px;">Quando usar</div>
            <div class="setup-text">${escapeHtml(active.when || "—")}</div>
          </div>
          <div>
            <div class="viz-sublabel">Efeito Prático</div>
            <div style="font-size:0.84rem; color:var(--text); line-height:1.55;">
              ${escapeHtml(active.effect || "Clique em Editar na linha abaixo para adicionar a descrição.")}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderMatchVisualizer(h) {
  const buildPath = Array.isArray(h.buildPath) ? h.buildPath : [];
  const skillOrder = Array.isArray(h.skillOrder) ? h.skillOrder : [];
  const summoners = Array.isArray(h.summoners) && h.summoners.length === 2
    ? h.summoners
    : ["SummonerFlash", "SummonerDot"];
  const laning = h.laning || null;

  let bpHtml = `<span class="setup-text">Sem dados de build path. Rode <code>fetch_kassadin.py</code> para puxar da Riot API.</span>`;
  if (buildPath.length > 0) {
    bpHtml = buildPath
      .map((step, idx) => `
        <div class="bp-step">
          <div class="bp-item"><img src="${getItemIconUrl(step.id)}" alt="Item ${step.id}" loading="lazy" /></div>
          <span class="bp-time">${step.min}m</span>
        </div>
        ${idx < buildPath.length - 1 ? `<span class="bp-arrow">›</span>` : ""}
      `)
      .join("");
  }

  const keys = ["Q", "W", "E", "R"];
  const spellFile = { Q: "NullLance", W: "NetherBlade", E: "ForcePulse", R: "RiftWalk" };
  let skillMatrixHtml = `<span class="setup-text">Sem ordem de skills registrada.</span>`;
  if (skillOrder.length > 0) {
    skillMatrixHtml = `
      <div class="skill-matrix">
        ${keys.map((k) => `
          <div class="skill-matrix-row">
            <div class="sm-icon"><img src="${getSpellIconUrl(spellFile[k])}" alt="${k}" /></div>
            ${Array.from({ length: 12 }, (_, lvl) => {
              const on = skillOrder[lvl] === k;
              return `<div class="sm-cell ${on ? "on" : ""}">${on ? lvl + 1 : ""}</div>`;
            }).join("")}
          </div>
        `).join("")}
      </div>
    `;
  }

  let laningHtml = `<span class="setup-text">Sem estatísticas @15m para esta partida.</span>`;
  if (laning && typeof laning.goldDiff === "number") {
    const meDmg = laning.meDmg || 0;
    const oppDmg = laning.oppDmg || 0;
    const maxDmg = Math.max(meDmg, oppDmg, 1);
    const fmtDiff = (v) => (v > 0 ? `+${v}` : String(v));
    const clsDiff = (v) => (v > 0 ? "pos" : v < 0 ? "neg" : "");

    laningHtml = `
      ${(meDmg || oppDmg) ? `
        <div class="dmg-compare">
          <div class="dmg-row">
            <div class="dmg-head">
              <span class="dmg-name">Kassadin</span>
              <span class="dmg-val">${meDmg.toLocaleString("pt-PT")}</span>
            </div>
            <div class="dmg-bar-bg"><div class="dmg-bar-fill kass" style="width:${Math.round((meDmg / maxDmg) * 100)}%"></div></div>
          </div>
          <div class="dmg-row">
            <div class="dmg-head">
              <span class="dmg-name">${escapeHtml(h.champion)}</span>
              <span class="dmg-val">${oppDmg.toLocaleString("pt-PT")}</span>
            </div>
            <div class="dmg-bar-bg"><div class="dmg-bar-fill opp" style="width:${Math.round((oppDmg / maxDmg) * 100)}%"></div></div>
          </div>
        </div>
      ` : ""}
      <div class="stat-tiles">
        <div class="stat-tile">
          <span class="stat-tile-lbl">Gold @15</span>
          <span class="stat-tile-val ${clsDiff(laning.goldDiff)}">${fmtDiff(laning.goldDiff)}</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-lbl">CS @15</span>
          <span class="stat-tile-val ${clsDiff(laning.csDiff)}">${laning.meCs} (${fmtDiff(laning.csDiff)})</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-lbl">XP @15</span>
          <span class="stat-tile-val ${clsDiff(laning.xpDiff)}">${fmtDiff(laning.xpDiff)}</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-lbl">Duração</span>
          <span class="stat-tile-val">${h.durationMin ? `${h.durationMin}m` : "—"}</span>
        </div>
      </div>
    `;
  }

  const perkGroup = h.perks || null;
  let perksHtml = "";

  if (perkGroup && Array.isArray(perkGroup.primary) && runesReforged.length > 0) {
    const pIcons = perkGroup.primary.map((pid, idx) => {
      const obj = getRuneObjById(pid);
      if (!obj) return "";
      return `<img class="hist-perk-icon ${idx === 0 ? "keystone" : ""}" src="${DDRAGON_BASE}/cdn/img/${obj.icon}" alt="${escapeHtml(obj.name)}" title="${escapeHtml(obj.name)}" loading="lazy" />`;
    }).join("");
    const sIcons = (perkGroup.secondary || []).map((sid) => {
      const obj = getRuneObjById(sid);
      if (!obj) return "";
      return `<img class="hist-perk-icon" src="${DDRAGON_BASE}/cdn/img/${obj.icon}" alt="${escapeHtml(obj.name)}" title="${escapeHtml(obj.name)}" loading="lazy" />`;
    }).join("");

    perksHtml = `
      <div class="hist-perks-grid">
        ${pIcons ? `<div class="hist-perk-group">${pIcons}</div>` : ""}
        ${sIcons ? `<div class="hist-perk-group">${sIcons}</div>` : ""}
      </div>
    `;
  } else {
    const preset = runePresets.find(
      (r) => r.name.toLowerCase() === String(h.rune || "").toLowerCase()
    );
    if (preset) {
      const pList = [preset.name, ...(preset.minors || [])];
      const sList = preset.secondary || [];
      perksHtml = `
        <div class="hist-perks-grid">
          <div class="hist-perk-group">
            ${pList.map((name, idx) => {
              const url = RUNE_ICONS[name];
              return url
                ? `<img class="hist-perk-icon ${idx === 0 ? "keystone" : ""}" src="${url}" alt="${escapeHtml(name)}" title="${escapeHtml(name)}" loading="lazy" />`
                : "";
            }).join("")}
          </div>
          ${sList.length > 0 ? `
          <div class="hist-perk-group">
            ${sList.map((name) => {
              const url = RUNE_ICONS[name];
              return url
                ? `<img class="hist-perk-icon" src="${url}" alt="${escapeHtml(name)}" title="${escapeHtml(name)}" loading="lazy" />`
                : "";
            }).join("")}
          </div>` : ""}
        </div>
      `;
    } else {
      perksHtml = `
        <div class="rune-sub-pill" style="margin-top:2px;">
          ${renderRuneIcon(h.rune, true)}
          <span>${escapeHtml(h.rune || "—")}</span>
        </div>
      `;
    }
  }

  return `
    <div class="match-viz">
      <div class="viz-card">
        <div class="viz-card-head">
          <span class="viz-title">Build Path</span>
          <span class="viz-meta">${escapeHtml(h.matchId || "")}</span>
        </div>
        <div class="build-path-row">${bpHtml}</div>
      </div>

      <div class="viz-grid">
        <div class="viz-card">
          <div class="viz-card-head">
            <span class="viz-title">Skills, Feitiços & Runas</span>
            <div class="vs-cell" style="gap:6px;">
              ${renderPortrait("Kassadin", "sm")}
              <span class="vs-badge">VS</span>
              ${renderPortrait(h.champion, "sm")}
            </div>
          </div>
          <div class="skills-layout">
            <div class="skills-left">
              <div>
                <div class="viz-sublabel">Feitiços</div>
                <div class="summs-row">
                  ${summoners.map((s) => `<div class="summ-icon"><img src="${getSpellIconUrl(s)}" alt="${escapeHtml(s)}" /></div>`).join("")}
                </div>
              </div>
              <div>
                <div class="viz-sublabel">Runas da Partida</div>
                ${perksHtml}
              </div>
            </div>
            <div class="skill-order-wrap">
              <div class="viz-sublabel">Ordem de Skills (1–12)</div>
              ${skillMatrixHtml}
            </div>
          </div>
        </div>

        <div class="viz-card" style="grid-column: span 2;">
          <div class="viz-card-head">
            <span class="viz-title">Laning Phase (@15m) & Dano Total</span>
          </div>
          ${laningHtml}
        </div>
      </div>
    </div>
  `;
}

function renderRunes() {
  const listEl = document.getElementById("runesList");
  const countEl = document.getElementById("runesCount");
  const titleEl = document.getElementById("runesPanelTitle");
  if (!listEl) return;

  let rows = runePresets.map((r) => ({ ...r, stats: getRuneStats(r.name) }));

  if (activeRuneView === "winrate") {
    titleEl.textContent = "Runas por Winrate";
    rows.sort((a, b) => {
      const wrA = a.stats.winrate ?? -1;
      const wrB = b.stats.winrate ?? -1;
      if (wrB !== wrA) return wrB - wrA;
      return b.stats.total - a.stats.total;
    });
  } else {
    titleEl.textContent = "Todas as Runas";
  }

  countEl.textContent = String(rows.length);

  listEl.innerHTML = rows
    .map((r) => {
      const { wins, losses, total, winrate } = r.stats;
      const fillCls = winrate === null ? "" : winrate >= 55 ? "good" : winrate < 45 ? "bad" : "";
      const width = winrate ?? 0;
      const isExpanded = expandedRuneId === r.id;

      const minorsHtml = (r.minors || [])
        .map((m) => `<span class="rune-sub-pill">${renderRuneIcon(m, true)}${escapeHtml(m)}</span>`)
        .join("");

      const secHtml = (r.secondary || [])
        .map((s) => `<span class="rune-sub-pill secondary">${renderRuneIcon(s, true)}${escapeHtml(s)}</span>`)
        .join("");

      return `
        <div class="rune-item ${isExpanded ? "expanded" : ""}">
          <div class="rune-row" data-action="toggle-rune" data-id="${escapeHtml(r.id)}">
            <div class="rune-main">
              ${renderRuneIcon(r.name)}
              <div>
                <div class="rune-name">${escapeHtml(r.name)}</div>
                <div class="rune-tree">${escapeHtml(r.tree)}</div>
                <div class="rune-tree">${escapeHtml(r.when)}</div>
              </div>
            </div>
            <div class="rune-bar-wrap">
              <div class="rune-bar-bg">
                <div class="rune-bar-fill ${fillCls}" style="width:${width}%"></div>
              </div>
              <span class="rune-sample">${total > 0 ? `${wins}V · ${losses}D` : "Sem partidas registradas"}</span>
            </div>
            <div class="rune-stats">
              <div class="rune-wr">${winrate !== null ? `${winrate}%` : "—"}</div>
              <div class="rune-sample">${total} jogo${total === 1 ? "" : "s"}</div>
            </div>
            <span class="chev rune-chev">▾</span>
          </div>

          <div class="rune-details">
            <div class="rune-effect-box">${escapeHtml(r.effect || "Clique em Editar para adicionar a descrição desta runa.")}</div>
            <div class="rune-sub-grid">
              ${minorsHtml}
              ${secHtml}
            </div>
            <div class="rune-details-foot">
              <button type="button" class="btn-mini" data-action="edit-rune" data-id="${escapeHtml(r.id)}">Editar runa</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const activeRune = rows.find((r) => r.id === expandedRuneId) || rows[0];
  renderRuneVisualizer(activeRune);
  renderBuildTester();
}

function renderBuildTester() {
  const out = document.getElementById("buildTesterOutput");
  const summary = document.getElementById("buildTesterSummary");
  if (!out) return;

  const k = document.getElementById("btKeystone").value;
  const s = document.getElementById("btSecondary").value;
  const i1 = document.getElementById("btItem1").value;
  const i2 = document.getElementById("btItem2").value;
  const i3 = document.getElementById("btItem3").value;
  const b = document.getElementById("btBoots").value;

  const styleLabel =
    i1 === "Malevolência" ? "Spike rápido (R no 11)" :
    i1 === "Bastão das Eras" ? "Escala / HP / Sustain" :
    "DPS + Escudo de Mana";

  summary.textContent = styleLabel;
  out.innerHTML = `
    <div class="bt-tags">
      <span class="bt-tag">${escapeHtml(k)}</span>
      <span class="bt-tag">${escapeHtml(s.split(" (")[0])}</span>
      <span class="bt-tag">${escapeHtml(i1)}</span>
      <span class="bt-tag">${escapeHtml(i2)}</span>
      <span class="bt-tag">${escapeHtml(i3)}</span>
      <span class="bt-tag">${escapeHtml(b)}</span>
    </div>
    <span class="record-mono" style="color:var(--muted);">${escapeHtml(styleLabel)}</span>
  `;
}

function renderKpis(scopedHistory) {
  const wins = scopedHistory.filter((h) => h.result === "win").length;
  const losses = scopedHistory.filter((h) => h.result === "loss").length;
  const total = wins + losses;
  const wr = total > 0 ? Math.round((wins / total) * 100) : 0;

  document.getElementById("kpiWinrate").textContent = `${wr}%`;
  document.getElementById("kpiRecord").textContent = `${wins}V · ${losses}D`;

  const hardCount = data.matchups.filter(
    (m) => m.difficulty === "Difícil" || m.difficulty === "Dodge/Ban"
  ).length;
  document.getElementById("kpiMatchups").textContent = String(data.matchups.length);
  document.getElementById("kpiHardCount").textContent = `${hardCount} difíceis / bans`;

  const byChamp = new Map();
  scopedHistory.forEach((h) => {
    const key = String(h.champion || "").trim();
    if (!key) return;
    const cur = byChamp.get(key) || { name: key, wins: 0, total: 0 };
    cur.total += 1;
    if (h.result === "win") cur.wins += 1;
    byChamp.set(key, cur);
  });

  const best = Array.from(byChamp.values()).sort((a, b) => {
    const wrA = a.wins / a.total;
    const wrB = b.wins / b.total;
    if (wrB !== wrA) return wrB - wrA;
    return b.total - a.total;
  })[0];

  const bestEl = document.getElementById("kpiBestChamp");
  const bestMeta = document.getElementById("kpiBestMeta");
  if (best) {
    const bWr = Math.round((best.wins / best.total) * 100);
    bestEl.innerHTML = `${renderPortrait(best.name, "sm")}<span>${escapeHtml(best.name)}</span>`;
    bestMeta.textContent = `${bWr}% WR (${best.wins}/${best.total})`;
  } else {
    bestEl.textContent = "—";
    bestMeta.textContent = "Sem amostra";
  }

  document.getElementById("kpiNotes").textContent = String(data.notes.length);
}

function renderAccountHeader() {
  const switcher = document.getElementById("accountSwitcher");
  switcher.innerHTML = data.accounts.list
    .map((acc) => {
      const isActive = selectedAccounts.has(acc.key);
      return `
        <button
          type="button"
          class="account-chip ${isActive ? "active" : ""}"
          data-account="${escapeHtml(acc.key)}"
          aria-pressed="${isActive}"
        >
          <span class="chip-dot"></span>
          <span>${escapeHtml(acc.nick)}</span>
          <span class="chip-region">${escapeHtml(acc.serverLabel)}</span>
        </button>
      `;
    })
    .join("");

  const allSelected = selectedAccounts.size === data.accounts.list.length;
  const mergeAllBtn = document.getElementById("mergeAllBtn");
  mergeAllBtn.classList.toggle("active", allSelected);

  document.getElementById("activeAccountSubtitle").textContent =
    `Contas ativas: ${getActiveScopeDescription()}`;

  const scoped = getScopedHistory();
  const wins = scoped.filter((h) => h.result === "win").length;
  const losses = scoped.filter((h) => h.result === "loss").length;
  const total = wins + losses;
  const wr = total > 0 ? Math.round((wins / total) * 100) : 0;
  document.getElementById("accountSummary").textContent = `${wins}V · ${losses}D · ${wr}%`;

  renderKpis(scoped);
}

function renderDifficultyPill(diff) {
  let cls = "skill";
  if (diff === "Fácil") cls = "easy";
  else if (diff === "Difícil") cls = "hard";
  else if (diff === "Dodge/Ban") cls = "dodge";
  return `<span class="diff-pill"><i class="dot ${cls}"></i>${escapeHtml(diff)}</span>`;
}

function getFilteredMatchups() {
  const query = matchupSearchInput.value.trim().toLowerCase();
  return data.matchups.filter((m) => {
    const matchDiff = activeDifficulty === "Todas" || m.difficulty === activeDifficulty;
    const matchQuery =
      !query ||
      m.champion.toLowerCase().includes(query) ||
      (m.setup || "").toLowerCase().includes(query) ||
      m.plan.toLowerCase().includes(query);
    return matchDiff && matchQuery;
  });
}

function renderMatchups() {
  const filtered = getFilteredMatchups();
  matchupCount.textContent = String(filtered.length);

  if (filtered.length === 0) {
    matchupsTableBody.innerHTML = `<tr><td colspan="5" class="empty-cell">Nenhuma matchup encontrada.</td></tr>`;
    matchupsCarousel.innerHTML = `<div class="empty-cell" style="width:100%;">Nenhuma matchup encontrada.</div>`;
    matchupDetail.innerHTML = "";
    return;
  }

  matchupsTableBody.innerHTML = filtered
    .map((m) => {
      const stats = getMatchupStats(m.champion);
      const isExpanded = expandedMatchupId === m.id;
      const recordText = stats.total > 0
        ? `${stats.wins}V · ${stats.losses}D (${stats.winrate}%)`
        : "Sem jogos";

      const noteLines = String(m.plan || "")
        .split("\n")
        .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
        .filter(Boolean);

      const notesHtml = noteLines.length > 0
        ? `<ul class="detail-notes-list">${noteLines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`
        : `<div class="setup-text">Sem notas registradas para esta matchup.</div>`;

      return `
        <tr class="matchup-row ${isExpanded ? "expanded" : ""}" data-action="toggle" data-id="${escapeHtml(m.id)}">
          <td>
            <div class="champ-cell">
              ${renderPortrait(m.champion)}
              <span>${escapeHtml(m.champion)}</span>
            </div>
          </td>
          <td>${renderDifficultyPill(m.difficulty)}</td>
          <td>
            <span class="setup-text">${renderMatchupSpellsInline(getMatchupSpells(m))}${escapeHtml(m.setup || "—")}</span>
          </td>
          <td><span class="record-mono">${recordText}</span></td>
          <td class="col-right"><span class="chev">▾</span></td>
        </tr>
        ${
          isExpanded
            ? `
          <tr class="expand-row">
            <td colspan="5">
              <div class="expand-box">
                <div>
                  <div class="detail-notes-label">Plano de rota & dicas</div>
                  ${notesHtml}
                </div>
                <div class="expand-foot">
                  <span>Atualizado em ${escapeHtml(m.updatedAt || "—")}</span>
                  <div class="action-row">
                    <button type="button" class="btn-mini" data-action="open-page" data-id="${escapeHtml(m.id)}">Abrir página →</button>
                    <button type="button" class="btn-mini" data-action="quick-history" data-champion="${escapeHtml(m.champion)}">+ Partida</button>
                    <button type="button" class="btn-mini" data-action="edit-matchup" data-id="${escapeHtml(m.id)}">Editar</button>
                    <button type="button" class="btn-danger" data-action="delete-matchup" data-id="${escapeHtml(m.id)}">Excluir</button>
                  </div>
                </div>
              </div>
            </td>
          </tr>
        `
            : ""
        }
      `;
    })
    .join("");

  const active = filtered.find((m) => m.id === selectedMatchupId) || filtered[0];
  selectedMatchupId = active.id;

  matchupsCarousel.innerHTML = filtered
    .map((m) => {
      const stats = getMatchupStats(m.champion);
      const isSelected = m.id === active.id;
      const splashUrl = getChampionSplashUrl(m.champion);
      const recordText = stats.total > 0
        ? `${stats.wins}V · ${stats.losses}D (${stats.winrate}% WR)`
        : "Sem jogos no histórico";

      return `
        <button
          type="button"
          class="hero-slide ${isSelected ? "active" : ""}"
          data-action="select"
          data-id="${escapeHtml(m.id)}"
        >
          ${splashUrl ? `<img class="hero-slide-bg" src="${escapeHtml(splashUrl)}" alt="${escapeHtml(m.champion)}" loading="lazy" />` : ""}
          <div class="hero-slide-overlay"></div>
          <div class="hero-slide-content">
            <div class="hero-slide-kicker">
              ${renderDifficultyPill(m.difficulty)}
              <span>${escapeHtml(recordText)}</span>
            </div>
            <div class="hero-slide-title">${escapeHtml(m.champion)}</div>
            <div class="hero-slide-sub">${renderMatchupSpellsInline(getMatchupSpells(m))}${escapeHtml(m.setup || "Sem setup definido")}</div>
            <span class="hero-slide-cta" data-action="open-page" data-id="${escapeHtml(m.id)}">Ver runas, dicas & itens →</span>
          </div>
        </button>
      `;
    })
    .join("");

  const activeStats = getMatchupStats(active.champion);
  const noteLines = String(active.plan || "")
    .split("\n")
    .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);

  const notesHtml = noteLines.length > 0
    ? `<ul class="detail-notes-list">${noteLines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`
    : `<div class="setup-text">Sem notas registradas para esta matchup.</div>`;

  matchupDetail.innerHTML = `
    <div class="expand-box">
      <div class="detail-header">
        <div class="champ-cell">
          ${renderPortrait(active.champion)}
          <div>
            <div style="font-size:1.15rem; font-weight:700;">${escapeHtml(active.champion)}</div>
            <div class="champ-card-meta">${activeStats.wins}V · ${activeStats.losses}D${active.setup ? ` · ${escapeHtml(active.setup)}` : ""}</div>
          </div>
        </div>
        <div class="action-row">
          <button type="button" class="btn-mini" data-action="open-page" data-id="${escapeHtml(active.id)}">Abrir página →</button>
          <button type="button" class="btn-mini" data-action="quick-history" data-champion="${escapeHtml(active.champion)}">+ Partida</button>
          <button type="button" class="btn-mini" data-action="edit-matchup" data-id="${escapeHtml(active.id)}">Editar</button>
          <button type="button" class="btn-danger" data-action="delete-matchup" data-id="${escapeHtml(active.id)}">Excluir</button>
        </div>
      </div>
      <div>
        <div class="detail-notes-label">Plano de rota & dicas</div>
        ${notesHtml}
      </div>
    </div>
  `;
}

function renderHistory() {
  const query = historySearchInput.value.trim().toLowerCase();
  const base = getScopedHistory();
  const filtered = base.filter((h) => {
    const matchRes = activeHistoryResult === "Todas" || h.result === activeHistoryResult;
    const matchQuery =
      !query ||
      (h.champion || "").toLowerCase().includes(query) ||
      (h.matchId || "").toLowerCase().includes(query) ||
      (h.note || "").toLowerCase().includes(query) ||
      (h.rune || "").toLowerCase().includes(query);
    return matchRes && matchQuery;
  });

  document.getElementById("historyTitle").textContent =
    `Histórico · ${getActiveScopeDescription()}`;
  document.getElementById("historySubtitle").textContent =
    selectedAccounts.size > 1 && data.accounts.dedupeMerged
      ? "Clique em qualquer partida para abrir o Build Path, Skills, Runas e Laning Phase (@15m). Deduplicação ativa."
      : "Clique em qualquer partida para abrir o Build Path, Skills, Runas e Laning Phase (@15m).";

  historyCount.textContent = String(filtered.length);

  if (filtered.length === 0) {
    historyTableBody.innerHTML = `<tr><td colspan="6" class="empty-cell">Nenhuma partida registrada.</td></tr>`;
    return;
  }

  historyTableBody.innerHTML = filtered
    .map((h) => {
      const isWin = h.result === "win";
      const isExpanded = expandedHistoryId === h.id;
      const acc = getAccountByKey(h.account);
      const nick = acc ? acc.nick : (h.account || "—");
      const regionTag = acc ? (acc.region || acc.serverLabel || "").slice(0, 2).toUpperCase() : "";

      const subStyleObj = h.perks?.subStyle ? getRuneTreeById(h.perks.subStyle) : null;
      const subTreeIcon = subStyleObj
        ? `<img class="rune-icon-sm" src="${DDRAGON_BASE}/cdn/img/${subStyleObj.icon}" alt="${escapeHtml(subStyleObj.name)}" title="${escapeHtml(subStyleObj.name)}" />`
        : "";

      return `
        <tr class="history-row ${isWin ? "is-win" : "is-loss"} ${isExpanded ? "expanded" : ""}" data-action="toggle-history" data-id="${escapeHtml(h.id)}">
          <td>
            <div class="hist-account">
              <span class="hist-nick">${escapeHtml(nick)}</span>
              ${regionTag ? `<span class="hist-region-tag">${escapeHtml(regionTag)}</span>` : ""}
            </div>
          </td>
          <td>
            <div class="vs-cell">
              ${renderPortrait("Kassadin", "sm")}
              <span class="vs-badge">VS</span>
              ${renderPortrait(h.champion)}
              <div class="hist-champ-info">
                <span class="hist-champ-name">${escapeHtml(h.champion)}</span>
                ${h.note ? `<span class="hist-note">${escapeHtml(h.note)}</span>` : ""}
              </div>
            </div>
          </td>
          <td>
            <div class="hist-rune-cell">
              <span class="hist-rune-icons">
                ${renderRuneIcon(h.rune, true)}
                ${subTreeIcon}
              </span>
              <span>${escapeHtml(h.rune || "—")}</span>
            </div>
          </td>
          <td>
            <span class="result-badge ${isWin ? "win" : "loss"}">
              <i class="dot ${isWin ? "easy" : "hard"}"></i>
              ${isWin ? "Vitória" : "Derrota"}
            </span>
          </td>
          <td>
            <div class="hist-meta">
              <span class="hist-date">${escapeHtml(h.playedAt || "—")}</span>
              ${h.matchId ? `<span class="hist-id">${escapeHtml(h.matchId)}</span>` : ""}
            </div>
          </td>
          <td class="col-right">
            <span class="chev" style="margin-right:8px;">▾</span>
            <button type="button" class="btn-row-delete" data-action="delete-history" data-id="${escapeHtml(h.id)}">Excluir</button>
          </td>
        </tr>
        ${
          isExpanded
            ? `
          <tr class="expand-row">
            <td colspan="6">${renderMatchVisualizer(h)}</td>
          </tr>
        `
            : ""
        }
      `;
    })
    .join("");
}

function getNoteCategoryClass(cat) {
  if (cat === "Build & Runas") return "cat-build";
  if (cat === "Early Game") return "cat-early";
  if (cat === "Macro & Waves") return "cat-macro";
  return "cat-tips";
}

function renderNotes() {
  const query = noteSearchInput.value.trim().toLowerCase();
  const filtered = data.notes.filter((n) => {
    const matchCat = activeNoteCategory === "Todas" || n.category === activeNoteCategory;
    const matchQuery = !query || n.title.toLowerCase().includes(query) || n.body.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  if (filtered.length === 0) {
    notesGrid.innerHTML = `<div class="empty-cell">Nenhuma nota encontrada.</div>`;
    return;
  }

  notesGrid.innerHTML = filtered
    .map((note) => {
      const catCls = getNoteCategoryClass(note.category);
      const lines = String(note.body || "")
        .split("\n")
        .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
        .filter(Boolean);

      const bodyHtml = lines.length > 0
        ? `<ul class="note-lines-list">
            ${lines
              .map((line) => {
                const colonIdx = line.indexOf(":");
                if (colonIdx > 0 && colonIdx < 22) {
                  const key = escapeHtml(line.slice(0, colonIdx).trim());
                  const val = escapeHtml(line.slice(colonIdx + 1).trim());
                  return `<li><strong class="note-key">${key}:</strong> ${val}</li>`;
                }
                return `<li>${escapeHtml(line)}</li>`;
              })
              .join("")}
          </ul>`
        : `<p class="setup-text">Sem conteúdo.</p>`;

      return `
        <article class="note-card ${catCls}">
          <div class="note-head">
            <span class="note-cat ${catCls}">${escapeHtml(note.category)}</span>
            <span class="record-mono">${escapeHtml(note.updatedAt)}</span>
          </div>
          <h3 class="note-title">${escapeHtml(note.title)}</h3>
          <div class="note-body-wrap">${bodyHtml}</div>
          <div class="note-foot">
            <span></span>
            <div class="action-row">
              <button type="button" class="btn-mini" data-action="edit-note" data-id="${escapeHtml(note.id)}">Editar</button>
              <button type="button" class="btn-danger" data-action="delete-note" data-id="${escapeHtml(note.id)}">Excluir</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderAll() {
  renderAccountHeader();
  renderMatchups();
  renderRunes();
  renderHistory();
  renderNotes();
}

function syncHistoryAccountOptions() {
  const select = document.getElementById("historyAccountInput");
  select.innerHTML = data.accounts.list
    .map((acc) => `<option value="${escapeHtml(acc.key)}">${escapeHtml(acc.nick)} (${escapeHtml(acc.serverLabel)})</option>`)
    .join("");
  const firstSelected = data.accounts.list.find((a) => selectedAccounts.has(a.key));
  if (firstSelected) select.value = firstSelected.key;
}

function openQuickHistory(championName) {
  syncHistoryAccountOptions();
  document.getElementById("historyChampInput").value = championName || "";
  document.getElementById("historyResultInput").value = "win";
  document.getElementById("historyMatchIdInput").value = "";
  document.getElementById("historyNoteInput").value = "";
  historyModal.classList.add("open");
}

function openEditMatchup(id) {
  const m = data.matchups.find((x) => x.id === id);
  if (!m) return;
  document.getElementById("matchupModalTitle").textContent = "Editar matchup";
  document.getElementById("matchupId").value = m.id;
  document.getElementById("matchupChampInput").value = m.champion;
  document.getElementById("matchupDifficultyInput").value = m.difficulty;
  document.getElementById("matchupSetupInput").value = m.setup || "";
  document.getElementById("matchupPlanInput").value = m.plan;
  selectedMatchupSpells = getMatchupSpells(m);
  renderSpellPicker();
  matchupModal.classList.add("open");
}

function openEditNote(id) {
  const n = data.notes.find((x) => x.id === id);
  if (!n) return;
  document.getElementById("noteModalTitle").textContent = "Editar nota";
  document.getElementById("noteId").value = n.id;
  document.getElementById("noteTitleInput").value = n.title;
  document.getElementById("noteCategoryInput").value = n.category;
  document.getElementById("noteBodyInput").value = n.body;
  noteModal.classList.add("open");
}

function openMatchupPage(id) {
  const m = data.matchups.find((x) => x.id === id);
  if (!m) return;

  const pageView = document.getElementById("matchupPageView");
  const pageContent = document.getElementById("matchupPageContent");
  const pageActions = document.getElementById("matchupPageActions");
  if (!pageView || !pageContent || !pageActions) return;

  document.querySelectorAll(".view-section").forEach((s) => s.classList.remove("active"));
  pageView.classList.add("active");

  const stats = getMatchupStats(m.champion);
  const splashUrl = getChampionSplashUrl(m.champion);
  const recordText = stats.total > 0
    ? `${stats.wins}V · ${stats.losses}D (${stats.winrate}% WR)`
    : "Sem jogos no histórico";

  const noteLines = String(m.plan || "")
    .split("\n")
    .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);

  const notesHtml = noteLines.length > 0
    ? `<ul class="mp-notes-list">${noteLines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`
    : `<p class="setup-text">Sem dicas cadastradas para esta matchup ainda.</p>`;

  const setupLower = String(m.setup || "").toLowerCase();
  const matchedRune = runePresets.find((r) => setupLower.includes(r.name.toLowerCase()));

  let runeHtml = "";
  if (matchedRune) {
    const minors = (matchedRune.minors || [])
      .map((x) => `<span class="rune-sub-pill">${renderRuneIcon(x, true)}${escapeHtml(x)}</span>`)
      .join("");
    const sec = (matchedRune.secondary || [])
      .map((x) => `<span class="rune-sub-pill secondary">${renderRuneIcon(x, true)}${escapeHtml(x)}</span>`)
      .join("");
    runeHtml = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
        ${renderRuneIcon(matchedRune.name)}
        <div>
          <div style="font-weight:700;color:#fff;font-size:1.05rem;">${escapeHtml(matchedRune.name)}</div>
          <div class="setup-text">${escapeHtml(matchedRune.tree || "")}</div>
        </div>
      </div>
      <div class="rune-sub-grid">${minors}${sec}</div>
      ${matchedRune.effect ? `<div class="rune-effect-box">${escapeHtml(matchedRune.effect)}</div>` : ""}
    `;
  } else {
    runeHtml = `<p class="setup-text">Configure o nome da runa no Setup (ex: Eletrocutar, Agilidade nos Pés) para ver o detalhamento automático.</p>`;
  }

  const champLower = m.champion.toLowerCase();
  const recent = getScopedHistory()
    .filter((h) => String(h.champion || "").toLowerCase() === champLower)
    .slice(0, 5);

  const recentHtml = recent.length > 0
    ? `<div class="mp-history-mini">
        ${recent.map((h) => {
          const isWin = h.result === "win";
          return `
            <div class="mp-hist-item">
              <span class="result-badge ${isWin ? "win" : "loss"}">
                <i class="dot ${isWin ? "easy" : "hard"}"></i>
                ${isWin ? "Vitória" : "Derrota"}
              </span>
              <span class="setup-text" style="flex:1;">${escapeHtml(h.note || h.rune || "—")}</span>
              <span class="record-mono">${escapeHtml(h.playedAt || "")}</span>
            </div>
          `;
        }).join("")}
      </div>`
    : `<p class="setup-text">Nenhuma partida registrada contra ${escapeHtml(m.champion)} neste escopo.</p>`;

  pageActions.innerHTML = `
    <button type="button" class="btn-mini" data-action="quick-history" data-champion="${escapeHtml(m.champion)}">+ Partida</button>
    <button type="button" class="btn-mini" data-action="edit-matchup" data-id="${escapeHtml(m.id)}">Editar</button>
    <button type="button" class="btn-danger" data-action="delete-matchup" data-id="${escapeHtml(m.id)}">Excluir</button>
  `;

  pageContent.innerHTML = `
    <div class="mp-hero">
      ${splashUrl ? `<img class="mp-hero-bg" src="${escapeHtml(splashUrl)}" alt="${escapeHtml(m.champion)}" />` : ""}
      <div class="mp-hero-overlay"></div>
      <div class="mp-hero-content">
        <div class="mp-portrait">
          ${renderPortrait(m.champion)}
        </div>
        <div>
          <h2 class="mp-title">Kassadin vs. ${escapeHtml(m.champion)}</h2>
          <div class="mp-meta-row">
            ${renderDifficultyPill(m.difficulty)}
            <span>${escapeHtml(recordText)}</span>
            ${m.updatedAt ? `<span style="color:var(--muted);">· Atualizado em ${escapeHtml(m.updatedAt)}</span>` : ""}
          </div>
        </div>
      </div>
    </div>

    <div class="mp-grid">
      <div class="mp-card">
        <div class="mp-card-title">Plano de Rota & Dicas</div>
        ${notesHtml}
      </div>

      <div class="mp-card">
        <div class="mp-card-title">Setup, Runas & Itens</div>
        <div class="mp-setup-text">${renderMatchupSpellsInline(getMatchupSpells(m))}${escapeHtml(m.setup || "Sem setup definido")}</div>
        ${runeHtml}
      </div>
    </div>

    <div class="mp-card" style="margin-top:16px;">
      <div class="mp-card-title">Últimas Partidas vs. ${escapeHtml(m.champion)}</div>
      ${recentHtml}
    </div>
  `;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeMatchupPage() {
  const pageView = document.getElementById("matchupPageView");
  if (pageView) pageView.classList.remove("active");
  document.getElementById("matchupsView").classList.add("active");
  activeTab = "matchups";
  document.querySelectorAll(".nav-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === "matchups");
  });
}

document.getElementById("backToMatchupsBtn")?.addEventListener("click", closeMatchupPage);

function deleteMatchup(id) {
  if (!confirm("Excluir esta matchup?")) return;
  data.matchups = data.matchups.filter((x) => x.id !== id);
  if (expandedMatchupId === id) expandedMatchupId = null;
  if (selectedMatchupId === id) selectedMatchupId = data.matchups[0]?.id || null;
  saveData();
  renderMatchups();
}

let runesReforged = [];
let rbState = {
  id: null,
  primaryTreeId: 8100,
  primarySelections: [8112, 8143, 8138, 8106],
  secondaryTreeId: 8400,
  secondarySelections: [8473, 8444],
  shards: [0, 0, 0]
};

const SHARD_ROWS = [
  [{ label: "AF", title: "+9 Força Adaptativa" }, { label: "AS", title: "+10% Vel. de Ataque" }, { label: "AH", title: "+8 Aceleração de Habilidade" }],
  [{ label: "AF", title: "+9 Força Adaptativa" }, { label: "MS", title: "+2% Vel. de Movimento" }, { label: "HP", title: "+10–180 Vida" }],
  [{ label: "HP", title: "+65 Vida" }, { label: "TEN", title: "+10% Tenacidade" }, { label: "HP+", title: "+10–180 Vida" }]
];

async function initRunesReforged() {
  try {
    const res = await fetch(`${DDRAGON_BASE}/cdn/${ddragonVersion}/data/pt_BR/runesReforged.json`);
    if (!res.ok) return;
    runesReforged = await res.json();
  } catch {}
}

function getRuneTreeById(id) {
  return runesReforged.find((t) => t.id === id) || runesReforged[0];
}

function getRuneObjById(id) {
  for (const tree of runesReforged) {
    for (const slot of tree.slots) {
      const found = slot.runes.find((r) => r.id === id);
      if (found) return { ...found, treeName: tree.name };
    }
  }
  return null;
}

function renderRuneBuilder() {
  const pTabs = document.getElementById("rbPrimaryTabs");
  const pRows = document.getElementById("rbPrimaryRows");
  const sTabs = document.getElementById("rbSecondaryTabs");
  const sRows = document.getElementById("rbSecondaryRows");
  const shRows = document.getElementById("rbShardsRows");
  if (!pTabs || runesReforged.length === 0) return;

  const pTree = getRuneTreeById(rbState.primaryTreeId);
  const sTree = getRuneTreeById(rbState.secondaryTreeId);

  pTabs.innerHTML = runesReforged.map((t) => `
    <button type="button" class="rb-tree-btn ${t.id === pTree.id ? "active" : ""}" data-rb-ptree="${t.id}" title="${escapeHtml(t.name)}">
      <img src="${DDRAGON_BASE}/cdn/img/${t.icon}" alt="${escapeHtml(t.name)}" />
    </button>
  `).join("");

  pRows.innerHTML = pTree.slots.map((slot, rowIdx) => `
    <div class="rb-row">
      ${slot.runes.map((r) => {
        const isSel = rbState.primarySelections[rowIdx] === r.id;
        return `
          <button type="button" class="rb-node ${rowIdx === 0 ? "keystone" : ""} ${isSel ? "active" : ""}"
            data-rb-pnode="${r.id}" data-rb-prow="${rowIdx}" title="${escapeHtml(r.name)}">
            <img src="${DDRAGON_BASE}/cdn/img/${r.icon}" alt="${escapeHtml(r.name)}" />
          </button>
        `;
      }).join("")}
    </div>
  `).join("");

  sTabs.innerHTML = runesReforged.filter((t) => t.id !== pTree.id).map((t) => `
    <button type="button" class="rb-tree-btn ${t.id === sTree.id ? "active" : ""}" data-rb-stree="${t.id}" title="${escapeHtml(t.name)}">
      <img src="${DDRAGON_BASE}/cdn/img/${t.icon}" alt="${escapeHtml(t.name)}" />
    </button>
  `).join("");

  sRows.innerHTML = sTree.slots.slice(1).map((slot, rowIdx) => `
    <div class="rb-row">
      ${slot.runes.map((r) => {
        const isSel = rbState.secondarySelections.includes(r.id);
        return `
          <button type="button" class="rb-node ${isSel ? "active" : ""}"
            data-rb-snode="${r.id}" data-rb-srow="${rowIdx}" title="${escapeHtml(r.name)}">
            <img src="${DDRAGON_BASE}/cdn/img/${r.icon}" alt="${escapeHtml(r.name)}" />
          </button>
        `;
      }).join("")}
    </div>
  `).join("");

  shRows.innerHTML = SHARD_ROWS.map((row, rowIdx) => `
    <div class="rb-row">
      ${row.map((sh, colIdx) => `
        <button type="button" class="rb-shard-btn ${rbState.shards[rowIdx] === colIdx ? "active" : ""}"
          data-rb-shard="${rowIdx}:${colIdx}" title="${escapeHtml(sh.title)}">${sh.label}</button>
      `).join("")}
    </div>
  `).join("");
}

document.getElementById("runeModal").addEventListener("click", (e) => {
  const pTreeBtn = e.target.closest("[data-rb-ptree]");
  if (pTreeBtn) {
    const newId = Number(pTreeBtn.dataset.rbPtree);
    rbState.primaryTreeId = newId;
    const t = getRuneTreeById(newId);
    rbState.primarySelections = t.slots.map((s) => s.runes[0].id);
    if (rbState.secondaryTreeId === newId) {
      const other = runesReforged.find((x) => x.id !== newId);
      if (other) {
        rbState.secondaryTreeId = other.id;
        rbState.secondarySelections = [other.slots[1].runes[0].id, other.slots[2].runes[0].id];
      }
    }
    const keystone = getRuneObjById(rbState.primarySelections[0]);
    if (keystone) document.getElementById("runeEditName").value = keystone.name;
    renderRuneBuilder();
    return;
  }

  const pNode = e.target.closest("[data-rb-pnode]");
  if (pNode) {
    const row = Number(pNode.dataset.rbProw);
    const id = Number(pNode.dataset.rbPnode);
    rbState.primarySelections[row] = id;
    if (row === 0) {
      const keystone = getRuneObjById(id);
      if (keystone) document.getElementById("runeEditName").value = keystone.name;
    }
    renderRuneBuilder();
    return;
  }

  const sTreeBtn = e.target.closest("[data-rb-stree]");
  if (sTreeBtn) {
    const newId = Number(sTreeBtn.dataset.rbStree);
    rbState.secondaryTreeId = newId;
    const t = getRuneTreeById(newId);
    rbState.secondarySelections = [t.slots[1].runes[0].id, t.slots[2].runes[0].id];
    renderRuneBuilder();
    return;
  }

  const sNode = e.target.closest("[data-rb-snode]");
  if (sNode) {
    const id = Number(sNode.dataset.rbSnode);
    const rowIdx = Number(sNode.dataset.rbSrow);
    const sTree = getRuneTreeById(rbState.secondaryTreeId);
    const rowIds = sTree.slots[rowIdx + 1].runes.map((r) => r.id);

    if (rbState.secondarySelections.includes(id)) {
      rbState.secondarySelections = rbState.secondarySelections.filter((x) => x !== id);
    } else {
      rbState.secondarySelections = rbState.secondarySelections.filter((x) => !rowIds.includes(x));
      if (rbState.secondarySelections.length >= 2) rbState.secondarySelections.shift();
      rbState.secondarySelections.push(id);
    }
    renderRuneBuilder();
    return;
  }

  const shardBtn = e.target.closest("[data-rb-shard]");
  if (shardBtn) {
    const [r, c] = shardBtn.dataset.rbShard.split(":").map(Number);
    rbState.shards[r] = c;
    renderRuneBuilder();
  }
});

function openEditRune(id) {
  const r = runePresets.find((x) => x.id === id);
  if (!r) return;
  rbState.id = r.id;
  if (r.rbState) {
    rbState = JSON.parse(JSON.stringify(r.rbState));
  }
  document.getElementById("runeEditId").value = r.id;
  document.getElementById("runeEditName").value = r.name;
  document.getElementById("runeEditEffect").value = r.effect || "";
  document.getElementById("runeEditWhen").value = r.when || "";
  renderRuneBuilder();
  runeModal.classList.add("open");
}

document.getElementById("runeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("runeEditId").value;
  const idx = runePresets.findIndex((x) => x.id === id);
  if (idx === -1) return;

  const pTree = getRuneTreeById(rbState.primaryTreeId);
  const minors = rbState.primarySelections.slice(1).map((rid) => getRuneObjById(rid)?.name).filter(Boolean);
  const secondary = rbState.secondarySelections.map((rid) => getRuneObjById(rid)?.name).filter(Boolean);

  runePresets[idx] = {
    ...runePresets[idx],
    name: document.getElementById("runeEditName").value.trim(),
    tree: `${pTree?.name || ""} · ${minors.join(" · ")}`,
    minors,
    secondary,
    effect: document.getElementById("runeEditEffect").value.trim(),
    when: document.getElementById("runeEditWhen").value.trim(),
    rbState: JSON.parse(JSON.stringify(rbState))
  };

  saveRunes();
  runeModal.classList.remove("open");
  renderRunes();
});

function deleteNote(id) {
  if (!confirm("Excluir esta nota?")) return;
  data.notes = data.notes.filter((x) => x.id !== id);
  saveData();
  renderNotes();
}

function deleteHistory(id) {
  data.history = data.history.filter((h) => h.id !== id);
  if (expandedHistoryId === id) expandedHistoryId = null;
  saveData();
  renderAll();
}

document.addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  if (!actionEl) return;

  const { action, id, champion } = actionEl.dataset;
  if (action === "toggle") {
    expandedMatchupId = expandedMatchupId === id ? null : id;
    renderMatchups();
  } else if (action === "toggle-history") {
    expandedHistoryId = expandedHistoryId === id ? null : id;
    renderHistory();
  } else if (action === "open-page") {
    e.stopPropagation();
    openMatchupPage(id);
  } else if (action === "select") {
    selectedMatchupId = id;
    openMatchupPage(id);
  } else if (action === "toggle-rune") {
    expandedRuneId = expandedRuneId === id ? null : id;
    renderRunes();
  } else if (action === "edit-rune") {
    openEditRune(id);
  } else if (action === "quick-history") {
    openQuickHistory(champion || "");
  } else if (action === "edit-matchup") {
    openEditMatchup(id);
  } else if (action === "delete-matchup") {
    deleteMatchup(id);
  } else if (action === "edit-note") {
    openEditNote(id);
  } else if (action === "delete-note") {
    deleteNote(id);
  } else if (action === "delete-history") {
    e.stopPropagation();
    deleteHistory(id);
  }
});

document.getElementById("accountSwitcher").addEventListener("click", (e) => {
  const chip = e.target.closest(".account-chip");
  if (!chip) return;
  const key = chip.dataset.account;
  if (selectedAccounts.has(key)) {
    if (selectedAccounts.size === 1) return;
    selectedAccounts.delete(key);
  } else {
    selectedAccounts.add(key);
  }
  renderAll();
});

document.getElementById("mergeAllBtn").addEventListener("click", () => {
  selectedAccounts = new Set(data.accounts.list.map((a) => a.key));
  renderAll();
});

document.getElementById("quickRunesBtn").addEventListener("click", () => {
  const btn = document.querySelector('.nav-tab[data-tab="runes"]');
  if (btn) btn.click();
});

document.getElementById("runeFilterGroup").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll("#runeFilterGroup .chip").forEach((b) => b.classList.remove("active"));
  chip.classList.add("active");
  activeRuneView = chip.dataset.runeView;
  renderRunes();
});

document.getElementById("toggleBuildTesterBtn").addEventListener("click", (e) => {
  const drawer = document.getElementById("buildTesterDrawer");
  const isHidden = drawer.classList.toggle("hidden");
  e.target.textContent = isHidden ? "Testador de build ▾" : "Testador de build ▴";
});

["btKeystone", "btSecondary", "btItem1", "btItem2", "btItem3", "btBoots"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("change", () => {
    renderBuildTester();
    if (id === "btKeystone") {
      const k = el.value;
      const found = runePresets.find((r) => r.name === k);
      if (found) renderRuneVisualizer(found);
    }
  });
});

document.getElementById("accountsBtn").addEventListener("click", () => {
  const [a1, a2, a3] = data.accounts.list;
  document.getElementById("acc1NickInput").value = a1?.nick || "";
  document.getElementById("acc1RegionInput").value = a1?.region || "JP1";
  document.getElementById("acc2NickInput").value = a2?.nick || "";
  document.getElementById("acc2RegionInput").value = a2?.region || "JP1";
  document.getElementById("acc3NickInput").value = a3?.nick || "";
  document.getElementById("acc3RegionInput").value = a3?.region || "BR1";
  document.getElementById("dedupeMergedInput").checked = Boolean(data.accounts.dedupeMerged);
  accountsModal.classList.add("open");
});

document.getElementById("accountsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const r1 = document.getElementById("acc1RegionInput").value.trim().toUpperCase() || "JP1";
  const r2 = document.getElementById("acc2RegionInput").value.trim().toUpperCase() || "JP1";
  const r3 = document.getElementById("acc3RegionInput").value.trim().toUpperCase() || "BR1";
  data.accounts = {
    list: [
      { key: "acc1", nick: document.getElementById("acc1NickInput").value.trim() || "Lontra#9120", region: r1, serverLabel: regionToServer(r1) },
      { key: "acc2", nick: document.getElementById("acc2NickInput").value.trim() || "Julia Malvada#br3", region: r2, serverLabel: regionToServer(r2) },
      { key: "acc3", nick: document.getElementById("acc3NickInput").value.trim() || "Lontr4#br2", region: r3, serverLabel: regionToServer(r3) }
    ],
    dedupeMerged: document.getElementById("dedupeMergedInput").checked
  };
  saveData();
  accountsModal.classList.remove("open");
  renderAll();
});

document.getElementById("historyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  data.history.unshift({
    id: "h" + Date.now(),
    account: document.getElementById("historyAccountInput").value,
    champion: document.getElementById("historyChampInput").value.trim(),
    result: document.getElementById("historyResultInput").value,
    matchId: document.getElementById("historyMatchIdInput").value.trim(),
    note: document.getElementById("historyNoteInput").value.trim(),
    playedAt: new Date().toLocaleDateString("pt-PT"),
    timestamp: Date.now()
  });
  saveData();
  historyModal.classList.remove("open");
  renderAll();
});

document.getElementById("viewTableBtn").addEventListener("click", (e) => {
  e.target.classList.add("active");
  document.getElementById("viewCarouselBtn").classList.remove("active");
  tableView.classList.remove("hidden");
  carouselView.classList.add("hidden");
});

document.getElementById("viewCarouselBtn").addEventListener("click", (e) => {
  e.target.classList.add("active");
  document.getElementById("viewTableBtn").classList.remove("active");
  tableView.classList.add("hidden");
  carouselView.classList.remove("hidden");
});

document.getElementById("carouselPrev").addEventListener("click", () => {
  matchupsCarousel.scrollBy({ left: -274, behavior: "smooth" });
});

document.getElementById("carouselNext").addEventListener("click", () => {
  matchupsCarousel.scrollBy({ left: 274, behavior: "smooth" });
});

document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeTab = btn.dataset.tab;
    document.getElementById("matchupsView").classList.toggle("active", activeTab === "matchups");
    document.getElementById("runesView").classList.toggle("active", activeTab === "runes");
    document.getElementById("historyView").classList.toggle("active", activeTab === "history");
    document.getElementById("notesView").classList.toggle("active", activeTab === "notes");
    document.getElementById("matchupPageView")?.classList.remove("active");

    if (activeTab === "matchups" || activeTab === "runes") newBtn.textContent = "+ Nova matchup";
    else if (activeTab === "history") newBtn.textContent = "+ Partida";
    else newBtn.textContent = "+ Nova nota";
  });
});

document.getElementById("difficultyFilters").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll("#difficultyFilters .chip").forEach((b) => b.classList.remove("active"));
  chip.classList.add("active");
  activeDifficulty = chip.dataset.difficulty;
  renderMatchups();
});

document.getElementById("historyResultFilters").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll("#historyResultFilters .chip").forEach((b) => b.classList.remove("active"));
  chip.classList.add("active");
  activeHistoryResult = chip.dataset.result;
  renderHistory();
});

document.getElementById("noteCategoryFilters").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll("#noteCategoryFilters .chip").forEach((b) => b.classList.remove("active"));
  chip.classList.add("active");
  activeNoteCategory = chip.dataset.category;
  renderNotes();
});

matchupSearchInput.addEventListener("input", renderMatchups);
historySearchInput.addEventListener("input", renderHistory);
noteSearchInput.addEventListener("input", renderNotes);

newBtn.addEventListener("click", () => {
  if (activeTab === "matchups" || activeTab === "runes") {
    document.getElementById("matchupModalTitle").textContent = "Nova matchup";
    document.getElementById("matchupId").value = "";
    document.getElementById("matchupChampInput").value = "";
    document.getElementById("matchupDifficultyInput").value = "Skill";
    document.getElementById("matchupSetupInput").value = "Flash + Ignite · Eletrocutar";
    document.getElementById("matchupPlanInput").value = "";
    selectedMatchupSpells = ["SummonerFlash", "SummonerDot"];
    renderSpellPicker();
    matchupModal.classList.add("open");
  } else if (activeTab === "history") {
    openQuickHistory("");
  } else {
    document.getElementById("noteModalTitle").textContent = "Nova nota";
    document.getElementById("noteId").value = "";
    document.getElementById("noteTitleInput").value = "";
    document.getElementById("noteCategoryInput").value = "Dicas";
    document.getElementById("noteBodyInput").value = "";
    noteModal.classList.add("open");
  }
});

document.getElementById("matchupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("matchupId").value;
  const entry = {
    id: id || "m" + Date.now(),
    champion: document.getElementById("matchupChampInput").value.trim(),
    difficulty: document.getElementById("matchupDifficultyInput").value,
    spells: [...selectedMatchupSpells],
    setup: document.getElementById("matchupSetupInput").value.trim(),
    plan: document.getElementById("matchupPlanInput").value.trim(),
    updatedAt: new Date().toLocaleDateString("pt-PT")
  };
  if (id) {
    const idx = data.matchups.findIndex((x) => x.id === id);
    if (idx !== -1) data.matchups[idx] = entry;
  } else {
    data.matchups.unshift(entry);
  }
  expandedMatchupId = entry.id;
  selectedMatchupId = entry.id;
  saveData();
  renderAll();
  matchupModal.classList.remove("open");
});

document.getElementById("noteForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("noteId").value;
  const entry = {
    id: id || "n" + Date.now(),
    title: document.getElementById("noteTitleInput").value.trim(),
    category: document.getElementById("noteCategoryInput").value,
    body: document.getElementById("noteBodyInput").value.trim(),
    updatedAt: new Date().toLocaleDateString("pt-PT")
  };
  if (id) {
    const idx = data.notes.findIndex((x) => x.id === id);
    if (idx !== -1) data.notes[idx] = entry;
  } else {
    data.notes.unshift(entry);
  }
  saveData();
  renderNotes();
  noteModal.classList.remove("open");
});

function closeAllModals() {
  matchupModal.classList.remove("open");
  noteModal.classList.remove("open");
  accountsModal.classList.remove("open");
  historyModal.classList.remove("open");
  if (runeModal) runeModal.classList.remove("open");
}

document.querySelectorAll(".cancel-modal").forEach((btn) => {
  btn.addEventListener("click", closeAllModals);
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeAllModals();
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllModals();
});

renderAll();
initDDragon();
syncHistoryFromJson();
