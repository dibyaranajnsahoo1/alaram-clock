/**
 * @fileoverview AlarmListScreen — Screens 2 and 3 of the Alarm Clock SPA.
 *
 * Combines the normal Alarm List view (Screen 2) and the Edit/Delete view
 * (Screen 3) into a single component. The `editMode` flag in Redux state
 * determines which UI is rendered — this avoids duplicating layout code
 * and is consistent with how iOS Clock app handles the same pattern.
 *
 * Requirements addressed:
 *  ✓ "List all Alarms set by the user (upcoming should come on the top)"
 *  ✓ "Alarms in off mode are distinguishable"
 *  ✓ "Show Everyday / Weekdays / Weekends / specific days"
 *  ✓ "Users should be able to set the alarm on/off from this list"
 *  ✓ "Clicking on 'Add' will let the users set a new Alarm"
 *  ✓ Screen 3 edit / delete behaviour via editMode
 */

import React                from 'react';
import { useSelector, useDispatch } from 'react-redux';
import AlarmItem            from './AlarmItem';
import {
  setScreen,
  setEditingAlarm,
  setEditMode,
} from '../store/actions/alarmActions';
import { SCREENS }          from '../constants';
import { sortByUpcoming }   from '../utils/timeUtils';

/**
 * AlarmListScreen
 *
 * @component
 * @returns {JSX.Element}
 */
const AlarmListScreen = () => {
  const dispatch = useDispatch();

  /* ── Redux state ────────────────────────────────────────────────────── */
  const alarms   = useSelector((state) => state.alarms);
  const editMode = useSelector((state) => state.editMode);

  /* Alarms sorted so the soonest-upcoming fires first */
  const sortedAlarms = sortByUpcoming(alarms);

  /* ── Navigation helpers ─────────────────────────────────────────────── */

  /** Open the Add Alarm form with no pre-filled data */
  const openAddAlarm = () => {
    dispatch(setEditingAlarm(null));
    dispatch(setScreen(SCREENS.ADD_EDIT));
  };

  /**
   * Open the Edit Alarm form pre-filled with the selected alarm's data.
   * @param {import('../store/actions/alarmActions').AlarmData} alarm
   */
  const openEditAlarm = (alarm) => {
    dispatch(setEditingAlarm(alarm));
    dispatch(setScreen(SCREENS.ADD_EDIT));
  };

  /** Return to the Clock screen and exit edit mode */
  const goToClock = () => {
    dispatch(setScreen(SCREENS.CLOCK));
    dispatch(setEditMode(false));
  };

  /** Toggle the edit mode flag */
  const toggleEditMode = () => dispatch(setEditMode(!editMode));

  /* ── Render ─────────────────────────────────────────────────────────── */

  return (
    <div className="screen">
      {/* ── Navbar ── */}
      <div className="navbar">
        <button
          className="navbar__btn navbar__btn--left"
          onClick={toggleEditMode}
        >
          {editMode ? 'Done' : 'Edit'}
        </button>

        <span className="navbar__title">Alarms</span>

        {/* "Add" only shown outside edit mode */}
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

      {/* ── Alarm list ── */}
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

      {/* ── Bottom toolbar ── */}
      <nav className="toolbar">
        <button className="toolbar__btn" onClick={goToClock}>
          Clock
        </button>
      </nav>
    </div>
  );
};

export default AlarmListScreen;
