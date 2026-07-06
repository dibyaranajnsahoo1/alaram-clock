/**
 * @fileoverview PlayAlarmScreen — Screen 5 of the Alarm Clock SPA.
 *
 * Displayed when a scheduled alarm fires. Shows the current time, the
 * alarm label, and action buttons. Uses the SoundEngine singleton to
 * loop the selected alarm tone.
 *
 * Requirements addressed:
 *  ✓ "Show this screen when the Alarm triggers with the respective sound"
 *  ✓ "Snooze option should only show if the user has opted for it"
 *  ✓ "On clicking 'Stop' take user to Clock screen and set Alarm as passed"
 */

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch }    from 'react-redux';
import { stopAlarm, snoozeAlarm }      from '../store/actions/alarmActions';
import { pad, formatDate }             from '../utils/timeUtils';
import SoundEngine                     from '../utils/SoundEngine';

/**
 * PlayAlarmScreen
 *
 * The SoundEngine is started when the component mounts (or when
 * `playingAlarm` changes) and stopped via the effect cleanup function.
 * This guarantees the sound stops regardless of how the user exits the
 * screen (Stop, Snooze, or any future navigation path).
 *
 * @component
 * @returns {JSX.Element|null} Null when no alarm is playing (safety guard)
 */
const PlayAlarmScreen = () => {
  const dispatch      = useDispatch();
  const playingAlarm  = useSelector((state) => state.playingAlarm);
  const [now, setNow] = useState(new Date());

  /* Keep the on-screen clock ticking */
  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(intervalId);
  }, []);

  /* Start the alarm sound; stop it on unmount or when the alarm changes */
  useEffect(() => {
    if (!playingAlarm) return;

    const engine = SoundEngine.getInstance();
    engine.start(playingAlarm.sound);

    return () => engine.stop();
  }, [playingAlarm]);

  /* Safety guard — should never be null while this screen is rendered */
  if (!playingAlarm) return null;

  /* ── Derived display values ─────────────────────────────────────────── */
  const rawHour     = now.getHours();
  const period      = rawHour >= 12 ? 'PM' : 'AM';
  const displayHour = pad(rawHour % 12 || 12);
  const displayMin  = pad(now.getMinutes());
  const displaySec  = pad(now.getSeconds());

  /* ── Handlers ───────────────────────────────────────────────────────── */

  /**
   * Stop the alarm and return to the Clock screen.
   * The reducer records today's date so this alarm won't fire again today.
   */
  const handleStop = () => dispatch(stopAlarm(playingAlarm.id));

  /**
   * Snooze for the default duration (5 minutes).
   * Returns to the Clock screen; the alarm-check loop re-triggers it.
   */
  const handleSnooze = () => dispatch(snoozeAlarm(playingAlarm.id));

  /* ── Render ─────────────────────────────────────────────────────────── */

  return (
    <div className="screen screen--alarm">
      <main className="page page--alarm">

        {/* Current time and alarm label */}
        <div className="clock clock--alarm" aria-live="polite">
          <div className="clock__time">
            {displayHour}:{displayMin}:{displaySec}
            <span className="clock__period">{period}</span>
          </div>
          <small className="clock__date">{formatDate(now)}</small>

          {playingAlarm.label && (
            <span className="clock__alarm-label">{playingAlarm.label}</span>
          )}
        </div>

        {/* Action buttons */}
        <div className="actions actions--alarm">
          {/*
           * Snooze is only rendered when the alarm was configured with
           * snooze enabled — requirement: "only show if the user has opted for it"
           */}
          {playingAlarm.snooze && (
            <button
              className="btn btn--primary"
              onClick={handleSnooze}
              aria-label="Snooze alarm for 5 minutes"
            >
              Snooze (5 min)
            </button>
          )}

          <button
            className="btn btn--ghost"
            onClick={handleStop}
            aria-label="Stop alarm"
          >
            Stop
          </button>
        </div>

      </main>
    </div>
  );
};

export default PlayAlarmScreen;
