export const SCREENS = Object.freeze({
  CLOCK: 'CLOCK',
  ALARM_LIST: 'ALARM_LIST',
  ADD_EDIT: 'ADD_EDIT',
  PLAY_ALARM: 'PLAY_ALARM',
});

export const ALL_DAYS = Object.freeze([
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
]);

export const WEEKDAYS = Object.freeze([
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday',
]);

export const WEEKEND = Object.freeze(['Saturday', 'Sunday']);

export const SOUND_OPTIONS = Object.freeze(['None', 'Radar', 'Beep']);

export const SNOOZE_DURATION_MS = 5 * 60 * 1000;

export const MONTH_ABBR = Object.freeze([
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]);

export const DAY_ABBR = Object.freeze([
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
]);

export const JS_DAY_NAMES = Object.freeze([
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]);

export const ALARM_POLL_INTERVAL_MS = 1000;
