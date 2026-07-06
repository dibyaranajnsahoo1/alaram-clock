import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import AlarmItem from './AlarmItem';
import {
  setScreen,
  setEditMode,
  setEditingAlarm,
  
} from '../store/actions/alarmActions';
import { SCREENS } from '../constants';
import { sortByUpcoming } from '../utils/timeUtils';

const AlarmListScreen = () => {
  const dispatch = useDispatch();
  const alarms = useSelector((state) => state.alarms);
  const editMode = useSelector((state) => state.editMode);
  const sortedAlarms = sortByUpcoming(alarms);

  const openAddAlarm = () => {
    dispatch(setEditingAlarm(null));
    dispatch(setScreen(SCREENS.ADD_EDIT));
  };

  const openEditAlarm = (alarm) => {
    dispatch(setEditingAlarm(alarm));
    dispatch(setScreen(SCREENS.ADD_EDIT));
  };

  const goToClock = () => {
    dispatch(setScreen(SCREENS.CLOCK));
    dispatch(setEditMode(false));
  };

  const toggleEditMode = () => dispatch(setEditMode(!editMode));

  return (
    <div className="screen">
      <div className="navbar">
        <button
          className="navbar__btn navbar__btn--left"
          onClick={toggleEditMode}
        >
          {editMode ? 'Done' : 'Edit'}
        </button>

        <span className="navbar__title">Alarms</span>

        {!editMode && (
          <button
            className="navbar__btn navbar__btn--right"
            onClick={openAddAlarm}
            aria-label="Add new alarm"
          >
            Add
          </button>
        )}
      </div>

      <main className="page">
        {sortedAlarms.length === 0 ? (
          <p className="empty-state">No Alarms set</p>
        ) : (
          <ul className="list" aria-label="Alarm list">
            {sortedAlarms.map((alarm) => (
              <AlarmItem
                key={alarm.id}
                alarm={alarm}
                editMode={editMode}
                onEditClick={openEditAlarm}
              />
            ))}
          </ul>
        )}
      </main>

      <nav className="toolbar">
        <button className="toolbar__btn" onClick={goToClock}>
          Clock
        </button>
      </nav>
    </div>
  );
};

export default AlarmListScreen;
