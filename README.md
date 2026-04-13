# AcousticDroneGuard - GIS Dashboard

Real-time GIS dashboard for **AcousticDroneGuard**, an acoustic drone-detection
platform. The dashboard plots every deployed acoustic sensor on an interactive
map, subscribes to the FastAPI backend over WebSocket, and renders each
incoming `drone_alert` instantly on the exact sensor location.

Built with **React 18 + Vite + TypeScript**, styled with **Tailwind CSS** and
powered by **React-Leaflet** on top of free OpenStreetMap tiles (with optional
Mapbox support).

## Features

- Interactive Leaflet map with a modern dark theme.
- Auto-centering on the cluster of deployed sensors at startup.
- Draggable sensor markers (antenna/mic icon) - positions persist in
  `localStorage` and can be synced to the backend when `VITE_API_BASE_URL` is
  set.
- Real-time `drone_alert` events via Socket.IO (or native WebSocket).
- Animated red popup + pulsating temporary marker on each detection,
  automatically removed after 30 seconds.
- Optional recent-detections heatmap (leaflet.heat).
- Right sidebar with:
  - List of active sensors and online/offline status.
  - Filterable, sortable table of the 50 most recent alerts (sensor, date,
    minimum confidence).
  - Play button for alert audio clips when `audio_url` is provided.
- Top status bar with totals (sensors, alerts today), connection state,
  heatmap toggle, and a global "Mute alerts" button.
- Multi-sensor support with clearly labelled IDs.
- Built-in audible alert cue (Web Audio API beep) that respects the mute flag.
- TypeScript strict mode, zero experimental dependencies.

## Project structure

```
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── drone.svg
├── scripts/
│   └── mock-server.mjs         # Optional Socket.IO simulator
└── src/
    ├── App.tsx                 # Top-level layout and orchestration
    ├── main.tsx
    ├── vite-env.d.ts
    ├── components/
    │   ├── AlertMap.tsx        # Leaflet map + markers + heatmap
    │   ├── HeatmapLayer.tsx    # leaflet.heat integration
    │   ├── SensorList.tsx      # Sidebar sensor status list
    │   ├── SidebarAlerts.tsx   # Sidebar (sensors + filters + table)
    │   ├── StatusBar.tsx       # Top status bar
    │   └── icons.ts            # Custom Leaflet divIcons
    ├── config/
    │   └── env.ts              # Typed env configuration
    ├── data/
    │   └── defaultSensors.ts   # Fallback sensor list
    ├── hooks/
    │   ├── useAlertSound.ts    # Web Audio beep
    │   ├── useDroneAlerts.ts   # WebSocket / Socket.IO hook
    │   └── useSensors.ts       # Sensor state + persistence
    ├── styles/
    │   └── index.css           # Tailwind + dark Leaflet tweaks
    └── types/
        └── index.ts            # Domain types (Sensor, DroneAlert, ...)
```

## Prerequisites

- Node.js **>= 18.17** (Vite 5 requirement)
- npm (or pnpm / yarn, adapt the commands accordingly)

## Getting started

```bash
# 1. Clone the repository
git clone https://github.com/ratxzzzy/zabzabdrone.git
cd zabzabdrone

# 2. Install dependencies
npm install

# 3. Copy the environment template and tweak if needed
cp .env.example .env

# 4. Start the dev server
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## Environment variables

All variables are optional - the dashboard falls back to sensible defaults.

| Variable             | Default                  | Description                                                      |
|----------------------|--------------------------|------------------------------------------------------------------|
| `VITE_WS_URL`        | `http://localhost:8000`  | Backend WebSocket / Socket.IO endpoint.                          |
| `VITE_WS_TRANSPORT`  | `socketio`               | Either `socketio` or `native` (plain WebSocket).                 |
| `VITE_WS_EVENT`      | `drone_alert`            | Socket.IO event name for alerts.                                 |
| `VITE_API_BASE_URL`  | *(empty)*                | REST base URL for sensor persistence (PUT `/sensors/{id}`).      |
| `VITE_MAPBOX_TOKEN`  | *(empty)*                | Optional Mapbox token. If set, uses Mapbox `dark-v11` tiles.     |
| `VITE_DEFAULT_LAT`   | `-34.9011`               | Fallback map center latitude.                                    |
| `VITE_DEFAULT_LNG`   | `-56.1645`               | Fallback map center longitude.                                   |
| `VITE_DEFAULT_ZOOM`  | `13`                     | Fallback zoom level.                                             |

## Connecting to the FastAPI backend

The dashboard expects the backend to emit JSON messages with this shape:

```json
{
  "type": "drone_alert",
  "sensor_id": "sensor-01",
  "timestamp": "2026-04-13T20:15:33Z",
  "latitude": -34.9011,
  "longitude": -56.1645,
  "confidence": 0.92,
  "frequency_peak": 245,
  "message": "Drone detectado - armonicos de motor",
  "audio_url": "https://example.com/clips/clip-01.mp3"
}
```

### Option A - Socket.IO (recommended)

Mount `python-socketio` onto your FastAPI app and emit the event name
configured in `VITE_WS_EVENT` (default `drone_alert`):

```python
# backend/server.py
import socketio
from fastapi import FastAPI

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")
fastapi_app = FastAPI()
app = socketio.ASGIApp(sio, other_asgi_app=fastapi_app)

async def push_alert(alert: dict):
    await sio.emit("drone_alert", alert)
```

Run it with e.g.:

```bash
uvicorn backend.server:app --host 0.0.0.0 --port 8000
```

Then keep `VITE_WS_URL=http://localhost:8000` and `VITE_WS_TRANSPORT=socketio`.

### Option B - Native WebSocket

Expose a plain WebSocket endpoint on FastAPI:

```python
from fastapi import FastAPI, WebSocket

app = FastAPI()

@app.websocket("/ws/alerts")
async def ws_alerts(ws: WebSocket):
    await ws.accept()
    async for alert in alert_stream():
        await ws.send_json(alert)
```

Point the dashboard at it:

```
VITE_WS_URL=ws://localhost:8000/ws/alerts
VITE_WS_TRANSPORT=native
```

## Testing without a backend

The repo ships with a tiny Socket.IO mock server that emits a random alert
every 4 seconds, so you can develop the UI completely offline.

```bash
# Terminal 1 - start the mock backend on :8000
npm run mock-server

# Terminal 2 - start the dashboard
npm run dev
```

You can also trigger a one-off fake alert from the UI by clicking the
**Simulate alert** button in the top bar, or from the browser devtools:

```js
window.__simulateAlert();
```

## Sensor persistence

Sensor positions are stored in `localStorage` under the key `adg.sensors.v1`.
Drag any sensor on the map to relocate it - the new position is saved
automatically.

If you set `VITE_API_BASE_URL`, the dashboard will additionally `PUT` the
updated sensor to `${VITE_API_BASE_URL}/sensors/{id}` so the backend can keep
the authoritative list.

## Scripts

| Command               | Description                                  |
|-----------------------|----------------------------------------------|
| `npm run dev`         | Start Vite dev server.                       |
| `npm run build`       | Type-check and produce a production bundle.  |
| `npm run preview`     | Preview the production build locally.        |
| `npm run lint`        | Run `tsc --noEmit` as a type-check gate.     |
| `npm run mock-server` | Start the Socket.IO alert simulator.         |

## License

MIT - see `LICENSE` if present, otherwise consider it provided for internal
use within the AcousticDroneGuard project.
