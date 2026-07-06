import AT from '../actionTypes';
import { SNOOZE_DURATION_MS } from '../../constants';

export const addAlarm = (alarm) => ({
  type: AT.ADD_ALARM,
  payload: alarm,
});

export const updateAlarm = (alarm) => ({
  type: AT.UPDATE_ALARM,
  payload: alarm,
});

export const deleteAlarm = (id) => ({
  type: AT.DELETE_ALARM,
  payload: id,
});

export const toggleAlarm = (id) => ({
  type: AT.TOGGLE_ALARM,
  payload: id,
});

export const stopAlarm = (id) => ({
  type: AT.STOP_ALARM,
  payload: id,
});

export const snoozeAlarm = (id, durationMs = SNOOZE_DURATION_MS) => ({
  type: AT.SNOOZE_ALARM,
  payload: { id, snoozeUntil: Date.now() + durationMs },
});

export const setScreen = (screen) => ({
  type: AT.SET_SCREEN,
  payload: screen,
});

export const setEditingAlarm = (alarm) => ({
  type: AT.SET_EDITING,
  payload: alarm,
});

export const setPlayingAlarm = (alarm) => ({
  type: AT.SET_PLAYING,
  payload: alarm,
});

export const setEditMode = (flag) => ({
  type: AT.SET_EDIT_MODE,
  payload: flag,
});
