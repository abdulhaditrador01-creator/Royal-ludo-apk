/**
 * =========================================================================
 * GAME CONSTANTS, SHOP CATALOGS, BOARD PATHS & GLOBAL STATE
 * =========================================================================
 */
const PROFILES_STORAGE_KEY = 'ludo_royale_profiles_v4';

const DAILY_QUEST_DEFS = [
  {
    id: 'q_login',
    title: 'Royal Daily Check-In',
    desc: 'Log in today to claim your daily royal tribute',
    badge: 'DAILY BONUS',
    target: 1,
    reward: 500
  },
  {
    id: 'q_wins',
    title: 'Crown Conqueror',
    desc: 'Win any battle in Classic, Rush, or Power-Ups',
    badge: 'VICTORY',
    target: 1,
    reward: 800
  },
  {
    id: 'q_captures',
    title: 'Imperial Hunter',
    desc: 'Capture 2 opponent pawns in battle',
    badge: 'COMBAT',
    target: 2,
    reward: 1200
  },
  {
    id: 'q_sixes',
    title: 'Fortune Roller',
    desc: 'Roll 3 Royal Sixes across your matches today',
    badge: 'LUCK',
    target: 3,
    reward: 1000
  },
  {
    id: 'q_home',
    title: 'Sanctuary Sovereign',
    desc: 'Bring 4 pawns safely into the Central Crown',
    badge: 'MASTERY',
    target: 4,
    reward: 1500
  }
];

const ACHIEVEMENT_DEFS = [
  { id: 'ach_first_blood', title: 'First Blood', desc: 'Capture your first opponent pawn', reward: 1000 },
  { id: 'ach_hat_trick', title: 'Hat-Trick Hunter', desc: 'Capture 3 pawns in a single match', reward: 2500 },
  { id: 'ach_royal_six', title: 'Lord of Sixes', desc: 'Roll 15 Royal Sixes across your career', reward: 2000 },
  { id: 'ach_untouchable', title: 'Untouchable Sovereign', desc: 'Win a match with 0 pawns captured', reward: 3000 },
  { id: 'ach_architect', title: 'Grand Architect', desc: 'Unlock 3 Armory skins', reward: 1800 },
  { id: 'ach_cup_king', title: 'Tournament Monarch', desc: 'Win a Royal Knockout Cup Final', reward: 5000 }
];

const SEASON_ROAD_MILESTONES = [
  { id: 'sr_25', trophies: 25, title: 'Palace Recruit', tier: 'Bronze Guard', reward: 500 },
  { id: 'sr_75', trophies: 75, title: 'Sentry Captain', tier: 'Bronze Guard', reward: 800 },
  { id: 'sr_150', trophies: 150, title: 'Silver Knighthood', tier: 'Silver Knight', reward: 1200 },
  { id: 'sr_300', trophies: 300, title: 'Golden Emirate', tier: 'Golden Emir', reward: 1800 },
  { id: 'sr_500', trophies: 500, title: 'Royal Strategist', tier: 'Golden Emir', reward: 2500 },
  { id: 'sr_750', trophies: 750, title: 'Grand Vizier Seal', tier: 'Grand Vizier', reward: 3500 },
  { id: 'sr_1100', trophies: 1100, title: 'Citadel Sovereign', tier: 'Grand Vizier', reward: 5000 },
  { id: 'sr_1500', trophies: 1500, title: 'Imperial Sultan Crown', tier: 'Imperial Sultan', reward: 7500 },
  { id: 'sr_2000', trophies: 2000, title: 'Eternal Dynasty Crest', tier: 'Imperial Sultan', reward: 12000 }
];

const TREASURY_CHEST_COOLDOWN_MS = 4 * 60 * 60 * 1000;
const TREASURY_CHEST_REWARD = 600;

const ROYAL_AVATARS = [
  { id: 'sultan', name: 'Imperial Sultan', bg: '#183668', accent: '#ffd447' },
  { id: 'queen', name: 'Crown Queen', bg: '#4c1d95', accent: '#f9a8d4' },
  { id: 'knight', name: 'Gold Knight', bg: '#1e293b', accent: '#93c5fd' },
  { id: 'vizier', name: 'Grand Vizier', bg: '#064e3b', accent: '#6ee7b7' },
  { id: 'sorceress', name: 'Arcane Mystic', bg: '#3b0764', accent: '#c084fc' },
  { id: 'emir', name: 'Desert Emir', bg: '#7c2d12', accent: '#fde047' },
  { id: 'assassin', name: 'Shadow Blade', bg: '#0f172a', accent: '#f87171' },
  { id: 'pharaoh', name: 'Sun Pharaoh', bg: '#1e3a8a', accent: '#fbbf24' }
];

