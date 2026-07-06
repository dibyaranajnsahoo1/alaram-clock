import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addAlarm,
  updateAlarm,
  deleteAlarm,
  setEditMode,
  setScreen,
  
} from '../store/actions/alarmActions';
import { ALL_DAYS, WEEKDAYS, SOUND_OPTIONS, SCREENS } from '../constants';
import { pad } from '../utils/timeUtils';

const HOUR_OPTIONS = Array.from({ length: 12 }, (_, i) => pad(i + 1));
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => pad(i));
const DEFAULT_FORM = {
  hour: '07',
  minute: '00',
  period: 'AM',
  label: '',
  repeat: [...WEEKDAYS],
  snooze: true,
  sound: 'Radar',
  enabled: true,
};

const AddEditScreen = () => {
  const dispatch = useDispatch();
  const editingAlarm = useSelector((state) => state.editingAlarm);
  const isEditing = editingAlarm !== null;
  const [form, setForm] = useState(editingAlarm || DEFAULT_FORM);

  const updateField = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleRepeatDay = (day) => {
    const nextRepeat = form.repeat.includes(day)
      ? form.repeat.filter((d) => d !== day)
      : [...form.repeat, day];
    updateField('repeat', nextRepeat);
  };

  const handleSave = () => {
    if (isEditing) {
      dispatch(updateAlarm({ ...form, id: editingAlarm.id }));
    } else {
      dispatch(addAlarm(form));
    }
    exitToList();
  };

  const handleDelete = () => {
    const label = editingAlarm.label || `${editingAlarm.hour}:${editingAlarm.minute}`;
    const confirmed = window.confirm(`Delete alarm "${label}"?`);
    if (!confirmed) return;

    dispatch(deleteAlarm(editingAlarm.id));
    exitToList();
  };

  const handleCancel = () => dispatch(setScreen(SCREENS.ALARM_LIST));

  const exitToList = () => {
    dispatch(setScreen(SCREENS.ALARM_LIST));
    dispatch(setEditMode(false));
  };

  return (
    <div className="screen">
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
        <span className="form-section__title">Select Time</span>
        <div className="form-group">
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

        <div className="actions">
          <button className="btn btn--primary" onClick={handleSave}>
            {isEditing ? 'Update Alarm' : 'Save Alarm'}
          </button>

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
