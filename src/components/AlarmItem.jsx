/**
 * @fileoverview AlarmItem — a single row in the Alarm List.
 *
 * Supports two display modes controlled by the `editMode` prop:
 *
 *  Normal mode — shows toggle checkbox; user can enable/disable the alarm.
 *  Edit mode   — shows a red ✕ button (delete) and a right chevron; tapping
 *                the row navigates to the Add/Edit form for that alarm.
 *
 * The component is intentionally kept "dumb" about navigation; it delegates
 * the edit-click callback to AlarmListScreen to keep concerns separated.
 */

import React           from 'react';
import { useDispatch } from 'react-redux';
import { toggleAlarm, deleteAlarm } from '../store/actions/alarmActions';
import { getRepeatLabel }           from '../utils/timeUtils';

/**
 * AlarmItem
 *
 * @component
 * @param {Object}   props
 * @param {import('../store/actions/alarmActions').AlarmData} props.alarm
 * @param {boolean}  props.editMode    - Whether the list is in edit mode
 * @param {Function} props.onEditClick - Callback when row is tapped in edit mode
 * @returns {JSX.Element}
 */
const AlarmItem = ({ alarm, editMode, onEditClick }) => {
  const dispatch = useDispatch();

  /* ── Event handlers ─────────────────────────────────────────────────── */

  /**
   * Toggle the alarm's enabled state.
   * stopPropagation prevents the row's onClick (edit nav) from also firing.
   * @param {React.ChangeEvent<HTMLInputElement>} e
   */
  const handleToggle = (e) => {
    e.stopPropagation();
    dispatch(toggleAlarm(alarm.id));
  };

  /**
   * Delete this alarm after a confirmation dialog.
   * stopPropagation prevents accidental edit-screen navigation.
   * @param {React.MouseEvent<HTMLButtonElement>} e
   */
  const handleRemove = (e) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Delete alarm "${alarm.label || `${alarm.hour}:${alarm.minute} ${alarm.period}`}"?`
    );
    if (confirmed) dispatch(deleteAlarm(alarm.id));
  };

  /* ── Derived display values ─────────────────────────────────────────── */

  /**
   * Compose the meta line: "Label, RepeatPattern"
   * e.g. "Morning walk, Everyday" or "Weekdays"
   */
  const metaText = alarm.label
    ? `${alarm.label}, ${getRepeatLabel(alarm.repeat)}`
    : getRepeatLabel(alarm.repeat);

  /* Build BEM-style class list */
  const itemClass = [
    'alarm-item',
    !alarm.enabled ? 'alarm-item--off'     : '',
    editMode       ? 'alarm-item--editing'  : '',
  ].filter(Boolean).join(' ');

  /* ── Render ─────────────────────────────────────────────────────────── */

  return (
    <li className={itemClass}>
      <div
        className="alarm-item__body"
        onClick={editMode ? () => onEditClick(alarm) : undefined}
        role={editMode ? 'button' : undefined}
        tabIndex={editMode ? 0 : undefined}
        onKeyDown={editMode ? (e) => e.key === 'Enter' && onEditClick(alarm) : undefined}
      >
        {/* ✕ Delete button — only visible in edit mode (CSS-controlled) */}
        {editMode && (
          <button
            className="alarm-item__remove"
            onClick={handleRemove}
            aria-label={`Delete alarm ${alarm.label || 'unnamed'}`}
          >
            ✕
          </button>
        )}

        {/* ── Alarm time and label ── */}
        <div className="alarm-item__info">
          <span className="alarm-item__time">
            {alarm.hour}:{alarm.minute}
          </span>
          <sub className="alarm-item__period">&nbsp;{alarm.period}</sub>
          <small className="alarm-item__meta">{metaText}</small>
        </div>

        {/* Toggle checkbox — hidden in edit mode via CSS */}
        {!editMode && (
          <input
            type="checkbox"
            className="alarm-item__toggle"
            checked={alarm.enabled}
            onChange={handleToggle}
            aria-label={`${alarm.enabled ? 'Disable' : 'Enable'} alarm ${alarm.label || ''}`}
          />
        )}
      </div>
    </li>
  );
};

export default AlarmItem;
