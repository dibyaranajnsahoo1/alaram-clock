/**
 * @fileoverview ClockScreen — Screen 1 of the Alarm Clock SPA.
 *
 * Displays a live digital clock in 12-hour format (with AM/PM indicator)
 * and the current date. A bottom toolbar lets the user navigate to the
 * Alarm List screen.
 *
 * Requirements addressed:
 *  ✓ "Digital clock with current time and date based on the user's system time"
 *  ✓ "Prepend 0 for a single digit number for hours / min / seconds"
 *  ✓ "Clicking on 'Alarm' option will list the alarms set by the user"
 */

import React, { useState, useEffect } from 'react';
import { useDispatch }                 from 'react-redux';
import { setScreen, setEditMode }      from '../store/actions/alarmActions';
import { SCREENS }                     from '../constants';
import { pad, formatDate }             from '../utils/timeUtils';

/**
 * ClockScreen
 *
 * Maintains its own local `now` state which ticks every second via a
 * `setInterval`. The interval is cleaned up when the component unmounts
 * to prevent memory leaks.
 *
 * @component
 * @returns {JSX.Element}
 */
const ClockScreen = () => {
  const dispatch      = useDispatch();
  const [now, setNow] = useState(new Date());

  /* Tick the clock every second */
  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(intervalId); // cleanup on unmount
  }, []);

  /* Derive display values */
  const rawHour      = now.getHours();
  const period       = rawHour >= 12 ? 'PM' : 'AM';
  const displayHour  = pad(rawHour % 12 || 12); // 0 o'clock → 12
  const displayMin   = pad(now.getMinutes());
  const displaySec   = pad(now.getSeconds());
  const displayDate  = formatDate(now);

  /* Navigate to the Alarm List and ensure edit mode is off */
  const handleAlarmNav = () => {
    dispatch(setScreen(SCREENS.ALARM_LIST));
    dispatch(setEditMode(false));
  };

  return (
    <div className="screen">
      {/* ── Navbar ── */}
      <div className="navbar">
        <span className="navbar__title">Clock</span>
      </div>

      {/* ── Live clock ── */}
      <main className="page">
        <div className="clock">
          <div className="clock__time" aria-live="polite" aria-label="Current time">
            {displayHour}:{displayMin}:{displaySec}
            <span className="clock__period">{period}</span>
          </div>
          <small className="clock__date">{displayDate}</small>
        </div>
      </main>

      {/* ── Bottom toolbar ── */}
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
