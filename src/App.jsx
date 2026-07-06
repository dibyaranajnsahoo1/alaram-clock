/**
 * @fileoverview App — root component of the Alarm Clock SPA.
 *
 * Responsibilities:
 *  1. Screen Router — renders the correct screen component based on the
 *     `currentScreen` value in Redux state.
 *  2. Alarm Trigger Engine — a `setInterval` loop that polls every second
 *     and fires any alarm whose time and repeat-day match "now".
 *  3. Snooze Re-trigger — detects when a snoozed alarm's snoozeUntil
 *     timestamp has elapsed and re-fires it.
 *  4. AudioContext Unlock — listens for the first user click to resume
 *     the AudioContext (required by browser autoplay policies).
 *
 * The alarm-check logic lives here (not in a Redux middleware) to keep
 * the store purely synchronous and side-effect-free.
 */

import React, { useEffect, useRef }  from 'react';
import { useSelector, useDispatch }  from 'react-redux';

import ClockScreen      from './components/ClockScreen';
import AlarmListScreen  from './components/AlarmListScreen';
import AddEditScreen    from './components/AddEditScreen';
import PlayAlarmScreen  from './components/PlayAlarmScreen';

import {
  setScreen, setPlayingAlarm, updateAlarm,
} from './store/actions/alarmActions';
import { SCREENS, ALARM_POLL_INTERVAL_MS } from './constants';
import { to24Hour, getTodayName }          from './utils/timeUtils';
import SoundEngine                         from './utils/SoundEngine';

/* ─────────────────────────────────────────────────────────────────────────
 * SCREEN MAP
 * Maps each SCREENS constant to the corresponding component.
 * Adding a new screen only requires one entry here.
 * ───────────────────────────────────────────────────────────────────────── */

const SCREEN_MAP = {
  [SCREENS.CLOCK]:      ClockScreen,
  [SCREENS.ALARM_LIST]: AlarmListScreen,
  [SCREENS.ADD_EDIT]:   AddEditScreen,
  [SCREENS.PLAY_ALARM]: PlayAlarmScreen,
};

/* ─────────────────────────────────────────────────────────────────────────
 * App component
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * App
 *
 * @component
 * @returns {JSX.Element}
 */
const App = () => {
  const dispatch      = useDispatch();
  const currentScreen = useSelector((state) => state.currentScreen);
  const alarms        = useSelector((state) => state.alarms);
  const playingAlarm  = useSelector((state) => state.playingAlarm);

  /* ── Refs ───────────────────────────────────────────────────────────── */

  /**
   * Tracks alarms already fired in this session to prevent duplicate
   * triggers within the same clock-minute.
   *
   * Key format: "{alarmId}-{todayDateString}-{HH}-{MM}"
   * The Set naturally resets on page refresh; `lastFiredDate` in the
   * store handles persistence within the session.
   *
   * @type {React.MutableRefObject<Set<string>>}
   */
  const firedKeysRef = useRef(new Set());

  /**
   * Mirror `currentScreen` in a ref so the interval callback always reads
   * the latest value without capturing a stale closure.
   * @type {React.MutableRefObject<string>}
   */
  const screenRef = useRef(currentScreen);
  useEffect(() => {
    screenRef.current = currentScreen;
  }, [currentScreen]);

  /* ── AudioContext unlock on first user gesture ──────────────────────── */
  useEffect(() => {
    const handleFirstClick = () => SoundEngine.getInstance().unlock();
    document.addEventListener('click', handleFirstClick, { once: true });
    return () => document.removeEventListener('click', handleFirstClick);
  }, []);

  /* ── Alarm trigger loop ─────────────────────────────────────────────── */

  useEffect(() => {
    /**
     * Main alarm-check function — called every ALARM_POLL_INTERVAL_MS.
     *
     * Algorithm:
     *  1. Skip if the Play Alarm screen is already open.
     *  2. For each enabled alarm:
     *     a. If snoozed and snoozeUntil has elapsed → re-fire it.
     *     b. If already fired today → skip.
     *     c. If time matches and today is a repeat day → fire it.
     *  3. Only one alarm plays at a time (break after first match).
     */
    const checkAlarms = () => {
      /* Do not interrupt a currently ringing alarm */
      if (screenRef.current === SCREENS.PLAY_ALARM) return;

      const now        = new Date();
      const todayStr   = now.toDateString();
      const currentH   = now.getHours();
      const currentM   = now.getMinutes();
      const todayName  = getTodayName();

      for (const alarm of alarms) {
        if (!alarm.enabled) continue;

        /* ── Re-trigger a snoozed alarm ── */
        if (alarm.snoozeUntil !== null) {
          if (Date.now() >= alarm.snoozeUntil) {
            const snoozeKey = `snooze-${alarm.id}-${alarm.snoozeUntil}`;

            if (!firedKeysRef.current.has(snoozeKey)) {
              firedKeysRef.current.add(snoozeKey);

              /* Clear snoozeUntil in the store before playing */
              dispatch(updateAlarm({ ...alarm, snoozeUntil: null }));
              dispatch(setPlayingAlarm(alarm));
              dispatch(setScreen(SCREENS.PLAY_ALARM));
            }
          }
          /* Skip regular time check while the alarm is in snooze state */
          continue;
        }

        /* ── Skip if already stopped today ── */
        if (alarm.lastFiredDate === todayStr) continue;

        /* ── Convert alarm time to 24-hour integers for comparison ── */
        const alarmH = to24Hour(alarm.hour, alarm.period);
        const alarmM = parseInt(alarm.minute, 10);

        if (alarmH !== currentH || alarmM !== currentM) continue;

        /*
         * ── Day-of-week check ──
         * An empty repeat array means "Never" — the alarm never fires.
         * Otherwise, only fire on days listed in alarm.repeat.
         */
        if (alarm.repeat.length === 0) continue;
        if (!alarm.repeat.includes(todayName)) continue;

        /* ── Fire the alarm ── */
        const fireKey = `${alarm.id}-${todayStr}-${currentH}-${currentM}`;
        if (firedKeysRef.current.has(fireKey)) continue;

        firedKeysRef.current.add(fireKey);
        dispatch(setPlayingAlarm(alarm));
        dispatch(setScreen(SCREENS.PLAY_ALARM));
        break; /* One alarm at a time */
      }
    };

    const intervalId = setInterval(checkAlarms, ALARM_POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [alarms, dispatch]);

  /* ── Screen Router ──────────────────────────────────────────────────── */

  /**
   * Look up the active screen component from the map.
   * Fall back to ClockScreen if an unknown screen name appears.
   */
  const ActiveScreen =
    SCREEN_MAP[currentScreen] ||
    (() => {
      console.warn(`Unknown screen: "${currentScreen}" — falling back to ClockScreen`);
      return <ClockScreen />;
    });

  /*
   * Guard: if the Play Alarm screen is active but playingAlarm is null
   * (e.g. after a hot-reload), route back to the clock gracefully.
   */
  if (currentScreen === SCREENS.PLAY_ALARM && !playingAlarm) {
    dispatch(setScreen(SCREENS.CLOCK));
    return null;
  }

  return <ActiveScreen />;
};

export default App;
