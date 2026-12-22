/**
 * Pro-meta champion tactical attributes for Fearless Draft evaluation.
 * Pure numerical & structural taxonomy — zero copyrighted game artwork or Riot assets.
 */

export const ROLES = ['TOP', 'JGL', 'MID', 'BOT', 'SUP'];

export const ROLE_META = {
  TOP: { label: 'Top', short: 'TOP', tone: 'slate-1' },
  JGL: { label: 'Jungle', short: 'JGL', tone: 'slate-2' },
  MID: { label: 'Mid', short: 'MID', tone: 'slate-3' },
  BOT: { label: 'Bot', short: 'BOT', tone: 'slate-4' },
  SUP: { label: 'Support', short: 'SUP', tone: 'slate-5' }
};

/**
 * Each champion defines:
 * - id: canonical GRID-compatible string ID
 * - name: display name
 * - roles: primary first, optional flex roles
 * - damage: 'AD' | 'AP' | 'MIX' | 'UTIL'
 * - archetype: 'Engage' | 'Skirmish' | 'Control' | 'Hypercarry' | 'Pick' | 'Enchanter' | 'Split'
 * - stats: { early, mid, late, engage, peel, objective } in 1..10
 * - synergies: champion IDs with strong combo value
 * - counters: champion IDs this pick pressures in lane or teamfights
 */
