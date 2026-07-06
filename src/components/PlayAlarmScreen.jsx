import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { stopAlarm, snoozeAlarm } from '../store/actions/alarmActions';
import { pad, formatDate } from '../utils/timeUtils';
import SoundEngine from '../utils/SoundEngine';

const PlayAlarmScreen = () => {
  const dispatch = useDispatch();
  const playingAlarm = useSelector((state) => state.playingAlarm);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!playingAlarm) return;

    const engine = SoundEngine.getInstance();
    engine.start(playingAlarm.sound);

    return () => engine.stop();
  }, [playingAlarm]);

  if (!playingAlarm) return null;

  const rawHour = now.getHours();
  const period = rawHour >= 12 ? 'PM' : 'AM';
  const displayHour = pad(rawHour % 12 || 12);
  const displayMin = pad(now.getMinutes());
  const displaySec = pad(now.getSeconds());

  const handleStop = () => dispatch(stopAlarm(playingAlarm.id));
  const handleSnooze = () => dispatch(snoozeAlarm(playingAlarm.id));

  return (
    <div className="screen screen--alarm">
      <main className="page page--alarm">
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

        <div className="actions actions--alarm">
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
