import { Path, RobotState } from '../types';
import { apiClient } from './apiClient';

// NOTE: These endpoints are intentionally thin abstractions.
// Adapt the paths to match your BACKEND project.
// Set VITE_API_URL and VITE_WS_URL in .env.local.

const WS_URL = import.meta.env.VITE_WS_URL as string | undefined;

export type BackendEvent =
  | { type: 'robot_state'; data: RobotState }
  | { type: 'log'; message: string; time?: string };

export const backendService = {
  isConfigured: () => apiClient.isConfigured(),

  // ----- Paths / Missions -----
  async listPaths(): Promise<Path[]> {
    // Expected backend: GET /api/paths
    return apiClient.get<Path[]>('/api/paths');
  },

  async upsertPath(path: Path): Promise<Path> {
    // Expected backend: POST /api/paths (create/update)
    return apiClient.post<Path>('/api/paths', path);
  },

  async deletePath(id: string): Promise<void> {
    // Expected backend: DELETE /api/paths/:id
    await apiClient.del(`/api/paths/${encodeURIComponent(id)}`);
  },

  // ----- Robot Commands -----
  async startMission(pathId: string): Promise<void> {
    // Expected backend: POST /api/robot/mission/start
    await apiClient.post('/api/robot/mission/start', { pathId });
  },

  async pause(): Promise<void> {
    // Expected backend: POST /api/robot/pause
    await apiClient.post('/api/robot/pause');
  },

  async resume(): Promise<void> {
    // Expected backend: POST /api/robot/resume
    await apiClient.post('/api/robot/resume');
  },

  async rtl(): Promise<void> {
    // Expected backend: POST /api/robot/rtl
    await apiClient.post('/api/robot/rtl');
  },

  async getRobotState(): Promise<RobotState> {
    // Expected backend: GET /api/robot/state
    return apiClient.get<RobotState>('/api/robot/state');
  },

  // ----- Realtime -----
  subscribeEvents(onEvent: (evt: BackendEvent) => void): () => void {
    if (!WS_URL) {
      // No websocket configured
      return () => {};
    }

    const ws = new WebSocket(WS_URL);
    ws.onmessage = (msg) => {
      try {
        const evt = JSON.parse(msg.data);
        // Accept either typed events or raw robotState payloads.
        if (evt?.type) {
          onEvent(evt as BackendEvent);
        } else if (evt?.status && evt?.battery != null) {
          onEvent({ type: 'robot_state', data: evt as RobotState });
        }
      } catch {
        // ignore non-json
      }
    };

    return () => {
      try {
        ws.close();
      } catch {
        // ignore
      }
    };
  },
};
