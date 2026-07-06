/**
 * @fileoverview AddEditScreen — Screen 4 of the Alarm Clock SPA.
 *
 * A form that supports both creating a new alarm and editing an existing one.
 * When `editingAlarm` in Redux state is non-null the form pre-fills from it;
 * otherwise it starts with sensible defaults.
 *
 * Requirements addressed:
 *  ✓ Time selector (hour 01–12, minute 00–59, AM/PM)
 *  ✓ Snooze toggle
 *  ✓ Free-text label input
 *  ✓ Repeat day checkboxes (Mon–Sun)
 *  ✓ Sound radio buttons (None / Radar / Beep)
 *  ✓ Save, Delete (edit only), and Cancel actions
 */

import React, { useState }          from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addAlarm, updateAlarm, deleteAlarm,
  setScreen, setEditMode,
} from '../store/actions/alarmActions';
import { ALL_DAYS, WEEKDAYS, SOUND_OPTIONS, SCREENS } from '../constants';
import { pad }                                        from '../utils/timeUtils';

/* ─────────────────────────────────────────────────────────────────────────
 * Constants for the time-picker select options
 * ───────────────────────────────────────────────────────────────────────── */

/** Hour options "01" … "12" */
const HOUR_OPTIONS   = Array.from({ length: 12 }, (_, i) => pad(i + 1));

/** Minute options "00" … "59" */
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => pad(i));

/** Default values when adding a brand-new alarm */
const DEFAULT_FORM = {
  hour: '07', minute: '00', period: 'AM',
  label: '', repeat: [...WEEKDAYS],
  snooze: true, sound: 'Radar', enabled: true,
};

/* ─────────────────────────────────────────────────────────────────────────
 * Component
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * AddEditScreen
 *
 * Uses a single `form` state object to mirror every editable field.
 * A generic `updateField` helper keeps the handlers concise.
 *
 * @component
 * @returns {JSX.Element}
 */
const AddEditScreen = () => {
  const dispatch     = useDispatch();
  const editingAlarm = useSelector((state) => state.editingAlarm);
  const isEditing    = editingAlarm !== null;

  /* Initialise form from existing alarm or defaults */
  const [form, setForm] = useState(editingAlarm || DEFAULT_FORM);

  /* ── Field update helpers ───────────────────────────────────────────── */

  /**
   * Generic single-field updater for simple (non-array) fields.
   * @param {string} field - Key in the form state
   * @param {*}      value - New value
   */
  const updateField = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  /**
   * Toggle a day name in or out of the `repeat` array.
   * @param {string} day - Full day name e.g. "Monday"
   */
  const toggleRepeatDay = (day) => {
    const nextRepeat = form.repeat.includes(day)
      ? form.repeat.filter((d) => d !== day)
      : [...form.repeat, day];
    updateField('repeat', nextRepeat);
  };

  /* ── Action handlers ────────────────────────────────────────────────── */

  /** Save (add or update) and return to the alarm list */
  const handleSave = () => {
    if (isEditing) {
      dispatch(updateAlarm({ ...form, id: editingAlarm.id }));
    } else {
      dispatch(addAlarm(form));
    }
    exitToList();
  };

  /** Delete the current alarm after confirmation and return to the list */
  const handleDelete = () => {
    const label     = editingAlarm.label || `${editingAlarm.hour}:${editingAlarm.minute}`;
    const confirmed = window.confirm(`Delete alarm "${label}"?`);
    if (!confirmed) return;

    dispatch(deleteAlarm(editingAlarm.id));
    exitToList();
  };

  /** Cancel without saving */
  const handleCancel = () => dispatch(setScreen(SCREENS.ALARM_LIST));

  /** Helper: go back to list and clear edit mode */
  const exitToList = () => {
    dispatch(setScreen(SCREENS.ALARM_LIST));
    dispatch(setEditMode(false));
  };

  /* ── Render ─────────────────────────────────────────────────────────── */

  return (
    <div className="screen">
      {/* ── Navbar ── */}
      <div className="navbar">
        <button className="navbar__btn navbar__btn--left" onClick={handleCancel}>
          Cancel
        </button>
        <span className="navbar__title">
          {isEditing ? 'Edit Alarm' : 'Add Alarm'}
        </span>
        <button className="navbar__btn navbar__btn--right" onClick={handleSave}>
          Save
        </button>
      </div>

      <main className="page">

        {/* ── Section: Select Time ── */}
        <span className="form-section__title">Select Time</span>
        <div className="form-group">

          {/* Time picker dropdowns */}
          <div className="time-picker">
            <select
              value={form.hour}
              onChange={(e) => updateField('hour', e.target.value)}
              aria-label="Hour"
            >
              {HOUR_OPTIONS.map((h) => <option key={h}>{h}</option>)}
            </select>

            <select
              value={form.minute}
              onChange={(e) => updateField('minute', e.target.value)}
              aria-label="Minute"
            >
              {MINUTE_OPTIONS.map((m) => <option key={m}>{m}</option>)}
            </select>

            <select
              value={form.period}
              onChange={(e) => updateField('period', e.target.value)}
              aria-label="AM or PM"
            >
              <option>AM</option>
              <option>PM</option>
            </select>
          </div>

          {/* Snooze toggle */}
          <div className="form-row">
            <label className="form-row__label" htmlFor="snooze-toggle">
              Snooze
            </label>
            <input
              id="snooze-toggle"
              type="checkbox"
              checked={form.snooze}
              onChange={(e) => updateField('snooze', e.target.checked)}
            />
          </div>

          {/* Alarm label */}
          <div className="form-row">
            <label className="form-row__label" htmlFor="alarm-label">
              Label
            </label>
            <input
              id="alarm-label"
              type="text"
              className="form-row__text-input"
              value={form.label}
              placeholder="Alarm label"
              onChange={(e) => updateField('label', e.target.value)}
            />
          </div>
        </div>

        {/* ── Section: Repeat ── */}
        <span className="form-section__title">Repeat</span>
        <div className="form-group">
          {ALL_DAYS.map((day) => (
            <div key={day} className="form-row">
              <label className="form-row__label" htmlFor={`repeat-${day}`}>
                {day}
              </label>
              <input
                id={`repeat-${day}`}
                type="checkbox"
                checked={form.repeat.includes(day)}
                onChange={() => toggleRepeatDay(day)}
              />
            </div>
          ))}
        </div>

        {/* ── Section: Sound ── */}
        <span className="form-section__title">Sound</span>
        <div className="form-group">
          {SOUND_OPTIONS.map((sound) => (
            <div key={sound} className="form-row">
              <label className="form-row__label" htmlFor={`sound-${sound}`}>
                {sound}
              </label>
              <input
                id={`sound-${sound}`}
                type="radio"
                name="alarm-sound"
                value={sound}
                checked={form.sound === sound}
                onChange={() => updateField('sound', sound)}
              />
            </div>
          ))}
        </div>

        {/* ── Action buttons ── */}
        <div className="actions">
          <button className="btn btn--primary" onClick={handleSave}>
            {isEditing ? 'Update Alarm' : 'Save Alarm'}
          </button>

          {/* Delete only shown when editing an existing alarm */}
          {isEditing && (
            <button className="btn btn--danger" onClick={handleDelete}>
              Delete Alarm
            </button>
          )}
        </div>

      </main>
    </div>
  );
};

export default AddEditScreen;