const RANK_TIERS = [
  { min: 1500, name: 'Imperial Sultan', short: 'SULTAN', color: '#fde047', bg: 'rgba(245,158,11,0.22)', border: 'rgba(253,224,71,0.75)' },
  { min: 700, name: 'Grand Vizier', short: 'VIZIER', color: '#c084fc', bg: 'rgba(147,51,234,0.22)', border: 'rgba(192,132,252,0.7)' },
  { min: 300, name: 'Golden Emir', short: 'EMIR', color: '#fbbf24', bg: 'rgba(217,119,6,0.2)', border: 'rgba(251,191,36,0.65)' },
  { min: 100, name: 'Silver Knight', short: 'KNIGHT', color: '#93c5fd', bg: 'rgba(59,130,246,0.2)', border: 'rgba(147,197,253,0.6)' },
  { min: 0, name: 'Bronze Guard', short: 'GUARD', color: '#fdba74', bg: 'rgba(180,83,9,0.2)', border: 'rgba(253,186,116,0.5)' }
];

function getRankTier(trophies = 0) {
  const t = Number(trophies) || 0;
  return RANK_TIERS.find(r => t >= r.min) || RANK_TIERS[RANK_TIERS.length - 1];
}

const MAX_PLAYER_LEVEL = 100;

// Smooth escalating XP curve: every level gradually takes longer (Lv 1->2: 156 XP ... Lv 99->100: 38,572 XP)
function getXpNeededForLevel(level) {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL - 1, Math.floor(Number(level) || 1)));
  return Math.round(120 + lv * 32 + Math.pow(lv, 2) * 3.6);
}

function getTotalXpForLevel(targetLevel) {
  const target = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(Number(targetLevel) || 1)));
  let total = 0;
  for (let lv = 1; lv < target; lv++) total += getXpNeededForLevel(lv);
  return total;
}

function getLevelInfoFromXp(totalXp) {
  const xp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  let remaining = xp;
  while (level < MAX_PLAYER_LEVEL) {
    const need = getXpNeededForLevel(level);
    if (remaining < need) {
      return {
        level,
        maxLevel: MAX_PLAYER_LEVEL,
        xpIntoLevel: remaining,
        xpNeeded: need,
        xpPct: Math.min(100, Math.round((remaining / need) * 100)),
        totalXp: xp,
        isMax: false
      };
    }
    remaining -= need;
    level++;
  }
  return {
    level: MAX_PLAYER_LEVEL,
    maxLevel: MAX_PLAYER_LEVEL,
    xpIntoLevel: 0,
    xpNeeded: 0,
    xpPct: 100,
    totalXp: xp,
    isMax: true
  };
}

function getLevelRewardDef(level) {
  const lv = Math.max(2, Math.min(MAX_PLAYER_LEVEL, Math.floor(Number(level) || 2)));
  let coins = 250 + lv * 75;
  if (lv % 10 === 0) coins += 1500;
  else if (lv % 5 === 0) coins += 500;
  if (lv === 100) coins = 25000;

  const skins = [];
  if (typeof ARMORY_CATALOG !== 'undefined') {
    ['dice', 'pawn'].forEach(cat => {
      (ARMORY_CATALOG[cat] || []).forEach(item => {
        if (item.unlockLevel === lv) {
          skins.push({ category: cat, id: item.id, name: item.name });
        }
      });
    });
  }
  return {
    level: lv,
    coins,
    skins,
    isMilestone: skins.length > 0 || lv % 10 === 0
  };
}

