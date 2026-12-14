// profiles.js — Local named profiles so progress can start fresh without wiping another user

const REGISTRY_KEY = 'prawko_profiles';
const LEGACY_KEYS = [
  'prawko_stats',
  'prawko_learn',
  'prawko_learn_queue_mode',
  'prawko_recent_categories',
];
export const PROFILE_LIMIT = 8;
const DEFAULT_PROFILE_ID = 'p1';
export const DEFAULT_PROFILE_NAME = 'Ja';
const NAME_MAX = 20;
const ME_ALIASES = ['ja', 'me'];
const NEW_ALIASES = ['nowy', 'new'];

function parseCopyIndex(name) {
  const raw = String(name || '').trim();
  const copy = raw.match(/^(.*) \((\d+)\)$/);
  if (copy) return { base: copy[1], index: Number(copy[2]) };
  return { base: raw, index: 1 };
}

function normalizeBase(base) {
  const lower = String(base || '').toLowerCase();
  if (ME_ALIASES.includes(lower)) return '__me__';
  if (NEW_ALIASES.includes(lower)) return '__new__';
  return lower;
}

export function formatProfileName(stored, translate) {
  const parsed = parseCopyIndex(stored);
  const lower = parsed.base.toLowerCase();
  let label = null;
  if (ME_ALIASES.includes(lower)) label = translate('profileDefaultMe');
  else if (NEW_ALIASES.includes(lower)) label = translate('profileDefaultNew');
  if (label) return parsed.index > 1 ? `${label} (${parsed.index})` : label;
  return stored;
}

function uniqueProfileName(desired, existingNames) {
  const requested = String(desired || '').trim().slice(0, NAME_MAX) || 'Profil';
  const { base } = parseCopyIndex(requested);
  const key = normalizeBase(base);
  const used = new Set();
  existingNames.forEach((n) => {
    const parsed = parseCopyIndex(n);
    if (normalizeBase(parsed.base) === key) used.add(parsed.index);
  });
  if (!used.has(1)) return requested;
  let n = 2;
  while (used.has(n)) n += 1;
  const suffix = ` (${n})`;
  const trimmed = base.slice(0, Math.max(1, NAME_MAX - suffix.length));
  return `${trimmed}${suffix}`;
}

let migrated = false;

function readJson(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function defaultRegistry() {
  return {
    activeId: DEFAULT_PROFILE_ID,
    profiles: [{ id: DEFAULT_PROFILE_ID, name: DEFAULT_PROFILE_NAME, createdAt: Date.now() }],
  };
}

function wipeProfileKeys(profileId) {
  const prefix = `prawko_p_${profileId}_`;
  const doomed = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) doomed.push(key);
  }
  doomed.forEach((key) => {
    try { localStorage.removeItem(key); } catch {}
  });
}

function normalizeRegistry(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.profiles) || !raw.profiles.length) {
    return defaultRegistry();
  }
  const profiles = raw.profiles
    .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
    .map((p) => ({
      id: p.id,
      name: p.name.slice(0, 20),
      createdAt: Number.isFinite(p.createdAt) ? p.createdAt : Date.now(),
    }));
  if (!profiles.length) return defaultRegistry();
  const activeId = profiles.some((p) => p.id === raw.activeId) ? raw.activeId : profiles[0].id;
  return { activeId, profiles };
}

function profileStorageKeyFor(profileId, legacyKey) {
  const short = String(legacyKey).replace(/^prawko_/, '');
  return `prawko_p_${profileId}_${short}`;
}

const APPEARANCE_KEYS = ['prawko_theme', 'prawko_lang', 'prawko_exam_skin'];

function appearanceSnapshot(profileId) {
  const data = {};
  APPEARANCE_KEYS.forEach((key) => {
    const raw = localStorage.getItem(profileStorageKeyFor(profileId, key));
    if (typeof raw !== 'string') return;
    data[key.replace(/^prawko_/, '')] = raw;
  });
  return data;
}

function fillMissingAppearance(profileId, data) {
  Object.entries(data || {}).forEach(([short, value]) => {
    if (!APPEARANCE_KEYS.includes(`prawko_${short}`)) return;
    const storageKey = profileStorageKeyFor(profileId, `prawko_${short}`);
    if (localStorage.getItem(storageKey) != null) return;
    try { localStorage.setItem(storageKey, value); } catch {}
  });
}

