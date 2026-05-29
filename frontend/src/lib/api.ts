const RAW = process.env.EXPO_PUBLIC_BACKEND_URL;
if (!RAW) {
  throw new Error("EXPO_PUBLIC_BACKEND_URL is not defined");
}
export const API_BASE = `${RAW.replace(/\/$/, "")}/api`;

export type ParsedAddress = {
  customer_name?: string | null;
  address: string;
  observations?: string | null;
  phone?: string | null;
  raw_text: string;
};

export type Order = {
  id: string;
  customer_name?: string | null;
  address: string;
  observations?: string | null;
  phone?: string | null;
  raw_text?: string | null;
  maps_url: string;
  waze_url: string;
  created_at: string;
};

export type Delivery = {
  id: string;
  address: string;
  customer_name?: string | null;
  observations?: string | null;
  maps_url?: string | null;
  navigation_app?: string | null;
  scanned_at: string;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${txt}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  parseAddress: (text: string) =>
    request<ParsedAddress>("/parse-address", {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
  createOrder: (payload: Omit<Order, "id" | "maps_url" | "waze_url" | "created_at">) =>
    request<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listOrders: () => request<Order[]>("/orders"),
  deleteOrder: (id: string) =>
    request<{ deleted: boolean }>(`/orders/${id}`, { method: "DELETE" }),
  createDelivery: (payload: Omit<Delivery, "id" | "scanned_at">) =>
    request<Delivery>("/deliveries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listDeliveries: () => request<Delivery[]>("/deliveries"),
  deleteDelivery: (id: string) =>
    request<{ deleted: boolean }>(`/deliveries/${id}`, { method: "DELETE" }),
};
