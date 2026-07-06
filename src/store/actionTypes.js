/**
 * @fileoverview Redux action type constants.
 *
 * Namespacing action types (e.g. "alarm/ADD") prevents accidental
 * collisions when multiple reducers share the same store.
 * The frozen object guarantees immutability at runtime.
 *
 * @typedef {Object} ActionTypes
 */
const ActionTypes = Object.freeze({
  /* ── Alarm CRUD ─────────────────────────────────────────────── */
  ADD_ALARM:    'alarm/ADD',
  UPDATE_ALARM: 'alarm/UPDATE',
  DELETE_ALARM: 'alarm/DELETE',
  TOGGLE_ALARM: 'alarm/TOGGLE',

  /* ── Alarm Lifecycle ─────────────────────────────────────────── */
  STOP_ALARM:   'alarm/STOP',
  SNOOZE_ALARM: 'alarm/SNOOZE',

  /* ── Navigation ──────────────────────────────────────────────── */
  SET_SCREEN:   'nav/SET_SCREEN',

  /* ── UI State ────────────────────────────────────────────────── */
  SET_EDITING:   'ui/SET_EDITING',
  SET_PLAYING:   'ui/SET_PLAYING',
  SET_EDIT_MODE: 'ui/SET_EDIT_MODE',
});

export default ActionTypes;
