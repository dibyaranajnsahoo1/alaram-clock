/**
 * @fileoverview Redux action creators for the Alarm Clock application.
 *
 * Every exported function returns a plain { type, payload } action object
 * consumed by the root reducer. Keeping creators in one file makes it
 * straightforward to see every mutation the UI can trigger.
 *
 * @module actions
 */

import AT from '../actionTypes';
import { SNOOZE_DURATION_MS } from '../../constants';

/* ─────────────────────────────────────────────────────────────────────────
 * JSDoc type definitions
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * @typedef {Object} AlarmData
 * @property {number}   id            - Unique identifier (Date.now() at creation)
 * @property {string}   hour          - Zero-padded hour string, e.g. "07"
 * @property {string}   minute        - Zero-padded minute string, e.g. "30"
 * @property {'AM'|'PM'} period       - Meridiem indicator
 * @property {string}   label         - User-supplied alarm description
 * @property {string[]} repeat        - Days the alarm repeats, e.g. ['Monday']
 * @property {boolean}  snooze        - Whether the Snooze button is shown
 * @property {string}   sound         - Sound name: 'None' | 'Radar' | 'Beep'
 * @property {boolean}  enabled       - Whether this alarm is active
 * @property {string|null} lastFiredDate - toDateString() of last Stop press
 * @property {number|null} snoozeUntil  - Epoch ms when snoozed alarm re-fires
 */

/**
 * @typedef {{ type: string, payload: * }} ReduxAction
 */

/* ─────────────────────────────────────────────────────────────────────────
 * Alarm CRUD actions
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Request to add a new alarm.
 * The reducer appends a generated `id` and metadata fields.
 *
 * @param {Omit<AlarmData, 'id' | 'lastFiredDate' | 'snoozeUntil'>} alarm
 * @returns {ReduxAction}
 */
export const addAlarm = (alarm) => ({
  type:    AT.ADD_ALARM,
  payload: alarm,
});

/**
 * Merge updated fields into an existing alarm identified by `alarm.id`.
 *
 * @param {Partial<AlarmData> & { id: number }} alarm
 * @returns {ReduxAction}
 */
export const updateAlarm = (alarm) => ({
  type:    AT.UPDATE_ALARM,
  payload: alarm,
});

/**
 * Permanently remove an alarm from the store.
 *
 * @param {number} id - Alarm unique identifier
 * @returns {ReduxAction}
 */
export const deleteAlarm = (id) => ({
  type:    AT.DELETE_ALARM,
  payload: id,
});

/**
 * Flip the `enabled` state of an alarm.
 * Also resets `lastFiredDate` and `snoozeUntil` so the alarm can fire
 * again when the user re-enables it.
 *
 * @param {number} id
 * @returns {ReduxAction}
 */
export const toggleAlarm = (id) => ({
  type:    AT.TOGGLE_ALARM,
  payload: id,
});

/* ─────────────────────────────────────────────────────────────────────────
 * Alarm lifecycle actions
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Stop the currently ringing alarm and return to the Clock screen.
 * Sets `lastFiredDate` to today so the alarm won't fire again
 * until the date changes (i.e. tomorrow).
 *
 * @param {number} id - ID of the alarm to stop
 * @returns {ReduxAction}
 */
export const stopAlarm = (id) => ({
  type:    AT.STOP_ALARM,
  payload: id,
});

/**
 * Snooze the currently ringing alarm for `durationMs` milliseconds.
 * The alarm-check loop re-triggers the alarm when Date.now() ≥ snoozeUntil.
 *
 * @param {number} id
 * @param {number} [durationMs=SNOOZE_DURATION_MS] - Snooze length in ms
 * @returns {ReduxAction}
 */
export const snoozeAlarm = (id, durationMs = SNOOZE_DURATION_MS) => ({
  type:    AT.SNOOZE_ALARM,
  payload: { id, snoozeUntil: Date.now() + durationMs },
});

/* ─────────────────────────────────────────────────────────────────────────
 * Navigation actions
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Navigate to a named screen.
 *
 * @param {string} screen - One of the SCREENS constant values
 * @returns {ReduxAction}
 */
export const setScreen = (screen) => ({
  type:    AT.SET_SCREEN,
  payload: screen,
});

/* ─────────────────────────────────────────────────────────────────────────
 * UI state actions
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Set the alarm being edited in AddEditScreen.
 * Pass `null` when the user is creating a new alarm.
 *
 * @param {AlarmData|null} alarm
 * @returns {ReduxAction}
 */
export const setEditingAlarm = (alarm) => ({
  type:    AT.SET_EDITING,
  payload: alarm,
});

/**
 * Set the alarm currently playing on the Play Alarm screen (Screen 5).
 *
 * @param {AlarmData|null} alarm
 * @returns {ReduxAction}
 */
export const setPlayingAlarm = (alarm) => ({
  type:    AT.SET_PLAYING,
  payload: alarm,
});

/**
 * Toggle the list into / out of edit mode (Show X-delete buttons and chevrons).
 *
 * @param {boolean} flag - true = edit mode on
 * @returns {ReduxAction}
 */
export const setEditMode = (flag) => ({
  type:    AT.SET_EDIT_MODE,
  payload: flag,
});