const ARMORY_CATALOG = {
  dice: [
    { id: 'ivory', name: 'Royal Ivory', price: 0, bg: '#f8fafc', pip: '#dc2626', aura: '#fff3b0', spark: '#f5b932' },
    { id: 'obsidian', name: 'Obsidian Gold', price: 1200, bg: '#0f172a', pip: '#f5b932', aura: '#f5b932', spark: '#fff0a6' },
    { id: 'jade', name: 'Emerald Jade', price: 2500, bg: '#065f46', pip: '#fffbeb', aura: '#34d399', spark: '#a7f3d0' },
    { id: 'crimson', name: 'Imperial Ruby', price: 100, bg: '#991b1b', pip: '#fff3b0', aura: '#f87171', spark: '#fecaca' },
    { id: 'plasma', name: 'Dragon Plasma [ANIM]', price: 0, unlockLevel: 10, bg: '#2e1065', pip: '#f0abfc', aura: '#d946ef', spark: '#f5d0fe' },
    { id: 'neon', name: 'Cyber Neon [ANIM]', price: 100, bg: '#042f2e', pip: '#22d3ee', aura: '#06b6d4', spark: '#a5f3fc' },
    { id: 'inferno', name: 'Solar Inferno [ANIM]', price: 100, bg: '#7c2d12', pip: '#fef08a', aura: '#f97316', spark: '#fde047' },
    { id: 'frost', name: 'Celestial Frost [ANIM]', price: 100, bg: '#0c4a6e', pip: '#ffffff', aura: '#38bdf8', spark: '#e0f2fe' },
    { id: 'royal_teal', name: 'Royal Silver & Teal', price: 100, bg: '#0f766e', pip: '#fbbf24', aura: '#2dd4bf', spark: '#fef9c3' },
    { id: 'desert_cactus', name: 'Desert Sunset Cactus', price: 100, bg: '#f59e0b', pip: '#facc15', aura: '#fb923c', spark: '#fef3c7' },
    { id: 'citrus_orange', name: 'Citrus Orange Slice', price: 100, bg: '#f97316', pip: '#ffedd5', aura: '#fef08a', spark: '#84cc16' },
    { id: 'cobalt_mandala', name: 'Cobalt Blue Mandala', price: 100, bg: '#1e40af', pip: '#fef08a', aura: '#38bdf8', spark: '#f97316' },
    { id: 'ruby_sunburst', name: 'Ruby Red Sunburst', price: 100, bg: '#b91c1c', pip: '#ffe4e6', aura: '#f59e0b', spark: '#fef08a' },
    { id: 'antique_crimson', name: 'Antique Gold & Crimson', price: 100, bg: '#ead8a8', pip: '#fbbf24', aura: '#d97706', spark: '#dc2626' },
    { id: 'imperial_gold_red', name: 'Imperial Red & Gold', price: 100, bg: '#dc2626', pip: '#facc15', aura: '#fde047', spark: '#f59e0b' },
    { id: 'moroccan_blue', name: 'Moroccan Gold & Blue', price: 100, bg: '#e7cf9b', pip: '#fbbf24', aura: '#2563eb', spark: '#f59e0b' },
    { id: 'violet_lotus', name: 'Violet Lotus Blossom', price: 100, bg: '#6d28d9', pip: '#f97316', aura: '#22d3ee', spark: '#facc15' },
    { id: 'solar_phoenix', name: 'Solar Phoenix', price: 4500, bg: '#f97316', pip: '#7f1d1d', aura: '#fde047', spark: '#ff4500', isLegendary: true },
    { id: 'thunder_zeus', name: 'Thunder Zeus', price: 4500, bg: '#fde047', pip: '#1e1b4b', aura: '#fef08a', spark: '#38bdf8', isLegendary: true },
    { id: 'shadow_samurai', name: 'Shadow Samurai', price: 4800, bg: '#e11d48', pip: '#1f0409', aura: '#fb7185', spark: '#e11d48', isLegendary: true },
    { id: 'royal_diamond', name: 'Royal Diamond', price: 5200, bg: '#bae6fd', pip: '#1e3a8a', aura: '#ffffff', spark: '#7dd3fc', isLegendary: true },
    { id: 'emerald_cobra', name: 'Emerald Cobra', price: 0, unlockLevel: 25, bg: '#22c55e', pip: '#052e16', aura: '#bef264', spark: '#22c55e', isLegendary: true },
    { id: 'cosmic_nebula', name: 'Cosmic Nebula', price: 0, unlockLevel: 45, bg: '#a855f7', pip: '#2e1065', aura: '#e879f9', spark: '#38bdf8', isLegendary: true },
    { id: 'pharaoh_scarab', name: 'Pharaoh Scarab', price: 5000, bg: '#eab308', pip: '#134e4a', aura: '#facc15', spark: '#2dd4bf', isLegendary: true },
    { id: 'sakura_kitsune', name: 'Sakura Kitsune', price: 5400, bg: '#fbcfe8', pip: '#9d174d', aura: '#fbcfe8', spark: '#f472b6', isLegendary: true },
    { id: 'artist_paint', name: 'Artist Paint', price: 4800, bg: '#ffe6f7', pip: '#ff1e56', aura: '#ff2e93', spark: '#00f2fe', isLegendary: true },
    { id: 'glacial_wolf', name: 'Glacial Wolf', price: 0, unlockLevel: 70, bg: '#7dd3fc', pip: '#0c4a6e', aura: '#67e8f9', spark: '#38bdf8', isLegendary: true },
    { id: 'imperial_lion', name: 'Imperial Lion', price: 0, unlockLevel: 100, bg: '#f59e0b', pip: '#7c2d12', aura: '#ffd700', spark: '#ff7700', isLegendary: true },
    { id: 'cyber_mecha', name: 'Cyber Mecha', price: 5600, bg: '#10b981', pip: '#022c22', aura: '#34d399', spark: '#10b981', isLegendary: true }
  ],
  pawn: [
    { id: 'royal', name: 'Imperial Dome', price: 0 },
    { id: 'gem', name: 'Crown Diamond', price: 1500 },
    { id: 'knight', name: 'Heraldic Star', price: 3000 },
    { id: 'classic_pawn', name: 'Imperial Classic Pawn', price: 2200 },
    { id: 'astral_pawn', name: 'Astral Zodiac Pawn', price: 0, unlockLevel: 15 },
    { id: 'cyber_pawn', name: 'Cybernetic Mech Pawn', price: 2900 },
    { id: 'ocean_pawn', name: 'Atlantis Ocean Pawn', price: 3100 },
    { id: 'phoenix_pawn', name: 'Solar Phoenix [ANIM]', price: 4200, diceId: 'solar_phoenix', isLegendary: true },
    { id: 'zeus_pawn', name: 'Thunder Zeus [ANIM]', price: 4200, diceId: 'thunder_zeus', isLegendary: true },
    { id: 'samurai_pawn', name: 'Shadow Samurai [ANIM]', price: 4500, diceId: 'shadow_samurai', isLegendary: true },
    { id: 'diamond_pawn', name: 'Royal Diamond [ANIM]', price: 4800, diceId: 'royal_diamond', isLegendary: true },
    { id: 'cobra_pawn', name: 'Emerald Cobra [ANIM]', price: 0, unlockLevel: 30, diceId: 'emerald_cobra', isLegendary: true },
    { id: 'nebula_pawn', name: 'Cosmic Nebula [ANIM]', price: 0, unlockLevel: 50, diceId: 'cosmic_nebula', isLegendary: true },
    { id: 'scarab_pawn', name: 'Pharaoh Scarab [ANIM]', price: 4600, diceId: 'pharaoh_scarab', isLegendary: true },
    { id: 'kitsune_pawn', name: 'Sakura Kitsune [ANIM]', price: 5000, diceId: 'sakura_kitsune', isLegendary: true },
    { id: 'artist_pawn', name: 'Artist Paint [ANIM]', price: 4500, diceId: 'artist_paint', isLegendary: true },
    { id: 'wolf_pawn', name: 'Glacial Wolf [ANIM]', price: 0, unlockLevel: 75, diceId: 'glacial_wolf', isLegendary: true },
    { id: 'lion_pawn', name: 'Imperial Lion [ANIM]', price: 0, unlockLevel: 100, diceId: 'imperial_lion', isLegendary: true },
    { id: 'mecha_pawn', name: 'Cyber Mecha [ANIM]', price: 5200, diceId: 'cyber_mecha', isLegendary: true }
  ],
  board: [
    { id: 'marble', name: 'Ivory Marble', price: 0, c1: '#fcfaf2', c2: '#e7e0cf', starTile: '#fef3c7', line: '#cbd5e1' },
    { id: 'winter_crystal', name: 'Winter Ice Crystal', price: 3400, c1: '#2b2654', c2: '#2e5685', starTile: '#bde8ff', line: '#5a8bb8' },
    { id: 'atlantis_ocean', name: 'Underwater Atlantis', price: 100, c1: '#0e3859', c2: '#071b2e', starTile: '#ffd369', line: '#6c8c99' },
    { id: 'cybernetic_mech', name: 'Cybernetic Mech', price: 3500, c1: '#181e26', c2: '#0f141c', starTile: '#47bdff', line: '#2c3542' },
    { id: 'celestial_cosmos', name: 'Celestial Cosmos', price: 3200, c1: '#1d2242', c2: '#11152c', starTile: '#eab854', line: '#d9b766' },
    { id: 'desert_oasis', name: 'Desert Oasis', price: 2800, c1: '#f6e7c4', c2: '#dec18b', starTile: '#f7d372', line: '#9e773e' },
    { id: 'cyber', name: 'Cyber Mech', price: 1800, c1: '#475569', c2: '#1e293b', starTile: '#0f172a', line: '#0f172a' },
    { id: 'forest', name: 'Enchanted Forest', price: 2400, c1: '#6b7256', c2: '#3f4a32', starTile: '#85966a', line: '#29301e' },
    { id: 'glacier', name: 'Frozen Glacier', price: 3000, c1: '#e0f2fe', c2: '#bae6fd', starTile: '#7dd3fc', line: '#38bdf8' },
    { id: 'oasis', name: 'Arabian Oasis', price: 3600, c1: '#f3e1b8', c2: '#d9b87c', starTile: '#eab308', line: '#926c34' },
    { id: 'emerald', name: 'Emerald Palace', price: 4200, c1: '#064e3b', c2: '#022c22', starTile: '#047857', line: 'rgba(245,185,50,0.32)' },
    { id: 'desert', name: 'Desert Sandstone', price: 4800, c1: '#fef3c7', c2: '#fde68a', starTile: '#fcd34d', line: '#d97706' }
  ],
  frame: [
    { id: 'none', name: 'Classic Gold Rim', price: 0, border: '#f5b932', glow: 'rgba(245,185,50,0.35)' },
    { id: 'gold_laurel', name: 'Imperial Gold Laurel', price: 1500, border: '#fde047', glow: 'rgba(253,224,71,0.7)' },
    { id: 'emerald_jade', name: 'Sultanate Jade Ring', price: 2200, border: '#34d399', glow: 'rgba(52,211,153,0.7)' },
    { id: 'crimson_ruby', name: 'Dragon Ruby Crest', price: 3000, border: '#fb7185', glow: 'rgba(244,63,94,0.75)' },
    { id: 'celestial_halo', name: 'Astral Prism [ANIM]', price: 4200, border: '#38bdf8', glow: 'rgba(56,189,248,0.85)', animated: true },
    { id: 'solar_flame', name: 'Blazing Flame Crown [ANIM]', price: 3200, border: '#ff6a00', glow: 'rgba(255,106,0,0.9)', flame: true, animated: true },
    { id: 'phoenix_blaze', name: 'Solar Phoenix Blaze [ANIM]', price: 4500, diceId: 'solar_phoenix', border: '#f97316', glow: 'rgba(253,224,71,0.92)', flame: true, animated: true },
    { id: 'inferno_ember', name: 'Solar Inferno Ember [ANIM]', price: 3600, diceId: 'inferno', border: '#ef4444', glow: 'rgba(249,115,22,0.9)', flame: true, animated: true },
    { id: 'imperial_lion', name: 'Imperial Lion Mane [ANIM]', price: 5200, diceId: 'imperial_lion', border: '#fbbf24', glow: 'rgba(245,158,11,0.9)', flame: true, animated: true },
    { id: 'thunder_zeus', name: 'Thunder Zeus Storm [ANIM]', price: 4500, diceId: 'thunder_zeus', border: '#fde047', glow: 'rgba(56,189,248,0.9)', animated: true },
    { id: 'shadow_samurai', name: 'Shadow Samurai Blade [ANIM]', price: 4800, diceId: 'shadow_samurai', border: '#e11d48', glow: 'rgba(251,113,133,0.88)', animated: true },
    { id: 'royal_diamond', name: 'Royal Diamond Prism [ANIM]', price: 5000, diceId: 'royal_diamond', border: '#bae6fd', glow: 'rgba(255,255,255,0.9)', animated: true },
    { id: 'emerald_cobra', name: 'Emerald Cobra Venom [ANIM]', price: 4600, diceId: 'emerald_cobra', border: '#22c55e', glow: 'rgba(190,242,100,0.85)', animated: true },
    { id: 'cosmic_nebula', name: 'Cosmic Nebula Orbit [ANIM]', price: 4900, diceId: 'cosmic_nebula', border: '#e879f9', glow: 'rgba(168,85,247,0.9)', animated: true },
    { id: 'pharaoh_scarab', name: 'Pharaoh Scarab Sun [ANIM]', price: 4800, diceId: 'pharaoh_scarab', border: '#facc15', glow: 'rgba(45,212,191,0.85)', animated: true },
    { id: 'sakura_kitsune', name: 'Sakura Kitsune Blossom [ANIM]', price: 5100, diceId: 'sakura_kitsune', border: '#f472b6', glow: 'rgba(251,207,232,0.9)', animated: true },
    { id: 'artist_paint', name: 'Artist Chroma Splash [ANIM]', price: 4700, diceId: 'artist_paint', border: '#ff2e93', glow: 'rgba(0,242,254,0.88)', animated: true },
    { id: 'glacial_wolf', name: 'Glacial Wolf Blizzard [ANIM]', price: 5000, diceId: 'glacial_wolf', border: '#38bdf8', glow: 'rgba(186,230,253,0.9)', animated: true },
    { id: 'cyber_mecha', name: 'Cyber Mecha Matrix [ANIM]', price: 5400, diceId: 'cyber_mecha', border: '#10b981', glow: 'rgba(52,211,153,0.88)', animated: true },
    { id: 'dragon_plasma', name: 'Dragon Plasma Aura [ANIM]', price: 3800, diceId: 'plasma', border: '#d946ef', glow: 'rgba(240,171,252,0.88)', animated: true },
    { id: 'cyber_neon', name: 'Cyber Neon Scanner [ANIM]', price: 3800, diceId: 'neon', border: '#22d3ee', glow: 'rgba(103,232,249,0.88)', animated: true },
    { id: 'celestial_frost', name: 'Celestial Frost Halo [ANIM]', price: 3800, diceId: 'frost', border: '#7dd3fc', glow: 'rgba(224,242,254,0.9)', animated: true }
  ],
  title: [
    { id: 'none', name: 'No Title', label: '', price: 0, color: '#94a3b8' },
    { id: 'arena_gladiator', name: 'Arena Gladiator', label: 'ARENA GLADIATOR', price: 1000, color: '#fb923c', animated: true },
    { id: 'silk_prince', name: 'Silk Road Noble', label: 'SILK ROAD NOBLE', price: 1800, color: '#34d399', animated: true },
    { id: 'shadow_tactician', name: 'Shadow Tactician', label: 'SHADOW TACTICIAN', price: 2500, color: '#c084fc', animated: true },
    { id: 'mythic_monarch', name: 'Mythic Monarch', label: 'MYTHIC MONARCH', price: 4000, color: '#fde047', animated: true },
    { id: 'flame_sovereign', name: 'Flame Sovereign [ANIM]', label: 'FLAME SOVEREIGN', price: 2800, color: '#ff7b00', flame: true, animated: true },
    { id: 'phoenix_reborn', name: 'Solar Phoenix [ANIM]', label: 'SOLAR PHOENIX', price: 4500, diceId: 'solar_phoenix', color: '#fde047', flame: true, animated: true },
    { id: 'inferno_warlord', name: 'Solar Inferno [ANIM]', label: 'INFERNO WARLORD', price: 3600, diceId: 'inferno', color: '#fb923c', flame: true, animated: true },
    { id: 'imperial_lion', name: 'Imperial Lion [ANIM]', label: 'IMPERIAL LION', price: 5200, diceId: 'imperial_lion', color: '#ffd700', flame: true, animated: true },
    { id: 'thunder_zeus', name: 'Thunder Zeus [ANIM]', label: 'THUNDER SOVEREIGN', price: 4500, diceId: 'thunder_zeus', color: '#fef08a', animated: true },
    { id: 'shadow_samurai', name: 'Shadow Samurai [ANIM]', label: 'SHADOW SAMURAI', price: 4800, diceId: 'shadow_samurai', color: '#fb7185', animated: true },
    { id: 'royal_diamond', name: 'Royal Diamond [ANIM]', label: 'ROYAL DIAMOND', price: 5000, diceId: 'royal_diamond', color: '#bae6fd', animated: true },
    { id: 'emerald_cobra', name: 'Emerald Cobra [ANIM]', label: 'EMERALD COBRA', price: 4600, diceId: 'emerald_cobra', color: '#bef264', animated: true },
    { id: 'cosmic_nebula', name: 'Cosmic Nebula [ANIM]', label: 'COSMIC NEBULA', price: 4900, diceId: 'cosmic_nebula', color: '#e879f9', animated: true },
    { id: 'pharaoh_scarab', name: 'Pharaoh Scarab [ANIM]', label: 'SUN PHARAOH', price: 4800, diceId: 'pharaoh_scarab', color: '#5eead4', animated: true },
    { id: 'sakura_kitsune', name: 'Sakura Kitsune [ANIM]', label: 'SAKURA KITSUNE', price: 5100, diceId: 'sakura_kitsune', color: '#fbcfe8', animated: true },
    { id: 'artist_paint', name: 'Artist Paint [ANIM]', label: 'CHROMA ARTIST', price: 4700, diceId: 'artist_paint', color: '#00f2fe', animated: true },
    { id: 'glacial_wolf', name: 'Glacial Wolf [ANIM]', label: 'GLACIAL ALPHA', price: 5000, diceId: 'glacial_wolf', color: '#7dd3fc', animated: true },
    { id: 'cyber_mecha', name: 'Cyber Mecha [ANIM]', label: 'CYBER OVERLORD', price: 5400, diceId: 'cyber_mecha', color: '#34d399', animated: true },
    { id: 'dragon_plasma', name: 'Dragon Plasma [ANIM]', label: 'DRAGON PLASMA', price: 3800, diceId: 'plasma', color: '#f0abfc', animated: true },
    { id: 'cyber_neon', name: 'Cyber Neon [ANIM]', label: 'CYBER PHANTOM', price: 3800, diceId: 'neon', color: '#22d3ee', animated: true },
    { id: 'celestial_frost', name: 'Celestial Frost [ANIM]', label: 'FROST MONARCH', price: 3800, diceId: 'frost', color: '#e0f2fe', animated: true }
  ]
};

