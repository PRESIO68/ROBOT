<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1VV68Zydxms1VTPG7m9wJOLZj921YfTIm

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

---

## Backend integration (your existing "BACKEND" project)

This UI runs in two modes:

- **Demo mode (default):** no backend configured, missions/paths stored in `localStorage`, robot state is simulated.
- **Backend mode:** set `VITE_API_URL` (and optionally `VITE_WS_URL`) in `.env.local`.

### Expected endpoints (adapt as needed)

- `GET  /api/paths` → `Path[]`
- `POST /api/paths` → upsert a `Path`
- `DELETE /api/paths/:id`

Robot commands/state:

- `GET  /api/robot/state` → `RobotState`
- `POST /api/robot/mission/start` body `{ pathId }`
- `POST /api/robot/pause`
- `POST /api/robot/resume`
- `POST /api/robot/rtl`

Realtime (optional):

- WebSocket at `VITE_WS_URL` emitting either `{type:"robot_state", data: RobotState}` or a raw `RobotState` payload.

Edit `services/backendService.ts` to match your backend routes.