function migrateAppearance(registry) {
  const globals = {};
  APPEARANCE_KEYS.forEach((key) => {
    const raw = localStorage.getItem(key);
    if (typeof raw === 'string') globals[key] = raw;
  });
  registry.profiles.forEach((profile) => {
    APPEARANCE_KEYS.forEach((key) => {
      if (globals[key] == null) return;
      const nextKey = profileStorageKeyFor(profile.id, key);
      if (localStorage.getItem(nextKey) == null) {
        try { localStorage.setItem(nextKey, globals[key]); } catch {}
      }
    });
  });
  APPEARANCE_KEYS.forEach((key) => {
    try { localStorage.removeItem(key); } catch {}
  });
}

function migrateLegacyKeys(profileId) {
  LEGACY_KEYS.forEach((key) => {
    const raw = localStorage.getItem(key);
    if (raw == null) return;
    const nextKey = profileStorageKeyFor(profileId, key);
    if (localStorage.getItem(nextKey) == null) {
      try { localStorage.setItem(nextKey, raw); } catch {}
    }
    try { localStorage.removeItem(key); } catch {}
  });
}

function ensureMigrated() {
  if (migrated) return;
  migrated = true;
  const hadRegistry = localStorage.getItem(REGISTRY_KEY) != null;
  const registry = normalizeRegistry(readJson(REGISTRY_KEY, null));
  migrateAppearance(registry);
  if (!hadRegistry) migrateLegacyKeys(registry.activeId);
  writeJson(REGISTRY_KEY, registry);
}

function loadRegistry() {
  ensureMigrated();
  return normalizeRegistry(readJson(REGISTRY_KEY, null));
}

let profileEpoch = 0;

export function getProfileEpoch() {
  return profileEpoch;
}

function bumpProfileEpoch() {
  profileEpoch += 1;
}

function saveRegistry(registry) {
  writeJson(REGISTRY_KEY, registry);
}

export function getActiveProfileId() {
  return loadRegistry().activeId;
}

export function listProfiles() {
  return loadRegistry().profiles;
}

function profileStorageKey(legacyKey) {
  return profileStorageKeyFor(getActiveProfileId(), legacyKey);
}

export function profileGet(legacyKey) {
  try {
    return localStorage.getItem(profileStorageKey(legacyKey));
  } catch {
    return null;
  }
}

export function profileSet(legacyKey, value) {
  try {
    localStorage.setItem(profileStorageKey(legacyKey), value);
    return true;
  } catch {
    return false;
  }
}

export function profileRemove(legacyKey) {
  try {
    localStorage.removeItem(profileStorageKey(legacyKey));
  } catch {}
}

const PRACTICE_EXAM_KEY = 'prawko_practice_exam';
const LEARN_FORGET_KEY = 'prawko_learn_forget';
const EXAM_NEXT_LOCK_KEY = 'prawko_exam_next_lock';

export function getPracticeExamEnabled() {
  return profileGet(PRACTICE_EXAM_KEY) === '1';
}

export function setPracticeExamEnabled(enabled) {
  return profileSet(PRACTICE_EXAM_KEY, enabled ? '1' : '0');
}

export function getLearnForgetEnabled() {
  return profileGet(LEARN_FORGET_KEY) === '1';
}

export function setLearnForgetEnabled(enabled) {
  return profileSet(LEARN_FORGET_KEY, enabled ? '1' : '0');
}

/** When on: Next stays disabled until an answer or the question timer ends. Default off. */
export function getExamNextLockEnabled() {
  return profileGet(EXAM_NEXT_LOCK_KEY) === '1';
}

export function setExamNextLockEnabled(enabled) {
  return profileSet(EXAM_NEXT_LOCK_KEY, enabled ? '1' : '0');
}

export function setActiveProfile(id) {
  const registry = loadRegistry();
  if (!registry.profiles.some((p) => p.id === id)) return false;
  registry.activeId = id;
  saveRegistry(registry);
  bumpProfileEpoch();
  return true;
}

export function createProfile(name) {
  const registry = loadRegistry();
  if (registry.profiles.length >= PROFILE_LIMIT) return null;
  const fromId = registry.activeId;
  const id = `p${Date.now().toString(36)}`;
  const requested = String(name || '').trim().slice(0, NAME_MAX);
  const clean = uniqueProfileName(
    requested,
    registry.profiles.map((p) => p.name),
  );
  registry.profiles.push({ id, name: clean, createdAt: Date.now() });
  fillMissingAppearance(id, appearanceSnapshot(fromId));
  registry.activeId = id;
  saveRegistry(registry);
  bumpProfileEpoch();
  return id;
}

export function renameProfile(id, name) {
  const requested = String(name || '').trim().slice(0, NAME_MAX);
  if (!requested) return false;
  const registry = loadRegistry();
  const profile = registry.profiles.find((p) => p.id === id);
  if (!profile) return false;
  const others = registry.profiles.filter((p) => p.id !== id).map((p) => p.name);
  profile.name = uniqueProfileName(requested, others);
  saveRegistry(registry);
  return true;
}

