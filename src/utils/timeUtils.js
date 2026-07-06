/**
 * @fileoverview Pure utility functions for time and date operations.
 *
 * All functions here are pure (no side effects, deterministic output)
 * which makes them straightforward to unit-test in isolation.
 *
 * @module utils/timeUtils
 */

import {
  ALL_DAYS, WEEKDAYS, WEEKEND,
  MONTH_ABBR, DAY_ABBR, JS_DAY_NAMES,
} from '../constants';

/* ─────────────────────────────────────────────────────────────────────────
 * Formatting helpers
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Left-pad a number with a leading zero to ensure exactly 2 digits.
 * Satisfies the requirement: "prepend 0 for a single digit number".
 *
 * @param {number} n - Non-negative integer
 * @returns {string} e.g. pad(5) → "05", pad(12) → "12"
 */
export const pad = (n) => String(n).padStart(2, '0');

/**
 * Format a Date object as a human-readable string.
 * Output example: "Mon 7 Jun, 2026"
 *
 * @param {Date} date
 * @returns {string}
 */
export const formatDate = (date) => {
  const dayName  = DAY_ABBR[date.getDay()];
  const day      = date.getDate();
  const month    = MONTH_ABBR[date.getMonth()];
  const year     = date.getFullYear();
  return `${dayName} ${day} ${month}, ${year}`;
};

/* ─────────────────────────────────────────────────────────────────────────
 * Alarm-time helpers
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Convert an alarm's 12-hour time fields to total minutes since midnight.
 * Used for sorting alarms by upcoming time.
 *
 * @param {{ hour: string, minute: string, period: 'AM'|'PM' }} alarm
 * @returns {number} Minutes since midnight, range 0–1439
 */
export const alarmToMinutes = ({ hour, minute, period }) => {
  let h = parseInt(hour, 10);

  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h  = 0;

  return h * 60 + parseInt(minute, 10);
};

/**
 * Convert alarm hour / period into a 24-hour integer (0–23).
 * Used in the alarm-check loop to compare against Date.getHours().
 *
 * @param {string}       hour   - Zero-padded string, e.g. "07"
 * @param {'AM'|'PM'}    period
 * @returns {number} 24-hour integer
 */
export const to24Hour = (hour, period) => {
  let h = parseInt(hour, 10);

  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h  = 0;

  return h;
};

/* ─────────────────────────────────────────────────────────────────────────
 * Repeat-pattern helpers
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Produce a human-readable repeat-pattern label.
 *
 * Logic:
 *  • [] (empty)     → "Never"    (alarm won't fire — no days selected)
 *  • All 7 days     → "Everyday"
 *  • Mon–Fri only   → "Weekdays"
 *  • Sat–Sun only   → "Weekends"
 *  • Anything else  → abbreviated day list e.g. "Mon, Wed, Fri"
 *
 * @param {string[]} repeat - Array of full day names the alarm repeats on
 * @returns {string}
 */
export const getRepeatLabel = (repeat) => {
  if (!repeat || repeat.length === 0)  return 'Never';
  if (repeat.length === ALL_DAYS.length) return 'Everyday';

  const isWeekdays =
    repeat.length === WEEKDAYS.length &&
    WEEKDAYS.every((d) => repeat.includes(d));
  if (isWeekdays) return 'Weekdays';

  const isWeekends =
    repeat.length === WEEKEND.length &&
    WEEKEND.every((d) => repeat.includes(d));
  if (isWeekends) return 'Weekends';

  // Specific days — show 3-letter abbreviations joined by comma
  return repeat.map((d) => d.slice(0, 3)).join(', ');
};

/* ─────────────────────────────────────────────────────────────────────────
 * Sorting
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Sort an array of alarms so the soonest-upcoming alarm appears first.
 * Time wraps past midnight: an alarm at 01:00 fires "before" an alarm at
 * 23:00 when it is currently 22:00.
 *
 * @param {import('../store/actions/alarmActions').AlarmData[]} alarms
 * @returns {import('../store/actions/alarmActions').AlarmData[]} New sorted array
 */
export const sortByUpcoming = (alarms) => {
  const now        = new Date();
  const currentMin = now.getHours() * 60 + now.getMinutes();

  /**
   * Minutes from now until the alarm fires (wraps around midnight).
   * @param {number} alarmMin - Alarm time in minutes since midnight
   * @returns {number}
   */
  const minutesUntil = (alarmMin) =>
    alarmMin >= currentMin
      ? alarmMin - currentMin
      : 1440 - currentMin + alarmMin;

  return [...alarms].sort(
    (a, b) => minutesUntil(alarmToMinutes(a)) - minutesUntil(alarmToMinutes(b))
  );
};

/* ─────────────────────────────────────────────────────────────────────────
 * Day-of-week helper
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Return the full name of today's weekday, e.g. "Monday".
 * Maps Date.getDay() (0 = Sunday) to the full JS_DAY_NAMES array.
 *
 * @returns {string}
 */
export const getTodayName = () => JS_DAY_NAMES[new Date().getDay()];
