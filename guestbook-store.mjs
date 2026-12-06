const LOCAL_KEY = 'penumbra-guestbook-preview-v1';
const NOTICE_VERSION = '2026-12-06';
export const LIMITS = Object.freeze({ name: 20, message: 160 });
// Original notes store a list of 8×8 cell indices. RGB notes store a marker
// followed by 32×32 or 64×64 cells in row order. Zero is transparent, black is 1.
function validatePixels(pixels) {
  if (!Array.isArray(pixels)) throw new Error('pixels');
  if (pixels[0] === -1) {
    if (pixels.length !== 1 + 32 * 32 && pixels.length !== 1 + 64 * 64) throw new Error('pixels');
    for (let i = 1; i < pixels.length; i++) {
      const color = pixels[i];
      if (!Number.isInteger(color) || color < 0 || color > 0x1000000) throw new Error('pixels');
    }
    return pixels.slice();
  }
  if (pixels.length > 64) throw new Error('pixels');
  for (const index of pixels) {
    if (!Number.isInteger(index) || index < 0 || index > 63) throw new Error('pixels');
  }
  return [...new Set(pixels)].sort((a, b) => a - b);
}

export function validateEntry(value) {
  const name = String(value.name || '').trim();
  const message = String(value.message || '').trim();
  if (!name || [...name].length > LIMITS.name) throw new Error('name');
  if (!message || [...message].length > LIMITS.message) throw new Error('message');
  return { name, message, pixels: validatePixels(value.pixels) };
}
export function createStore(config, localPreview) {
  const connected = config.enabled !== false && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.url || '') && Boolean(config.publishableKey);
  const mode = connected ? 'shared' : localPreview ? 'preview' : 'unavailable';
  const base = (config.url || '').replace(/\/$/, '');
  async function request(path, options = {}) {
    const response = await fetch(base + path, {
      ...options, signal: AbortSignal.timeout(15000),
      headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const error = new Error(response.status === 429 || body.message?.includes('guestbook_rate_limit') ? 'rate' : 'network');
      error.status = response.status;
      throw error;
    }
    return response.status === 204 ? null : response.json();
  }
  // Each note has a separate deletion secret. Never send it when listing notes.
  const memory = new Map();
  const tokenKey = id => `penumbra-guestbook-delete-v1:${base}:${id}`;
  function tokenFor(id) {
    if (memory.has(id)) return memory.get(id);
    try {
      const token = localStorage.getItem(tokenKey(id));
      if (/^[a-f0-9]{64}$/.test(token)) return token;
    } catch { /* This browser may block persistent storage. */ }
  }
  function publicEntry(row) {
    const id = String(row.id);
    if (!/^[1-9][0-9]*$/.test(id)) throw new Error('network');
    return {...validateEntry(row), id, created_at:String(row.created_at), own:Boolean(tokenFor(id))};
  }
  function rpc(name, body) {
    return request('/rest/v1/rpc/' + name, {method:'POST',body:JSON.stringify(body)});
  }
  function localEntries() {
    try {
      const rows = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
      if (!Array.isArray(rows)) return [];
      return rows.slice(0, 100).flatMap(row => {
        try { return [{...validateEntry(row), id:String(row.id), created_at:String(row.created_at), own:true}]; } catch { return []; }
      });
    } catch { return []; }
  }
  return {
    mode,
    async list(before) {
      if (mode === 'preview') return { rows:localEntries(), more:false };
      if (mode === 'unavailable') return { rows:[], more:false };
      let cursor = before;
      for (;;) {
        const batch = await request('/rest/v1/guestbook_entries?select=id,name,message,pixels,created_at&order=id.desc&limit=20' + (cursor ? `&id=lt.${encodeURIComponent(cursor)}` : ''));
        if (!Array.isArray(batch)) throw new Error('network');
        const rows = [];
        let lastId;
        for (const row of batch) {
          const id = String(row?.id);
          if (!/^[1-9][0-9]*$/.test(id) || (cursor && BigInt(id) >= BigInt(cursor))) continue;
          lastId = id;
          try { rows.push(publicEntry(row)); } catch { /* Skip just this malformed note. */ }
        }
        const more = batch.length === 20 && lastId !== undefined;
        if (rows.length || !more) return {rows, more};
        // Even a page of invalid notes has database IDs. Only advance to older IDs.
        cursor = lastId;
      }
    },
    async add(value, consent) {
      const entry = validateEntry(value);
      if (mode === 'unavailable') throw new Error('unavailable');
      if (mode === 'preview') {
        const row = {...entry,id:crypto.randomUUID(),created_at:new Date().toISOString(),own:true};
        localStorage.setItem(LOCAL_KEY, JSON.stringify([row,...localEntries()].slice(0,100)));
        return row;
      }
      if (consent?.collect !== true || consent.transfer !== true || consent.age !== true) throw new Error('consent');
      const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2,'0')).join('');
      const rows = await rpc('guestbook_post', {
        p_name:entry.name, p_message:entry.message, p_pixels:entry.pixels, p_token:token,
        p_notice:NOTICE_VERSION, p_collect:consent.collect, p_transfer:consent.transfer, p_age:consent.age
      });
      if (!Array.isArray(rows) || rows.length !== 1) throw new Error('network');
      const row = publicEntry(rows[0]);
      try { localStorage.setItem(tokenKey(row.id), token); }
      catch { memory.set(row.id, token); }
      return {...row, own:true, temporary:memory.has(row.id)};
    },
    async remove(id) {
      if (mode === 'preview') {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(localEntries().filter(row => row.id !== id)));
        return;
      }
      if (mode !== 'shared') throw new Error('unavailable');
      const token = tokenFor(String(id));
      if (!token) throw new Error('unavailable');
      const removed = await rpc('guestbook_remove', {p_id:String(id),p_token:token});
      if (removed !== true) throw new Error('network');
      memory.delete(String(id));
      try { localStorage.removeItem(tokenKey(id)); } catch { /* Already deleted on the server. */ }
    }
  };
}