const SNAPSHOT_KEY_RE = /^[a-z0-9_]{1,40}$/;
const SNAPSHOT_VALUE_MAX = 4_000_000;

/** Active profile as a JSON file the other origin can import. */
export function snapshotActiveProfile() {
  const id = getActiveProfileId();
  const profile = loadRegistry().profiles.find((p) => p.id === id);
  const prefix = `prawko_p_${id}_`;
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith(prefix)) continue;
    const short = key.slice(prefix.length);
    if (!SNAPSHOT_KEY_RE.test(short)) continue;
    const value = localStorage.getItem(key);
    if (typeof value === 'string') data[short] = value;
  }
  return {
    v: 2,
    profile: {
      name: profile?.name || DEFAULT_PROFILE_NAME,
      createdAt: profile?.createdAt || Date.now(),
    },
    data,
  };
}

function snapshotData(raw) {
  if (!raw || raw.v !== 2 || !raw.profile || typeof raw.profile !== 'object') return null;
  if (!raw.data || typeof raw.data !== 'object' || Array.isArray(raw.data)) return null;
  const name = String(raw.profile.name || '').trim().slice(0, NAME_MAX);
  if (!name) return null;
  const data = {};
  let total = 0;
  for (const [key, value] of Object.entries(raw.data)) {
    if (!SNAPSHOT_KEY_RE.test(key) || typeof value !== 'string') continue;
    if (value.length > SNAPSHOT_VALUE_MAX) return null;
    total += value.length;
    if (total > SNAPSHOT_VALUE_MAX) return null;
    data[key] = value;
  }
  const createdAt = Number(raw.profile.createdAt);
  return {
    name,
    createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
    data,
  };
}

function writeProfileData(profileId, data) {
  const prefix = `prawko_p_${profileId}_`;
  const written = [];
  try {
    for (const [key, value] of Object.entries(data)) {
      localStorage.setItem(prefix + key, value);
      written.push(prefix + key);
    }
    return true;
  } catch {
    written.forEach((key) => {
      try { localStorage.removeItem(key); } catch {}
    });
    return false;
  }
}

/** Load a snapshot. Same stored name asks the caller first: overwrite, or add another profile. */
export function importProfileSnapshot(raw, options = {}) {
  const snapshot = snapshotData(raw);
  if (!snapshot) return { ok: false, reason: 'bad' };
  const registry = loadRegistry();
  const sameName = registry.profiles.find((p) => p.name === snapshot.name);
  if (sameName && options.overwrite == null) {
    return { ok: false, reason: 'exists', name: sameName.name };
  }
  let target = sameName && options.overwrite === true ? sameName : null;
  let added = false;
  if (!target) {
    if (registry.profiles.length >= PROFILE_LIMIT) return { ok: false, reason: 'limit' };
    const id = `p${Date.now().toString(36)}`;
    target = {
      id,
      name: uniqueProfileName(snapshot.name, registry.profiles.map((p) => p.name)),
      createdAt: snapshot.createdAt,
    };
    registry.profiles.push(target);
    added = true;
  }
  const inherited = appearanceSnapshot(target === sameName ? sameName.id : registry.activeId);
  if (target === sameName) wipeProfileKeys(target.id);
  if (!writeProfileData(target.id, snapshot.data)) {
    if (added) registry.profiles = registry.profiles.filter((p) => p.id !== target.id);
    return { ok: false, reason: 'bad' };
  }
  fillMissingAppearance(target.id, inherited);
  registry.activeId = target.id;
  saveRegistry(registry);
  bumpProfileEpoch();
  return { ok: true, id: target.id };
}

export function deleteProfile(id) {
  const registry = loadRegistry();
  if (!registry.profiles.some((p) => p.id === id)) return false;

  const look = registry.profiles.length <= 1 ? appearanceSnapshot(id) : null;
  wipeProfileKeys(id);

  if (registry.profiles.length <= 1) {
    if (id !== DEFAULT_PROFILE_ID) wipeProfileKeys(DEFAULT_PROFILE_ID);
    saveRegistry(defaultRegistry());
    fillMissingAppearance(DEFAULT_PROFILE_ID, look);
    bumpProfileEpoch();
    return true;
  }

  registry.profiles = registry.profiles.filter((p) => p.id !== id);
  if (registry.activeId === id) {
    registry.activeId = registry.profiles[0].id;
  }
  saveRegistry(registry);
  bumpProfileEpoch();
  return true;
}