export const CHAMPIONS = [
  // TOP (12)
  { id: 'KSante', name: "K'Sante", roles: ['TOP'], damage: 'AD', archetype: 'Engage', stats: { early: 6, mid: 9, late: 8, engage: 8, peel: 9, objective: 7 }, synergies: ['Azir', 'Orianna', 'Varus', 'Sejuani'], counters: ['Aatrox', 'Renekton', 'Gnar'] },
  { id: 'Rumble', name: 'Rumble', roles: ['TOP', 'MID'], damage: 'AP', archetype: 'Control', stats: { early: 9, mid: 10, late: 7, engage: 8, peel: 4, objective: 10 }, synergies: ['JarvanIV', 'Sejuani', 'Maokai', 'Rell', 'Vi'], counters: ['KSante', 'Ornn', 'Sion'] },
  { id: 'Gnar', name: 'Gnar', roles: ['TOP'], damage: 'AD', archetype: 'Engage', stats: { early: 7, mid: 8, late: 8, engage: 9, peel: 6, objective: 8 }, synergies: ['Orianna', 'Azir', 'Maokai', 'Xayah'], counters: ['Ornn', 'Sion', 'Renekton'] },
  { id: 'Renekton', name: 'Renekton', roles: ['TOP'], damage: 'AD', archetype: 'Skirmish', stats: { early: 9, mid: 8, late: 5, engage: 7, peel: 5, objective: 8 }, synergies: ['Nidalee', 'Taliyah', 'Sejuani', 'Vi', 'Ahri'], counters: ['Ambessa', 'Jax', 'Camille'] },
  { id: 'Ambessa', name: 'Ambessa', roles: ['TOP'], damage: 'AD', archetype: 'Skirmish', stats: { early: 7, mid: 9, late: 9, engage: 8, peel: 4, objective: 7 }, synergies: ['Orianna', 'Sejuani', 'Rell', 'Galio'], counters: ['Gnar', 'Jayce', 'Aatrox'] },
  { id: 'Jax', name: 'Jax', roles: ['TOP'], damage: 'MIX', archetype: 'Split', stats: { early: 6, mid: 8, late: 10, engage: 7, peel: 5, objective: 7 }, synergies: ['Orianna', 'Sejuani', 'Taliyah', 'Rakan'], counters: ['Camille', 'Gnar', 'Aatrox'] },
  { id: 'Ornn', name: 'Ornn', roles: ['TOP'], damage: 'MIX', archetype: 'Engage', stats: { early: 5, mid: 8, late: 10, engage: 10, peel: 8, objective: 8 }, synergies: ['Jinx', 'Aphelios', 'Azir', 'Viktor'], counters: ['Jayce', 'Renekton'] },
  { id: 'Jayce', name: 'Jayce', roles: ['TOP', 'MID'], damage: 'AD', archetype: 'Control', stats: { early: 9, mid: 9, late: 6, engage: 3, peel: 4, objective: 8 }, synergies: ['Maokai', 'Sejuani', 'Varus', 'Nidalee'], counters: ['KSante', 'Gnar', 'Aatrox'] },
  { id: 'Aatrox', name: 'Aatrox', roles: ['TOP'], damage: 'AD', archetype: 'Skirmish', stats: { early: 7, mid: 9, late: 7, engage: 7, peel: 5, objective: 8 }, synergies: ['Maokai', 'Rell', 'Orianna', 'Sejuani'], counters: ['Sion', 'Ornn'] },
  { id: 'Sion', name: 'Sion', roles: ['TOP'], damage: 'AD', archetype: 'Engage', stats: { early: 5, mid: 8, late: 9, engage: 8, peel: 8, objective: 7 }, synergies: ['Jinx', 'Zeri', 'Viktor', 'Ashe'], counters: ['Jayce'] },
  { id: 'Camille', name: 'Camille', roles: ['TOP'], damage: 'AD', archetype: 'Pick', stats: { early: 6, mid: 8, late: 9, engage: 9, peel: 4, objective: 6 }, synergies: ['Galio', 'Sejuani', 'Taliyah', 'Orianna'], counters: ['Jayce', 'Gnar', 'Rumble'] },
  { id: 'Gragas', name: 'Gragas', roles: ['TOP', 'JGL'], damage: 'AP', archetype: 'Control', stats: { early: 6, mid: 8, late: 8, engage: 7, peel: 9, objective: 7 }, synergies: ['Jinx', 'Varus', 'Tristana', 'Azir'], counters: ['Jax', 'Ambessa', 'Renekton'] },

  // JUNGLE (11)
  { id: 'Sejuani', name: 'Sejuani', roles: ['JGL'], damage: 'AP', archetype: 'Engage', stats: { early: 7, mid: 9, late: 8, engage: 9, peel: 8, objective: 8 }, synergies: ['Renekton', 'Jax', 'Yone', 'KSante', 'Ambessa', 'Sylas'], counters: ['Nidalee', 'Viego'] },
  { id: 'Vi', name: 'Vi', roles: ['JGL'], damage: 'AD', archetype: 'Pick', stats: { early: 7, mid: 9, late: 7, engage: 10, peel: 5, objective: 8 }, synergies: ['Ahri', 'Orianna', 'Taliyah', 'Kaisa', 'Rumble'], counters: ['Zeri', 'Jinx', 'Kalista'] },
  { id: 'Maokai', name: 'Maokai', roles: ['JGL', 'SUP'], damage: 'AP', archetype: 'Control', stats: { early: 6, mid: 9, late: 8, engage: 9, peel: 8, objective: 10 }, synergies: ['Rumble', 'Jayce', 'Varus', 'Corki', 'Jinx'], counters: ['Viego', 'LeeSin'] },
  { id: 'XinZhao', name: 'Xin Zhao', roles: ['JGL'], damage: 'AD', archetype: 'Skirmish', stats: { early: 9, mid: 8, late: 6, engage: 8, peel: 6, objective: 9 }, synergies: ['Orianna', 'Ahri', 'Azir', 'Rumble'], counters: ['Maokai', 'Zyra', 'Nidalee'] },
  { id: 'Skarner', name: 'Skarner', roles: ['JGL'], damage: 'AD', archetype: 'Engage', stats: { early: 7, mid: 9, late: 9, engage: 9, peel: 8, objective: 9 }, synergies: ['Azir', 'Orianna', 'Varus', 'Rumble'], counters: ['XinZhao', 'LeeSin'] },
  { id: 'Viego', name: 'Viego', roles: ['JGL'], damage: 'AD', archetype: 'Skirmish', stats: { early: 7, mid: 9, late: 9, engage: 6, peel: 4, objective: 9 }, synergies: ['Galio', 'Nautilus', 'Rell', 'Ahri', 'Syndra'], counters: ['Skarner', 'Sejuani'] },
  { id: 'Nocturne', name: 'Nocturne', roles: ['JGL'], damage: 'AD', archetype: 'Pick', stats: { early: 7, mid: 9, late: 6, engage: 9, peel: 3, objective: 8 }, synergies: ['Orianna', 'Neeko', 'Ahri', 'Kaisa', 'Galio'], counters: ['Jinx', 'Aphelios', 'Varus'] },
  { id: 'Zyra', name: 'Zyra', roles: ['JGL'], damage: 'AP', archetype: 'Control', stats: { early: 9, mid: 8, late: 7, engage: 5, peel: 7, objective: 10 }, synergies: ['Varus', 'Ashe', 'Jhin', 'KSante', 'Ornn'], counters: ['Sejuani', 'Skarner', 'Maokai'] },
  { id: 'Nidalee', name: 'Nidalee', roles: ['JGL'], damage: 'AP', archetype: 'Skirmish', stats: { early: 10, mid: 8, late: 5, engage: 3, peel: 4, objective: 8 }, synergies: ['Renekton', 'Jayce', 'Varus', 'Ashe'], counters: ['Maokai', 'Skarner'] },
  { id: 'LeeSin', name: 'Lee Sin', roles: ['JGL'], damage: 'AD', archetype: 'Skirmish', stats: { early: 9, mid: 8, late: 6, engage: 8, peel: 6, objective: 8 }, synergies: ['Ahri', 'Orianna', 'Syndra', 'Renekton'], counters: ['Zyra', 'Nidalee'] },
  { id: 'JarvanIV', name: 'Jarvan IV', roles: ['JGL'], damage: 'AD', archetype: 'Engage', stats: { early: 8, mid: 9, late: 7, engage: 9, peel: 5, objective: 8 }, synergies: ['Rumble', 'Orianna', 'Galio', 'MissFortune', 'Kaisa'], counters: ['Zyra', 'Jhin'] },

  // MID (12)
  { id: 'Azir', name: 'Azir', roles: ['MID'], damage: 'AP', archetype: 'Control', stats: { early: 6, mid: 8, late: 10, engage: 8, peel: 7, objective: 9 }, synergies: ['KSante', 'Sejuani', 'Skarner', 'Rell'], counters: ['Orianna', 'Taliyah', 'Viktor'] },
  { id: 'Orianna', name: 'Orianna', roles: ['MID'], damage: 'AP', archetype: 'Control', stats: { early: 7, mid: 9, late: 9, engage: 8, peel: 7, objective: 9 }, synergies: ['Nocturne', 'Vi', 'JarvanIV', 'XinZhao', 'Ambessa', 'Rakan'], counters: ['Ahri', 'Sylas'] },
  { id: 'Ahri', name: 'Ahri', roles: ['MID'], damage: 'AP', archetype: 'Pick', stats: { early: 7, mid: 9, late: 7, engage: 8, peel: 5, objective: 7 }, synergies: ['Vi', 'Viego', 'XinZhao', 'Nocturne', 'Renekton'], counters: ['Syndra', 'Viktor'] },
  { id: 'Taliyah', name: 'Taliyah', roles: ['MID'], damage: 'AP', archetype: 'Control', stats: { early: 7, mid: 9, late: 8, engage: 7, peel: 8, objective: 9 }, synergies: ['Renekton', 'Vi', 'Camille', 'Skarner'], counters: ['Sylas', 'Ahri', 'Yone'] },
  { id: 'Yone', name: 'Yone', roles: ['MID', 'TOP'], damage: 'MIX', archetype: 'Skirmish', stats: { early: 6, mid: 9, late: 10, engage: 8, peel: 4, objective: 7 }, synergies: ['Sejuani', 'Maokai', 'Zyra', 'Nidalee', 'Rell'], counters: ['Orianna', 'Viktor', 'Corki'] },
  { id: 'Corki', name: 'Corki', roles: ['MID', 'BOT'], damage: 'AD', archetype: 'Control', stats: { early: 8, mid: 9, late: 8, engage: 4, peel: 4, objective: 8 }, synergies: ['Maokai', 'Sejuani', 'Rumble', 'Zyra'], counters: ['Azir', 'Ahri'] },
  { id: 'Sylas', name: 'Sylas', roles: ['MID'], damage: 'AP', archetype: 'Skirmish', stats: { early: 6, mid: 9, late: 8, engage: 8, peel: 4, objective: 7 }, synergies: ['Sejuani', 'Vi', 'Rell', 'Nautilus'], counters: ['Maokai', 'Alistar', 'Gnar', 'Orianna'] },
  { id: 'Aurora', name: 'Aurora', roles: ['MID', 'TOP'], damage: 'AP', archetype: 'Skirmish', stats: { early: 8, mid: 9, late: 8, engage: 8, peel: 5, objective: 8 }, synergies: ['JarvanIV', 'Rumble', 'Skarner', 'Rell'], counters: ['Azir', 'Viktor'] },
  { id: 'Viktor', name: 'Viktor', roles: ['MID'], damage: 'AP', archetype: 'Control', stats: { early: 6, mid: 8, late: 10, engage: 5, peel: 6, objective: 9 }, synergies: ['Ornn', 'Sion', 'Skarner', 'Braum'], counters: ['Taliyah', 'Sylas'] },
  { id: 'Galio', name: 'Galio', roles: ['MID', 'SUP'], damage: 'AP', archetype: 'Engage', stats: { early: 7, mid: 9, late: 8, engage: 9, peel: 9, objective: 7 }, synergies: ['Camille', 'Ambessa', 'Viego', 'JarvanIV', 'Nocturne'], counters: ['Aurora', 'Sylas', 'Ahri'] },
  { id: 'Syndra', name: 'Syndra', roles: ['MID'], damage: 'AP', archetype: 'Pick', stats: { early: 8, mid: 9, late: 8, engage: 6, peel: 7, objective: 7 }, synergies: ['LeeSin', 'XinZhao', 'Varus', 'Nautilus'], counters: ['Azir', 'Orianna'] },
  { id: 'Tristana', name: 'Tristana', roles: ['MID', 'BOT'], damage: 'AD', archetype: 'Hypercarry', stats: { early: 8, mid: 9, late: 9, engage: 5, peel: 5, objective: 9 }, synergies: ['Sejuani', 'Maokai', 'Rumble', 'Gragas'], counters: ['Corki', 'Azir'] },

  // BOT (11)
  { id: 'Varus', name: 'Varus', roles: ['BOT'], damage: 'AD', archetype: 'Control', stats: { early: 9, mid: 8, late: 7, engage: 7, peel: 5, objective: 8 }, synergies: ['Renata', 'Jayce', 'Zyra', 'Braum'], counters: ['Kaisa', 'Zeri', 'Ezreal'] },
  { id: 'Kalista', name: 'Kalista', roles: ['BOT'], damage: 'AD', archetype: 'Skirmish', stats: { early: 10, mid: 8, late: 5, engage: 8, peel: 6, objective: 10 }, synergies: ['Renata', 'Neeko', 'Nautilus', 'Alistar', 'Rell'], counters: ['Ezreal', 'Jinx', 'Kaisa'] },
  { id: 'Kaisa', name: "Kai'Sa", roles: ['BOT'], damage: 'MIX', archetype: 'Hypercarry', stats: { early: 6, mid: 8, late: 10, engage: 6, peel: 4, objective: 8 }, synergies: ['Nautilus', 'Rell', 'Rakan', 'Vi', 'Nocturne'], counters: ['Ezreal', 'Jhin'] },
  { id: 'Ezreal', name: 'Ezreal', roles: ['BOT'], damage: 'AD', archetype: 'Control', stats: { early: 8, mid: 9, late: 7, engage: 3, peel: 6, objective: 7 }, synergies: ['Braum', 'Leona', 'Rumble', 'Renata'], counters: ['Jhin', 'Ashe'] },
  { id: 'Ashe', name: 'Ashe', roles: ['BOT'], damage: 'AD', archetype: 'Pick', stats: { early: 9, mid: 8, late: 8, engage: 9, peel: 6, objective: 8 }, synergies: ['Braum', 'Lulu', 'Zyra', 'Rumble', 'Taliyah'], counters: ['Kalista', 'Kaisa'] },
  { id: 'Jinx', name: 'Jinx', roles: ['BOT'], damage: 'AD', archetype: 'Hypercarry', stats: { early: 5, mid: 7, late: 10, engage: 3, peel: 4, objective: 9 }, synergies: ['Lulu', 'Ornn', 'Braum', 'Renata'], counters: ['Ezreal', 'Varus'] },
  { id: 'Xayah', name: 'Xayah', roles: ['BOT'], damage: 'AD', archetype: 'Hypercarry', stats: { early: 6, mid: 8, late: 9, engage: 4, peel: 8, objective: 8 }, synergies: ['Rakan', 'Nautilus', 'Gnar', 'Maokai'], counters: ['Vi', 'Nocturne', 'Kaisa', 'Rell'] },
  { id: 'Zeri', name: 'Zeri', roles: ['BOT'], damage: 'AD', archetype: 'Hypercarry', stats: { early: 5, mid: 8, late: 10, engage: 5, peel: 5, objective: 8 }, synergies: ['Lulu', 'Rakan', 'Ornn', 'Sion'], counters: ['Jhin', 'Varus'] },
  { id: 'Jhin', name: 'Jhin', roles: ['BOT'], damage: 'AD', archetype: 'Pick', stats: { early: 8, mid: 8, late: 7, engage: 7, peel: 4, objective: 7 }, synergies: ['Nautilus', 'Leona', 'Zyra', 'Neeko'], counters: ['Ashe', 'Kalista'] },
  { id: 'MissFortune', name: 'Miss Fortune', roles: ['BOT'], damage: 'AD', archetype: 'Control', stats: { early: 8, mid: 9, late: 8, engage: 6, peel: 3, objective: 9 }, synergies: ['Rell', 'Leona', 'JarvanIV', 'Rumble'], counters: ['Ezreal', 'Jhin'] },
  { id: 'Aphelios', name: 'Aphelios', roles: ['BOT'], damage: 'AD', archetype: 'Hypercarry', stats: { early: 6, mid: 8, late: 10, engage: 5, peel: 5, objective: 9 }, synergies: ['Lulu', 'Braum', 'Ornn', 'Renata'], counters: ['Kaisa', 'Xayah'] },

  // SUPPORT (10)
  { id: 'Rell', name: 'Rell', roles: ['SUP'], damage: 'UTIL', archetype: 'Engage', stats: { early: 7, mid: 9, late: 9, engage: 10, peel: 7, objective: 8 }, synergies: ['Rumble', 'MissFortune', 'Kaisa', 'Azir', 'Orianna', 'Kalista'], counters: ['Lulu', 'Renata'] },
  { id: 'Nautilus', name: 'Nautilus', roles: ['SUP'], damage: 'UTIL', archetype: 'Pick', stats: { early: 8, mid: 9, late: 7, engage: 10, peel: 7, objective: 7 }, synergies: ['Kaisa', 'Kalista', 'Jhin', 'Viego', 'Syndra'], counters: ['Lulu', 'Renata'] },
  { id: 'Rakan', name: 'Rakan', roles: ['SUP'], damage: 'UTIL', archetype: 'Engage', stats: { early: 6, mid: 9, late: 9, engage: 10, peel: 8, objective: 7 }, synergies: ['Xayah', 'Kaisa', 'Orianna', 'Zeri', 'Jax'], counters: ['Varus', 'Jinx'] },
  { id: 'Alistar', name: 'Alistar', roles: ['SUP'], damage: 'UTIL', archetype: 'Engage', stats: { early: 6, mid: 9, late: 9, engage: 9, peel: 9, objective: 7 }, synergies: ['Kalista', 'Kaisa', 'Orianna', 'Azir'], counters: ['Nautilus', 'Leona', 'Rell'] },
  { id: 'Braum', name: 'Braum', roles: ['SUP'], damage: 'UTIL', archetype: 'Enchanter', stats: { early: 6, mid: 8, late: 8, engage: 6, peel: 10, objective: 7 }, synergies: ['Ashe', 'Ezreal', 'Jinx', 'Aphelios', 'Viktor'], counters: ['Rell', 'Nautilus', 'Ornn', 'MissFortune'] },
  { id: 'Renata', name: 'Renata Glasc', roles: ['SUP'], damage: 'UTIL', archetype: 'Enchanter', stats: { early: 7, mid: 9, late: 9, engage: 6, peel: 10, objective: 8 }, synergies: ['Kalista', 'Varus', 'Jinx', 'Ashe'], counters: ['Vi', 'Alistar', 'Rell', 'XinZhao'] },
  { id: 'Leona', name: 'Leona', roles: ['SUP'], damage: 'UTIL', archetype: 'Engage', stats: { early: 8, mid: 9, late: 8, engage: 10, peel: 7, objective: 7 }, synergies: ['MissFortune', 'Jhin', 'Ezreal', 'Kaisa'], counters: ['Lulu', 'Ashe'] },
  { id: 'Lulu', name: 'Lulu', roles: ['SUP'], damage: 'UTIL', archetype: 'Enchanter', stats: { early: 8, mid: 8, late: 10, engage: 3, peel: 10, objective: 6 }, synergies: ['Zeri', 'Jinx', 'Aphelios', 'Ashe'], counters: ['Vi', 'Nocturne', 'Ambessa'] },
  { id: 'Poppy', name: 'Poppy', roles: ['SUP', 'JGL'], damage: 'AD', archetype: 'Pick', stats: { early: 8, mid: 9, late: 8, engage: 7, peel: 10, objective: 9 }, synergies: ['Varus', 'Ashe', 'Orianna', 'Azir'], counters: ['Rell', 'Rakan', 'Vi', 'Kalista', 'Ambessa', 'LeeSin'] },
  { id: 'Neeko', name: 'Neeko', roles: ['SUP', 'MID'], damage: 'AP', archetype: 'Engage', stats: { early: 9, mid: 9, late: 7, engage: 9, peel: 6, objective: 8 }, synergies: ['Kalista', 'Nocturne', 'Varus', 'Jhin'], counters: ['Braum', 'Alistar'] }
];

export const CHAMPION_MAP = new Map(CHAMPIONS.map((c) => [c.id, c]));

export function getChampion(id) {
  if (!id) return null;
  if (CHAMPION_MAP.has(id)) return CHAMPION_MAP.get(id);
  const norm = String(id).toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const c of CHAMPIONS) {
    if (c.id.toLowerCase() === norm || c.name.toLowerCase().replace(/[^a-z0-9]/g, '') === norm) {
      return c;
    }
  }
  return {
    id: String(id),
    name: String(id),
    roles: ['MID'],
    damage: 'MIX',
    archetype: 'Control',
    stats: { early: 7, mid: 7, late: 7, engage: 6, peel: 6, objective: 7 },
    synergies: [],
    counters: []
  };
}
