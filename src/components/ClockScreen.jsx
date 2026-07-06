import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setScreen, setEditMode } from '../store/actions/alarmActions';
import { pad, formatDate } from '../utils/timeUtils';
import { SCREENS } from '../constants';


const ClockScreen = () => {
  const dispatch = useDispatch();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(intervalId);
  }, []);

  const rawHour = now.getHours();
  const period = rawHour >= 12 ? 'PM' : 'AM';
  const displayHour = pad(rawHour % 12 || 12);
  const displayMin = pad(now.getMinutes());
  const displaySec = pad(now.getSeconds());
  const displayDate = formatDate(now);

  const handleAlarmNav = () => {
    dispatch(setScreen(SCREENS.ALARM_LIST));
    dispatch(setEditMode(false));
  };

  return (
    <div className="screen">
      <div className="navbar">
        <span className="navbar__title">Clock</span>
      </div>

      <main className="page">
        <div className="clock">
          <div className="clock__time" aria-live="polite" aria-label="Current time">
            {displayHour}:{displayMin}:{displaySec}
            <span className="clock__period">{period}</span>
          </div>
          <small className="clock__date">{displayDate}</small>
        </div>
      </main>

      <nav className="toolbar">
        <button className="toolbar__btn toolbar__btn--active" aria-current="page">
          Clock
        </button>
        <button className="toolbar__btn" onClick={handleAlarmNav}>
          Alarm
        </button>
      </nav>
    </div>
  );
};

export default ClockScreen;
