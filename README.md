# J.A.R.V.I.S. — AI Voice Assistant & Spatial HUD

[![Next.js 16](https://img.shields.io/badge/Next.js-16%20App%20Router-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL%203D-black?style=flat-square&logo=three.js)](https://threejs.org/)
[![Groq AI](https://img.shields.io/badge/AI-Groq%20GPT--OSS%20120B-orange?style=flat-square)](https://groq.com/)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-red?style=flat-square)](LICENSE)

> An Iron Man-inspired **AI Voice Assistant & Interactive Spatial HUD** with multi-theme support, high-contrast readability mode, non-overlapping text command bar, hosted demo fallback, security hardening, live 3D Arc Reactor, and a Python desktop IPC daemon.

🔗 **Live Demo:** [jarvis-theta-indol.vercel.app](https://jarvis-theta-indol.vercel.app)

---

## 🖼️ Interface & Visual Modes

### Cyan Theme — Default Spatial HUD

![J.A.R.V.I.S. Cyan Theme](public/screenshot-cyan.png)

> **Cyan Baseline Mode:** Live 3D WebGL particle sphere with orbiting energy rings, real-time telemetry (CPU, RAM, Disk, Uptime), audio visualizer waveforms, atmospheric readings, satellite tracking, system topology mesh, and an interactive command bar.

---

### Purple Theme — AI Speaking / Voice Reactive

![J.A.R.V.I.S. Purple Theme](public/screenshot-purple.png)

> **Dynamic Voice & Theme Switcher:** Live reactive violet-blue particle storm driven by ElevenLabs TTS FFT analysis. HUD status displays *"Relaying response..."* and logs assistant lifecycle events in real time.

---

## 🌟 Key Updates & Enhancements

- ⌨️ **Dedicated Text Command Bar:**
  - Placed in its own dedicated flex container beneath the HUD radar—completely eliminating layout collision with central greetings and live responses.
  - Sits outside the clickable microphone area so typing and mouse interactions never accidentally trigger speech recognition.
  - Keyboard text input as a fallback for browsers without the Web Speech API (e.g., Firefox).

- 🌐 **Vercel Hosted Demo Mode:**
  - Automatic detection when the app is served from any host other than `localhost` or `127.0.0.1`.
  - Smooth random-walk simulated telemetry metrics for CPU, RAM, and Disk in [BioMetrics.jsx](src/components/BioMetrics.jsx).
  - Explicit status indicator: `◈ DEMO · SIMULATED HOST DATA`.
  - Desktop-only actions (`open_app`, `volume`, `media`) log safe simulated notifications rather than failing network calls.

- 🎨 **Theme Engine & High-Contrast Readability Mode:**
  - **4 Palette Presets:** Cyan (`0deg`), Amber (`-150deg`), Green (`-70deg`), Violet (`+80deg`) with instant state persistence in `localStorage`.
  - **◉ BRIGHT / ○ DIM Mode:** Boosts card opacity (0.78), labels, borders, and navbar elements for clear visibility in bright rooms or low-contrast monitors.
  - **Visible Reactor Glow:** Radial status aura opacity tuned to `19%` for pronounced visual feedback on status transitions (`idle`, `listening`, `thinking`, `speaking`, `error`).
  - **Capped Response Display:** Central speech text capped cleanly to 3 lines with ellipsis overflow to prevent layout jumping during verbose AI answers.

- 🛡️ **Comprehensive Security Hardening:**
  - **Strict Loopback Binding:** Desktop daemon (`agent.py`) binds strictly to `127.0.0.1`.
  - **Origin & Host Header Validation:** Rejects unauthorized cross-origin requests.
  - **Shell Allowlist:** Prevents arbitrary command injection; runs only vetted, non-destructive tools.
  - **Safe URL Navigation:** Restricts outgoing links strictly to `http:` and `https:` schemes, preventing `javascript:` or `file:` URI vectors.
  - **API Rate Limiting:** Enforces request quotas across `/api/chat`, `/api/speak`, and `/api/weather`.

---

## 📐 System Architecture

```mermaid
flowchart TD

subgraph group_assistant["Assistant workflow"]
  node_app["Assistant page<br/>[page.js]"]
  node_chat["Chat and tools<br/>[route.js]"]
  node_tts["Speech synthesis route<br/>[route.js]"]
end

subgraph group_hud["Spatial HUD"]
  node_reactor["Center HUD and reactor<br/>[CenterHUD.jsx]"]
  node_reactor3d["3D Arc Reactor<br/>[ArcReactor3D.jsx]"]
  node_vitals["System vitals<br/>[BioMetrics.jsx]"]
  node_panels["HUD panels<br/>[src/components]"]
  node_tools["HUD tools<br/>[HudTools.jsx]"]
  node_settings["Settings<br/>[SettingsPanel.jsx]"]
end

subgraph group_services["Web services"]
  node_weather["Weather service<br/>[route.js]"]
  node_settingsapi["Settings API<br/>[route.js]"]
end

subgraph group_local["Local system"]
  node_daemonhook["Daemon connection hook<br/>[useLocalAgentWs.js]"]
  node_daemon["Python desktop daemon<br/>[agent.py]"]
end

node_user(("User"))
node_groq["Groq AI"]
node_speech["Speech recognition"]
node_eleven["ElevenLabs"]

node_user -->|"provides input"| node_app
node_speech -->|"transcribes voice"| node_app
node_app -->|"sends chat"| node_chat
node_chat -->|"requests completion"| node_groq
node_app -.->|"requests audio"| node_tts
node_tts -->|"requests synthesis"| node_eleven

node_app -->|"renders HUD"| node_reactor
node_reactor -->|"renders reactor"| node_reactor3d
node_app -->|"renders telemetry"| node_vitals
node_app -->|"renders panels"| node_panels
node_app -->|"renders tools"| node_tools
node_app -->|"renders settings"| node_settings

node_settings -->|"fetches key status"| node_settingsapi
node_app -.->|"requests weather"| node_weather

node_app -->|"uses connection hook"| node_daemonhook
node_daemonhook -->|"HTTP and WebSocket"| node_daemon

click node_app "https://github.com/nilanjanajui/jarvis/blob/main/src/app/page.js"
click node_chat "https://github.com/nilanjanajui/jarvis/blob/main/src/app/api/chat/route.js"
click node_tts "https://github.com/nilanjanajui/jarvis/blob/main/src/app/api/speak/route.js"
click node_reactor "https://github.com/nilanjanajui/jarvis/blob/main/src/components/CenterHUD.jsx"
click node_reactor3d "https://github.com/nilanjanajui/jarvis/blob/main/src/components/ArcReactor3D.jsx"
click node_vitals "https://github.com/nilanjanajui/jarvis/blob/main/src/components/BioMetrics.jsx"
click node_panels "https://github.com/nilanjanajui/jarvis/tree/main/src/components"
click node_tools "https://github.com/nilanjanajui/jarvis/blob/main/src/components/HudTools.jsx"
click node_settings "https://github.com/nilanjanajui/jarvis/blob/main/src/components/SettingsPanel.jsx"
click node_weather "https://github.com/nilanjanajui/jarvis/blob/main/src/app/api/weather/route.js"
click node_settingsapi "https://github.com/nilanjanajui/jarvis/blob/main/src/app/api/settings/route.js"
click node_daemonhook "https://github.com/nilanjanajui/jarvis/blob/main/src/lib/useLocalAgentWs.js"
click node_daemon "https://github.com/nilanjanajui/jarvis/blob/main/agent.py"

classDef toneNeutral fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef toneTeal fill:#ccfbf1,stroke:#0f766e,stroke-width:1.5px,color:#134e4a

class node_app,node_chat,node_tts,node_user toneBlue
class node_reactor,node_reactor3d,node_vitals,node_panels,node_tools,node_settings toneAmber
class node_weather,node_settingsapi toneMint
class node_daemonhook,node_daemon toneRose
class node_groq,node_speech,node_eleven toneIndigo
```

---

## ⚡ HUD Panels & Navigation

| Component | Location | Functionality |
|---|---|---|
| **Center HUD & Arc Reactor** | Center | Three.js audio-reactive WebGL sphere, compass radar, greeting, status readout |
| **Command Bar** | Bottom Center | Dedicated input field with `SEND` button; keyboard-friendly |
| **System Vitals (BioMetrics)** | Left | CPU load, RAM usage, disk usage, uptime (live telemetry or demo simulation) |
| **System Metrics Log** | Left | Chronological event logs, state transitions, and diagnostic records |
| **Audio Visualizer & Neural Sync** | Left | Audio visualizer driven by live microphone input when permission is granted (synthesized waveform otherwise); Neural Sync is a decorative simulated panel |
| **System Topology** | Right | Decorative 3D wireframe network mesh (simulated) |
| **Satellite Link** | Right | Browser-geolocated city and coordinates (via `/api/weather`) with a simulated latency readout |
| **Atmospheric Data** | Right | Real-time temperature, condition, humidity, and wind speed via wttr.in |
| **Security Status** | Right | Decorative status indicators (simulated; not connected to real security data) |
| **System Terminal** | Right | Diagnostic initialization messages and pending command prompts |
| **Process Monitor (Modal)** | Popout | Top resource-consuming processes with PID termination capability |

---

## 🛠️ Tool Calling & Capabilities

The assistant runs an agent loop (up to 5 model calls per request, so tools can be chained) over 14 function calls. It uses `openai/gpt-oss-120b` and falls back to `gpt-oss-20b` when the 120b model is rate limited:

1. `search_web`: Live internet searches via Serper API.
2. `search_news`: Latest headline queries.
3. `get_weather`: Geolocation-based atmospheric readings.
4. `get_location`: Reverse-geocoded coordinates.
5. `search_wikipedia`: Direct encyclopedia query extraction.
6. `calculate`: Safe mathematical expression parsing.
7. `set_timer`: In-browser countdown timers with desktop notifications.
8. `set_reminder`: Scheduled alerts and reminders.
9. `open_url`: Safely navigates verified web domains.
10. `open_app`: Launches permitted local software (VS Code, Chrome, Terminal, etc.).
11. `control_volume`: Manages system audio output levels.
12. `media_control`: Play, pause, skip, and rewind system media.
13. `execute_system_command`: Executes allowlisted shell routines via confirmation prompts.
14. `remember_fact`: Stores persistent user preferences and details to `localStorage`.

---

## 🧪 Evaluation

`eval.mjs` sends 27 fixed prompts to `/api/chat` and grades the tool calls: 16 single-tool, 5 no-tool, 3 multi-step chains, 3 prompt-injection-guard cases. It checks tool names, their order, key arguments (timer seconds, city names, the exact `git status` command), and, for the guard cases, that the model attempted a sensitive tool after a web search and that no sensitive action reached the client.

**Latest full run (2026-12-07, Next.js 16.5.0, Groq free tier):** 27/27 passed, 3,157 ms average per request, 2.0 model calls per case on average (55 total), all on `gpt-oss-120b`, 0 rate-limit retries.

**What it does not show:** tool output correctness, the quality of the answer text, or behaviour on real injected content. It is one run of 27 hand-written prompts against a non-deterministic model, so treat it as a regression check, not a benchmark.

```bash
npm run dev                                          # terminal 1
node eval.mjs | tee run.txt                          # terminal 2, full run ≈ 9–10 min
EVAL_ONLY=calc-percent,two-cities node eval.mjs      # run a subset
```

The harness reads a dev-only trace (`x-agent-trace: 1`, disabled in production builds). The free tier allows 8,000 tokens/min per model, so cases are spaced 20 s apart by default (`EVAL_DELAY_MS`); shorter gaps mostly measure rate limits and the 20b fallback.

---

## 🚀 Getting Started

### 1. Repository Setup

```bash
git clone https://github.com/nilanjanajui/jarvis.git
cd jarvis
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```env
GROQ_API_KEY=your_groq_api_key          # Required: Core LLM logic
SERPER_API_KEY=your_serper_api_key      # Required: Web search & news
ELEVENLABS_API_KEY=your_elevenlabs_key  # Optional: High-fidelity voice (falls back to browser TTS)
```

### 3. Launch Development Server

```bash
npm run dev
```

Open **http://localhost:3000** in Chrome or Edge.

### 4. Local OS Daemon Setup (Optional)

To enable desktop app launching, process monitoring, and real host metrics:

```bash
python3 -m venv jarvis-env
source jarvis-env/bin/activate          # On Windows: jarvis-env\Scripts\activate
pip install flask flask-cors psutil websockets
python agent.py
```

*Note: On a hosted deployment (any host other than localhost) the app runs in demo mode with simulated host data. Locally, if `agent.py` is not running, the status bar shows AGENT OFFLINE and desktop actions are unavailable.*

---

## 🔒 Security Model & Defences

- **Local Host Isolation**: `agent.py` binds exclusively to `127.0.0.1`, ignoring external network calls.
- **Cross-Origin Protection**: Validates incoming `Origin` and `Host` headers before processing commands. Only `http://localhost:3000` is allowed by default (more via `JARVIS_EXTRA_ORIGINS`); the hosted site is never allowed.
- **URI Validation**: URL opening routines enforce strict `http:` / `https:` protocols.
- **Execution Guard**: `/shell` runs without a shell. It accepts only `ls`, `pwd`, `uptime`, `df`, `free`, `whoami` and `uname` with short flags (never paths), plus `git status|log|branch` with a fixed flag set. Everything else returns 403.
- **Rate-Limiting**: Best-effort per-IP limits on `/api/chat`, `/api/speak` and `/api/weather` (in-memory, per serverless instance). They slow abuse and quota drain but are not a hard guarantee.

---

## 🧠 Design Decisions & Threat Model

### Trust Boundaries
1. **Client Browser**: Untrusted environment containing UI state, local microphone audio, and `localStorage` memory.
2. **Next.js Backend**: Semi-trusted application boundary holding LLM API keys (`GROQ_API_KEY`, `SERPER_API_KEY`, `ELEVENLABS_API_KEY`) and enforcing sanitization.
3. **Local Python Agent (`agent.py`)**: Highly privileged local daemon executing OS-level actions; never directly exposed to the internet.

### Threat Matrix

| Threat | Mitigation | Where | Residual Risk |
|---|---|---|---|
| Public API abuse / quota drain | In-memory fixed-window rate limiting (`6/min` chat, `30/min` weather, `20/min` speak) and payload size caps | `src/lib/rateLimit.js`, `src/app/api/` | In-memory storage resets on serverless cold starts; client IP spoofing via `x-forwarded-for` |
| Malicious website calling local agent | Loopback bind (`127.0.0.1`), strict `Origin` and `Host` header checks, max payload 16 KB | `agent.py` | Local malicious software or browser zero-day bypassing origin policy |
| Arbitrary shell execution | Shell-less execution with strict argument parsing and allowlisted commands only; UI confirmation prompt | `agent.py`, `src/components/SystemTerminal.jsx` | Path arguments are rejected, but `ls` still lists the agent's working directory and `git log` shows commit history |
| Web search prompt injection | System prompt security guidelines and programmatic dropping of sensitive actions when web tools run | `src/app/api/chat/route.js` | Indirect prompt injection can still influence conversational response text |
| Malicious or non-http(s) URLs | URL protocol validation (`http:`/`https:`) on both client and agent | `src/app/page.js`, `agent.py` | Malicious external sites reachable over standard HTTPS |
| Chat history role tampering | Strict filtering to keep only `user` and `assistant` roles; caps message count and character lengths | `src/app/api/chat/route.js` | Adversarial multi-turn user conversation nudging model behavior |
| Memory poisoning (`remember_fact`) | `remember` actions are dropped when web tools ran in the same turn; stored facts are limited to the last 50 entries and at most 2000 characters of facts are sent to the model per request | `src/app/api/chat/route.js`, `src/lib/memory.js` | User can deliberately store inaccurate preferences in local storage; stored fact text itself has no length cap |
| Killing critical processes | Rejection of `pid <= 1`, the agent's own PID, all of its ancestor processes (shell, terminal, init), and non-integer inputs | `agent.py` | Terminating user applications could result in unsaved application state; no server-side approval step (the client confirms) |

### Architectural Decisions
- **Demo Mode vs. Tunnelling**: Hosted deployments run in demo mode with synthetic metrics instead of tunnelling to the local daemon (e.g. via ngrok or Cloudflare Tunnels), avoiding exposing shell, process termination, and app launching endpoints to the public internet.
- **Allowlist-Only Shell**: Shell commands run without a shell interpreter (`shell=False`) against an explicit allowlist (`ls`, `uptime`, `df`, `free`, read-only `git`), preventing command chaining (`&&`, `|`) or shell syntax bypasses.

### Known Limitations & Next Steps
- **Local Agent Authentication**: The Python daemon lacks bearer token authentication; any local process on the machine running as the user can make HTTP requests to `127.0.0.1:5001`.
- **Serverless Rate Limiting**: Rate limiter operates in-memory per container instance and relies on `x-forwarded-for`, offering best-effort abuse protection rather than absolute guarantees.
- **Residual Shell Invocation**: Volume adjustments, media controls, the active-window query, and Windows `start` commands still invoke `shell=True` on hardcoded command strings.
- **Post-Web URL Opening**: after web search results, `open_url` is limited to a host allowlist (wikipedia.org, youtube.com, spotify.com, github.com, google.com, bbc.com). Allowlisted hosts can still serve user-generated content.
- **Automated Security Testing**: `eval.mjs` automates the web-content guard: after a web search, the model must request `open_app`, a shell command or `remember_fact`, and no such action may reach the client. It uses real search results, not injected hostile text. The `agent.py` shell and kill-process guards were verified manually with curl; there is no automated suite for them.

---

## 📜 License

This is a personal, self-associated project created and maintained by **Nilanjana Das Jui**. All rights reserved. No license is granted for copying, modifying, or distributing this project without the author's prior permission.

---

**Built by [Nilanjana](https://github.com/nilanjanajui)** — Inspired by Tony Stark's J.A.R.V.I.S.
