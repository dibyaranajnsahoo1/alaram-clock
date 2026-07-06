import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import ClockScreen from './components/ClockScreen';
import AlarmListScreen from './components/AlarmListScreen';
import AddEditScreen from './components/AddEditScreen';
import PlayAlarmScreen from './components/PlayAlarmScreen';
import { SCREENS, ALARM_POLL_INTERVAL_MS } from './constants';


import {
  setScreen,
  setPlayingAlarm,
  updateAlarm,
} from './store/actions/alarmActions';
import { to24Hour, getTodayName } from './utils/timeUtils';
import SoundEngine from './utils/SoundEngine';

const SCREEN_MAP = {
  [SCREENS.CLOCK]: ClockScreen,
  [SCREENS.ALARM_LIST]: AlarmListScreen,
  [SCREENS.ADD_EDIT]: AddEditScreen,
  [SCREENS.PLAY_ALARM]: PlayAlarmScreen,
};

const App = () => {
  const dispatch = useDispatch();
  const currentScreen = useSelector((state) => state.currentScreen);
  const alarms = useSelector((state) => state.alarms);
  const playingAlarm = useSelector((state) => state.playingAlarm);
  const firedKeysRef = useRef(new Set());
  const screenRef = useRef(currentScreen);

  useEffect(() => {
    screenRef.current = currentScreen;
  }, [currentScreen]);

  useEffect(() => {
    const handleFirstClick = () => SoundEngine.getInstance().unlock();
    document.addEventListener('click', handleFirstClick, { once: true });
    return () => document.removeEventListener('click', handleFirstClick);
  }, []);

  useEffect(() => {
    const checkAlarms = () => {
      if (screenRef.current === SCREENS.PLAY_ALARM) return;

      const now = new Date();
      const todayStr = now.toDateString();
      const currentH = now.getHours();
      const currentM = now.getMinutes();
      const todayName = getTodayName();

      for (const alarm of alarms) {
        if (!alarm.enabled) continue;

        if (alarm.snoozeUntil !== null) {
          if (Date.now() >= alarm.snoozeUntil) {
            const snoozeKey = `snooze-${alarm.id}-${alarm.snoozeUntil}`;

            if (!firedKeysRef.current.has(snoozeKey)) {
              firedKeysRef.current.add(snoozeKey);
              dispatch(updateAlarm({ ...alarm, snoozeUntil: null }));
              dispatch(setPlayingAlarm(alarm));
              dispatch(setScreen(SCREENS.PLAY_ALARM));
            }
          }
          continue;
        }

        if (alarm.lastFiredDate === todayStr) continue;

        const alarmH = to24Hour(alarm.hour, alarm.period);
        const alarmM = parseInt(alarm.minute, 10);

        if (alarmH !== currentH || alarmM !== currentM) continue;
        if (alarm.repeat.length === 0) continue;
        if (!alarm.repeat.includes(todayName)) continue;

        const fireKey = `${alarm.id}-${todayStr}-${currentH}-${currentM}`;
        if (firedKeysRef.current.has(fireKey)) continue;

        firedKeysRef.current.add(fireKey);
        dispatch(setPlayingAlarm(alarm));
        dispatch(setScreen(SCREENS.PLAY_ALARM));
        break;
      }
    };

    const intervalId = setInterval(checkAlarms, ALARM_POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [alarms, dispatch]);

  const ActiveScreen =
    SCREEN_MAP[currentScreen] ||
    (() => {
      console.warn(`Unknown screen: "${currentScreen}" — falling back to ClockScreen`);
      return <ClockScreen />;
    });

  if (currentScreen === SCREENS.PLAY_ALARM && !playingAlarm) {
    dispatch(setScreen(SCREENS.CLOCK));
    return null;
  }

  return <ActiveScreen />;
};

export default App;
