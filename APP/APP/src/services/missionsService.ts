import { apiFetch } from "./apiClient";

export type Waypoint = {
  lat: number;
  lng: number;
  speed?: number;
  action?: string;
};

export type Mission = {
  id: number;
  name: string;
  waypoints: Waypoint[];
};

export async function listMissions(): Promise<Mission[]> {
  return apiFetch<Mission[]>("/api/missions");
}

export async function createMission(payload: Omit<Mission, "id">): Promise<Mission> {
  return apiFetch<Mission>("/api/missions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateMission(id: number, payload: Omit<Mission, "id">): Promise<Mission> {
  return apiFetch<Mission>(`/api/missions/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteMission(id: number): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>(`/api/missions/${id}`, { method: "DELETE" });
}
