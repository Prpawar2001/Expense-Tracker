import { getSupabaseBrowserClient } from "./supabase";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function authHeader(): Promise<Record<string, string>> {
  const supabase = getSupabaseBrowserClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(await authHeader()),
    ...(init?.headers as Record<string, string> | undefined),
  };
  const res = await fetch(`${API}/api${path}`, { ...init, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  me: () => http("/me"),
  listGroups: () => http<any[]>("/groups"),
  createGroup: (body: { name: string; type?: string; defaultCurrency?: string }) =>
    http<any>("/groups", { method: "POST", body: JSON.stringify(body) }),
  getGroup: (id: string) => http<any>(`/groups/${id}`),
  listExpenses: (groupId: string) => http<any[]>(`/groups/${groupId}/expenses`),
  createExpense: (groupId: string, body: any) =>
    http<any>(`/groups/${groupId}/expenses`, { method: "POST", body: JSON.stringify(body) }),
  getBalances: (groupId: string) => http<any>(`/groups/${groupId}/balances`),
};
