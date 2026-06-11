const BASE_URL = import.meta.env.VITE_GAS_URL as string;
const API_KEY = import.meta.env.VITE_API_KEY as string;

export async function gasGet<T>(action: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(BASE_URL);
  url.searchParams.set('action', action);
  url.searchParams.set('key', API_KEY);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`GAS error: ${res.status}`);
  return res.json();
}

export async function gasPost<T>(action: string, data: Record<string, unknown>): Promise<T> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, key: API_KEY, data }),
  });
  if (!res.ok) throw new Error(`GAS error: ${res.status}`);
  return res.json();
}
