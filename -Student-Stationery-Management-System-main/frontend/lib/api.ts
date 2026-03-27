const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/GeometryApp/api/geometry";

export interface GeometryBox {
  geometryId?: number;
  shape: string;
  colour: string;
  brand: string;
  cost: number;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP error ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getAll: (): Promise<GeometryBox[]> =>
    fetch(API_BASE, { cache: "no-store" }).then((r) => handleResponse<GeometryBox[]>(r)),

  getById: (id: number): Promise<GeometryBox> =>
    fetch(`${API_BASE}/${id}`).then((r) => handleResponse<GeometryBox>(r)),

  create: (data: Omit<GeometryBox, "geometryId">): Promise<GeometryBox> =>
    fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => handleResponse<GeometryBox>(r)),

  update: (id: number, data: GeometryBox): Promise<GeometryBox> =>
    fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => handleResponse<GeometryBox>(r)),

  delete: (id: number): Promise<void> =>
    fetch(`${API_BASE}/${id}`, { method: "DELETE" }).then((r) => handleResponse<void>(r)),
};
