/**
 * @fileoverview Application-wide constants for the Alarm Clock SPA.
 *
 * Centralising all magic strings and configuration values here ensures
 * that changes propagate everywhere automatically and removes the risk
 * of runtime typo-related bugs.
 */

/**
 * Screen route identifiers used by the router in App.jsx.
 * Frozen to prevent accidental mutation at runtime.
 * @enum {string}
 */
export const SCREENS = Object.freeze({
  CLOCK:      'CLOCK',
  ALARM_LIST: 'ALARM_LIST',
  ADD_EDIT:   'ADD_EDIT',
  PLAY_ALARM: 'PLAY_ALARM',
});

/**
 * All seven days of the week in calendar order (Monday-first).
 * @type {readonly string[]}
 */
export const ALL_DAYS = Object.freeze([
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
]);

/**
 * The five weekday names (Mon–Fri).
 * Used to detect and label the "Weekdays" repeat pattern.
 * @type {readonly string[]}
 */
export const WEEKDAYS = Object.freeze([
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday',
]);

/**
 * The two weekend day names (Sat–Sun).
 * Used to detect and label the "Weekends" repeat pattern.
 * @type {readonly string[]}
 */
export const WEEKEND = Object.freeze(['Saturday', 'Sunday']);

/**
 * Available sound choices shown in the Add / Edit form.
 * 'None' means the alarm fires silently.
 * @type {readonly string[]}
 */
export const SOUND_OPTIONS = Object.freeze(['None', 'Radar', 'Beep']);

/**
 * Default snooze duration: 5 minutes expressed in milliseconds.
 * @type {number}
 */
export const SNOOZE_DURATION_MS = 5 * 60 * 1000;

/**
 * Three-letter month abbreviations indexed by Date.prototype.getMonth() (0–11).
 * @type {readonly string[]}
 */
export const MONTH_ABBR = Object.freeze([
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]);

/**
 * Three-letter day abbreviations indexed by Date.prototype.getDay() (0 = Sun).
 * @type {readonly string[]}
 */
export const DAY_ABBR = Object.freeze([
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
]);

/**
 * Full day names indexed by Date.prototype.getDay() (0 = Sunday).
 * Used to compare the current weekday against alarm repeat arrays.
 * @type {readonly string[]}
 */
export const JS_DAY_NAMES = Object.freeze([
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]);

/**
 * How often (ms) the alarm-check loop polls for a matching alarm.
 * 1000 ms gives per-second precision without busy-spinning.
 * @type {number}
 */
export const ALARM_POLL_INTERVAL_MS = 1000;
