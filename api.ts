export type Player = { id: string; name: string; level: number; experience: number; moonTokens: number; sparks: number; pet: { name: string; level: number; hp: number; maxHp: number; type: string } };
const API = import.meta.env.VITE_API_URL || '';
export async function api<T>(path: string, initData: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}/api${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(initData ? { Authorization: `tma ${initData}` } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data as T;
}
