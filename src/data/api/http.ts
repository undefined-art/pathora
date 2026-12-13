// TODO: public servers, rate limited. Need our own before release
const HEADERS = { 'User-Agent': 'Pathora/1.0 (travel planner app)' };

export async function getJson(url: string, init: RequestInit = {}, timeout = 60000): Promise<any> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeout);
  try {
    const res = await fetch(url, { ...init, headers: { ...HEADERS, ...init.headers }, signal: abort.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${new URL(url).host}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const form = (body: Record<string, string>): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
  body: Object.entries(body)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&'),
});
