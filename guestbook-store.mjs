const LOCAL_KEY = 'penumbra-guestbook-preview-v1';
const SESSION_KEY = 'penumbra-guestbook-session-v1';
export const LIMITS = Object.freeze({ name: 20, message: 160 });
export function validateEntry(value) {
  const name = String(value.name || '').trim();
  const message = String(value.message || '').trim();
  const pixels = value.pixels;
  if (!name || [...name].length > LIMITS.name) throw new Error('name');
  if (!message || [...message].length > LIMITS.message) throw new Error('message');
  if (!Array.isArray(pixels) || pixels.length > 64 || pixels.some(n => !Number.isInteger(n) || n < 0 || n > 63)) throw new Error('pixels');
  return { name, message, pixels: [...new Set(pixels)].sort((a,b) => a-b) };
}
export function createStore(config, localPreview) {
  const connected = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.url || '') && Boolean(config.publishableKey);
  const mode = connected ? 'shared' : localPreview ? 'preview' : 'unavailable';
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY)); } catch {}
  const base = (config.url || '').replace(/\/$/, '');
  async function request(path, options = {}, token) {
    const response = await fetch(base + path, {
      ...options, signal: AbortSignal.timeout(15000),
      headers: { apikey: config.publishableKey, 'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const error = new Error(response.status === 429 || body.message?.includes('guestbook_rate_limit') ? 'rate' : 'network');
      error.status = response.status;
      throw error;
    }
    return response.status === 204 ? null : response.json();
  }
  async function identity(captchaToken) {
    if (session?.access_token && session.expires_at * 1000 > Date.now() + 60000) return session;
    if (session?.refresh_token) {
      try { session = await request('/auth/v1/token?grant_type=refresh_token', {method:'POST', body:JSON.stringify({refresh_token:session.refresh_token})}); }
      catch (error) { if ([400,401].includes(error.status)) { session=null; try { localStorage.removeItem(SESSION_KEY); } catch {} } throw error; }
    } else {
      session = await request('/auth/v1/signup', {method:'POST', body:JSON.stringify({ gotrue_meta_security: {captcha_token:captchaToken} })});
    }
    if (!session.access_token || !session.user?.id) throw new Error('network');
    session.expires_at ||= Math.floor(Date.now()/1000) + session.expires_in;
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch {}
    return session;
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
      const rows = await request('/rest/v1/guestbook_entries?select=id,name,message,pixels,created_at&order=id.desc&limit=20' + (before ? `&id=lt.${encodeURIComponent(before)}` : ''));
      let owned = [];
      if (session?.user?.id) {
        try { const auth = await identity();
          owned = await request('/rest/v1/rpc/guestbook_owned_ids', {method:'POST',body:'{}'}, auth.access_token);
        } catch { /* Public reading remains available when an old anonymous session expires. */ }
      }
      return {rows:rows.map(row => ({...validateEntry(row),id:String(row.id),created_at:row.created_at,own:owned.map(String).includes(String(row.id))})),more:rows.length===20};
    },
    async add(value, captchaToken) {
      const entry = validateEntry(value);
      if (mode === 'unavailable') throw new Error('unavailable');
      if (mode === 'preview') {
        const row = {...entry,id:crypto.randomUUID(),created_at:new Date().toISOString(),own:true};
        localStorage.setItem(LOCAL_KEY, JSON.stringify([row,...localEntries()].slice(0,100)));
        return row;
      }
      const auth = await identity(captchaToken);
      const rows = await request('/rest/v1/guestbook_entries?select=id,name,message,pixels,created_at', {
        method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(entry)
      }, auth.access_token);
      return {...rows[0], id:String(rows[0].id), own:true};
    },
    async remove(id) {
      if (mode === 'preview') {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(localEntries().filter(row => row.id !== id)));
        return;
      }
      if (mode !== 'shared') throw new Error('unavailable');
      const auth = await identity();
      const removed = await request('/rest/v1/guestbook_entries?select=id&id=eq.' + encodeURIComponent(id), {method:'DELETE',headers:{Prefer:'return=representation'}}, auth.access_token);
      if (!Array.isArray(removed) || removed.length !== 1) throw new Error('network');
    }
  };
}