const PLAYERS_META = [
  { id: 0, name: 'Red', primary: '#ef3340', light: '#fca5a5', dark: '#88131b', startIdx: 0 },
  { id: 1, name: 'Green', primary: '#10b981', light: '#6ee7b7', dark: '#064e3b', startIdx: 13 },
  { id: 2, name: 'Yellow', primary: '#f59e0b', light: '#fde68a', dark: '#78350f', startIdx: 26 },
  { id: 3, name: 'Blue', primary: '#3b82f6', light: '#93c5fd', dark: '#1e3a8a', startIdx: 39 }
];

const OUTER_TRACK = [
  [1,6],[2,6],[3,6],[4,6],[5,6],
  [6,5],[6,4],[6,3],[6,2],[6,1],[6,0],
  [7,0],[8,0],
  [8,1],[8,2],[8,3],[8,4],[8,5],
  [9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
  [14,7],[14,8],
  [13,8],[12,8],[11,8],[10,8],[9,8],
  [8,9],[8,10],[8,11],[8,12],[8,13],[8,14],
  [7,14],[6,14],
  [6,13],[6,12],[6,11],[6,10],[6,9],
  [5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
  [0,7],[0,6]
];

const HOME_STRETCHES = [
  [[1,7],[2,7],[3,7],[4,7],[5,7]],
  [[7,1],[7,2],[7,3],[7,4],[7,5]],
  [[13,7],[12,7],[11,7],[10,7],[9,7]],
  [[7,13],[7,12],[7,11],[7,10],[7,9]]
];

const YARD_SLOTS = [
  [[2.1,2.1],[3.9,2.1],[2.1,3.9],[3.9,3.9]],
  [[11.1,2.1],[12.9,2.1],[11.1,3.9],[12.9,3.9]],
  [[11.1,11.1],[12.9,11.1],[11.1,12.9],[12.9,12.9]],
  [[2.1,11.1],[3.9,11.1],[2.1,12.9],[3.9,12.9]]
];

const SAFE_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const STAR_ONLY_INDICES = new Set([8, 21, 34, 47]);

const WHEEL_PRIZES = [500, 1500, 750, 3000, 1000, 10000, 600, 2000];
const WHEEL_COLORS = ['#ef3340', '#1e3a8a', '#10b981', '#7c3aed', '#f59e0b', '#be123c', '#0284c7', '#047857'];

const state = {
  mode: '2P',
  variant: 'CLASSIC',
  stake: 0,
  potTotal: 0,
  setupSlots: [
    { name: 'Hadi', defaultName: 'Hadi', isAI: false, colorId: 0, _lastProfName: '' },
    { name: 'Emir', defaultName: 'Emir', isAI: true, colorId: 2 },
    { name: 'Vizier', defaultName: 'Vizier', isAI: true, colorId: 1 },
    { name: 'Pasha', defaultName: 'Pasha', isAI: true, colorId: 3 }
  ],
  seats: [
    { active: true, isAI: false, name: 'Sultan' },
    { active: false, isAI: true, name: 'Vizier' },
    { active: true, isAI: true, name: 'Emir' },
    { active: false, isAI: true, name: 'Pasha' }
  ],
  inMatch: false,
  spectating: false,
  spectatingCode: null,
  liveRoomActive: false,
  liveRoomCode: null,
  liveMySeat: 0,
  liveIsHost: false,
  liveTurnAuthorityOverride: -1,
  liveTurnStartedAt: 0,
  currentTurn: 0,
  phase: 'ROLL',
  diceValue: 6,
  lastRawRoll: 6,
  lastDiceSeat: 0,
  diceQueue: [],
  rollsRemaining: 1,
  selectedQueueValue: null,
  pendingPawnSelector: null,
  consecutiveSixes: 0,
  boostActive: false,
  powerCards: [
    { shield: true, boost: true, swap: true },
    { shield: true, boost: true, swap: true },
    { shield: true, boost: true, swap: true },
    { shield: true, boost: true, swap: true }
  ],
  tokens: [],
  validMoves: [],
  hoveredTokenIdx: null,
  rankings: [],
  stats: [
    { captures: 0, deaths: 0, sixes: 0 },
    { captures: 0, deaths: 0, sixes: 0 },
    { captures: 0, deaths: 0, sixes: 0 },
    { captures: 0, deaths: 0, sixes: 0 }
  ],
  bestCaptureEvent: null,
  afkAuto: false,
  missedTurns: [0, 0, 0, 0],
  turnTimeLeft: 100,
  turnTimerId: null,
  aiTimeoutId: null,
  tourneyRound: 0,
  animPulse: 0,
  screenShake: 0,
  camZoom: 1.0,
  camTargetZoom: 1.0,
  camFocusX: 7.5,
  camFocusY: 7.5,
  camHoldFrames: 0,
  boardParticles: [],
  shockwaves: [],
  cometTrails: [],
  capturedArcs: [],
  lightningArcs: [],
  fireworks: [],
  floatingCallouts: [],
  flyingCoins: [],
  diceSparks: [],
  dustMotes: Array.from({ length: 20 }, () => ({
    x: Math.random() * 15,
    y: Math.random() * 15,
    vx: (Math.random() - 0.5) * 0.007,
    vy: -0.005 - Math.random() * 0.006,
    r: 0.9 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2
  }))
};

// Shared DOM References
const backdropCanvas = document.getElementById('ambient-backdrop');
const abctx = backdropCanvas.getContext('2d');
const lobbyScreen = document.getElementById('lobby-screen');
const gameScreen = document.getElementById('game-screen');
const boardContainer = document.getElementById('board-container');
const canvas = document.getElementById('ludo-board');
let ctx = canvas.getContext('2d');
const mainBoardCtx = ctx;
const dicePedestals = [0, 1, 2, 3].map(i => document.getElementById(`dice-pedestal-${i}`));
const diceAuraCanvases = [0, 1, 2, 3].map(i => document.getElementById(`dice-aura-canvas-${i}`));
const dactxs = diceAuraCanvases.map(c => c ? c.getContext('2d') : null);
const diceBounceWraps = [0, 1, 2, 3].map(i => document.getElementById(`dice-bounce-wrap-${i}`));
const diceFloorShadows = [0, 1, 2, 3].map(i => document.getElementById(`dice-floor-shadow-${i}`));
const diceCubes = [0, 1, 2, 3].map(i => document.getElementById(`dice-cube-${i}`));
const dicePedestal = dicePedestals[0];
const diceAuraCanvas = diceAuraCanvases[0];
const dactx = dactxs[0];
const diceBounceWrap = diceBounceWraps[0];
const diceFloorShadow = diceFloorShadows[0];
const diceCube = diceCubes[0];
const turnBanner = document.getElementById('turn-banner');
const chatDrawer = document.getElementById('chat-drawer');
const afkBanner = document.getElementById('afk-banner');