
import AT from '../actionTypes';
import { SCREENS } from '../../constants';


/**
 * @param {Object} data - Alarm properties (may or may not include metadata)
 * @returns {import('../actions/alarmActions').AlarmData}
 */
const withMetadata = (data) => ({
  lastFiredDate: null,
  snoozeUntil:   null,
  ...data,
});

/* ─────────────────────────────────────────────────────────────────────────
 * Initial / seed state
 * ───────────────────────────────────────────────────────────────────────── */

/** @type {import('../actions/alarmActions').AlarmData[]} */
const SEED_ALARMS = [
  withMetadata({
    id: 1, hour: '06', minute: '20', period: 'AM',
    label: 'Morning walk',
    repeat: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
    snooze: true,  sound: 'Radar', enabled: true,
  }),
  withMetadata({
    id: 2, hour: '09', minute: '00', period: 'AM',
    label: 'Weekly Catch up',
    repeat: ['Monday'],
    snooze: false, sound: 'Beep', enabled: false,
  }),
  withMetadata({
    id: 3, hour: '10', minute: '20', period: 'AM',
    label: 'Daily Standup',
    repeat: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
    snooze: true,  sound: 'Radar', enabled: true,
  }),
];

/**
 * @typedef {Object} AppState
 * @property {import('../actions/alarmActions').AlarmData[]} alarms
 * @property {string}                                       currentScreen
 * @property {import('../actions/alarmActions').AlarmData|null} editingAlarm
 * @property {import('../actions/alarmActions').AlarmData|null} playingAlarm
 * @property {boolean}                                      editMode
 */

/** @type {AppState} */
const INITIAL_STATE = {
  alarms:        SEED_ALARMS,
  currentScreen: SCREENS.CLOCK,
  editingAlarm:  null,
  playingAlarm:  null,
  editMode:      false,
};

/* ─────────────────────────────────────────────────────────────────────────
 * Reducer
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Root reducer — handles every action dispatched to the store.
 *
 * @param {AppState}    state  - Current application state (defaults to INITIAL_STATE)
 * @param {ReduxAction} action - Plain action object { type, payload }
 * @returns {AppState} Next immutable state
 */
const rootReducer = (state = INITIAL_STATE, action) => {
  switch (action.type) {

    /* ── ADD_ALARM ──────────────────────────────────────────────────────── */
    case AT.ADD_ALARM:
      return {
        ...state,
        alarms: [
          ...state.alarms,
          withMetadata({ ...action.payload, id: Date.now() }),
        ],
      };

    /* ── UPDATE_ALARM ───────────────────────────────────────────────────── */
    case AT.UPDATE_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload.id
            ? { ...alarm, ...action.payload }
            : alarm
        ),
      };

    /* ── DELETE_ALARM ───────────────────────────────────────────────────── */
    case AT.DELETE_ALARM:
      return {
        ...state,
        alarms: state.alarms.filter((alarm) => alarm.id !== action.payload),
      };

    /* ── TOGGLE_ALARM ───────────────────────────────────────────────────── */
    // Reset snooze/fired state so toggling off and back on lets it fire again
    case AT.TOGGLE_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload
            ? { ...alarm, enabled: !alarm.enabled, lastFiredDate: null, snoozeUntil: null }
            : alarm
        ),
      };

    /* ── STOP_ALARM ─────────────────────────────────────────────────────── */
    // Record today's date so the alarm won't re-fire until tomorrow
    case AT.STOP_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload
            ? { ...alarm, lastFiredDate: new Date().toDateString(), snoozeUntil: null }
            : alarm
        ),
        playingAlarm:  null,
        currentScreen: SCREENS.CLOCK,
      };

    /* ── SNOOZE_ALARM ───────────────────────────────────────────────────── */
    // Store the epoch timestamp when the alarm should re-fire
    case AT.SNOOZE_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload.id
            ? { ...alarm, snoozeUntil: action.payload.snoozeUntil, lastFiredDate: null }
            : alarm
        ),
        playingAlarm:  null,
        currentScreen: SCREENS.CLOCK,
      };

    /* ── SET_SCREEN ─────────────────────────────────────────────────────── */
    case AT.SET_SCREEN:
      return { ...state, currentScreen: action.payload };

    /* ── SET_EDITING ────────────────────────────────────────────────────── */
    case AT.SET_EDITING:
      return { ...state, editingAlarm: action.payload };

    /* ── SET_PLAYING ────────────────────────────────────────────────────── */
    case AT.SET_PLAYING:
      return { ...state, playingAlarm: action.payload };

    /* ── SET_EDIT_MODE ──────────────────────────────────────────────────── */
    case AT.SET_EDIT_MODE:
      return { ...state, editMode: action.payload };

    default:
      return state;
  }
};

export default rootReducer;
