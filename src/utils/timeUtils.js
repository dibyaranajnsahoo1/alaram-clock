import { ALL_DAYS, WEEKDAYS, WEEKEND, MONTH_ABBR, DAY_ABBR, JS_DAY_NAMES } from '../constants';

export const pad = (n) => String(n).padStart(2, '0');

export const formatDate = (date) => {
  const dayName = DAY_ABBR[date.getDay()];
  const day = date.getDate();
  const month = MONTH_ABBR[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName} ${day} ${month}, ${year}`;
};

export const alarmToMinutes = ({ hour, minute, period }) => {
  let h = parseInt(hour, 10);

  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;

  return h * 60 + parseInt(minute, 10);
};

export const to24Hour = (hour, period) => {
  let h = parseInt(hour, 10);

  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;

  return h;
};

export const getRepeatLabel = (repeat) => {
  if (!repeat || repeat.length === 0) return 'Never';
  if (repeat.length === ALL_DAYS.length) return 'Everyday';

  const isWeekdays = repeat.length === WEEKDAYS.length && WEEKDAYS.every((d) => repeat.includes(d));
  if (isWeekdays) return 'Weekdays';

  const isWeekends = repeat.length === WEEKEND.length && WEEKEND.every((d) => repeat.includes(d));
  if (isWeekends) return 'Weekends';

  return repeat.map((d) => d.slice(0, 3)).join(', ');
};

export const sortByUpcoming = (alarms) => {
  const now = new Date();
  const currentMin = now.getHours() * 60 + now.getMinutes();

  const minutesUntil = (alarmMin) =>
    alarmMin >= currentMin ? alarmMin - currentMin : 1440 - currentMin + alarmMin;

  return [...alarms].sort(
    (a, b) => minutesUntil(alarmToMinutes(a)) - minutesUntil(alarmToMinutes(b))
  );
};

export const getTodayName = () => JS_DAY_NAMES[new Date().getDay()];
