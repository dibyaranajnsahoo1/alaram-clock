# Alarm Clock — Paper Plane Assignment

A fully-featured Alarm Clock Single Page Application built with **React**,

---

## Tech Stack

| Layer   | Technology             | Version |
| ------- | ---------------------- | ------- |
| UI      | React.js               | 18.2    |
| State   | Redux + React-Redux    | 4 / 8   |
| Bundler | Vite                   | 5       |
| Sound   | Web Audio API (native) | —       |
| Styling | Plain CSS (BEM)        | —       |

---

## Project Structure

```
src/
├── constants/
│   └── index.js          # App-wide frozen constants (screens, days, sounds)
├── store/
│   ├── index.js          # createStore — single source of truth
│   ├── actionTypes.js    # Namespaced action type strings
│   ├── actions/
│   │   └── alarmActions.js  # Pure action creator functions (JSDoc-typed)
│   └── reducers/
│       └── rootReducer.js   # Pure reducer — all state transitions
├── utils/
│   ├── timeUtils.js      # Pure time/date helpers (pad, formatDate, sort…)
│   └── SoundEngine.js    # Singleton class — Web Audio API alarm tones
├── components/
│   ├── ClockScreen.jsx   # Screen 1 — live digital clock
│   ├── AlarmItem.jsx     # Reusable alarm row (normal + edit mode)
│   ├── AlarmListScreen.jsx # Screens 2 & 3 — list + edit/delete mode
│   ├── AddEditScreen.jsx # Screen 4 — add / edit alarm form
│   └── PlayAlarmScreen.jsx # Screen 5 — ringing alarm UI
├── App.jsx               # Root: router + alarm-trigger engine
├── main.jsx              # Bootstrap: ReactDOM + Redux Provider
└── index.css             # Global styles (BEM naming, iOS aesthetic)
```

---

## Screens

| #   | Screen         | Description                                                  |
| --- | -------------- | ------------------------------------------------------------ |
| 1   | **Clock**      | Live 12-h digital clock with zero-padded digits              |
| 2   | **Alarm List** | All alarms sorted by upcoming time; on/off toggle            |
| 3   | **Edit Mode**  | Alarm list with ✕ delete and › edit (combined with Screen 2) |
| 4   | **Add / Edit** | Time picker, snooze, label, repeat days, sound selector      |
| 5   | **Play Alarm** | Ringing screen; Snooze (optional) + Stop controls            |

---

## Features

- ✅ Zero-padded clock digits (`HH:MM:SS`)
- ✅ Alarms sorted: soonest-upcoming first
- ✅ Smart repeat labels: `Everyday`, `Weekdays`, `Weekends`, or `Mon, Wed`
- ✅ Toggle alarm on/off from the list
- ✅ Snooze button only shown when user opted in
- ✅ Stop returns to Clock and prevents re-fire until tomorrow
- ✅ Web Audio API sound synthesis (`Radar` sweep + `Beep` pulse)
- ✅ Snooze re-triggers after 5 minutes

---

## Running Locally

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Build for production

```bash
npm run build
```

---

## Architecture Notes

### Redux Store

```
state = {
  alarms:        AlarmData[]   // All configured alarms
  currentScreen: string        // Active screen identifier
  editingAlarm:  AlarmData|null
  playingAlarm:  AlarmData|null
  editMode:      boolean       // Alarm list in edit/delete mode
}
```

### Alarm Trigger Engine (`App.jsx`)

A `setInterval` loop polling every 1000 ms converts alarm time to 24-hour
integers and compares with `Date.now()`. A `Set<string>` of already-fired
keys prevents duplicate triggers within the same minute. The store's
`lastFiredDate` field prevents re-firing on the same calendar date.

### SoundEngine (Singleton class)

Encapsulates the Web Audio API behind a clean `start(soundType)` / `stop()`
interface. Created once via `SoundEngine.getInstance()` to respect the browser's
limit on simultaneous AudioContext instances.

---

## Coding Standards

- **BEM** CSS naming throughout (`block__element--modifier`)
- **JSDoc** on every exported function, class, and component
- **Pure functions** in `utils/` — no side effects, easy to test
- **Namespaced action types** (`alarm/ADD`, `ui/SET_EDITING`) prevent collisions
- **Frozen constants** (`Object.freeze`) catch accidental mutation at runtime
- **Single responsibility** — each file has exactly one job
