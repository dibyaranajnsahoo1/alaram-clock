import React from 'react';
import { useDispatch } from 'react-redux';
import { getRepeatLabel } from '../utils/timeUtils';
import { toggleAlarm, deleteAlarm } from '../store/actions/alarmActions';


const AlarmItem = ({ alarm, editMode, onEditClick }) => {
  const dispatch = useDispatch();

  const handleToggle = (e) => {
    e.stopPropagation();
    dispatch(toggleAlarm(alarm.id));
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Delete alarm "${alarm.label || `${alarm.hour}:${alarm.minute} ${alarm.period}`}"?`
    );
    if (confirmed) dispatch(deleteAlarm(alarm.id));
  };

  const metaText = alarm.label
    ? `${alarm.label}, ${getRepeatLabel(alarm.repeat)}`
    : getRepeatLabel(alarm.repeat);

  const itemClass = [
    'alarm-item',
    !alarm.enabled ? 'alarm-item--off' : '',
    editMode ? 'alarm-item--editing' : '',
  ].filter(Boolean).join(' ');

  return (
    <li className={itemClass}>
      <div
        className="alarm-item__body"
        onClick={editMode ? () => onEditClick(alarm) : undefined}
        role={editMode ? 'button' : undefined}
        tabIndex={editMode ? 0 : undefined}
        onKeyDown={editMode ? (e) => e.key === 'Enter' && onEditClick(alarm) : undefined}
      >
        {editMode && (
          <button
            className="alarm-item__remove"
            onClick={handleRemove}
            aria-label={`Delete alarm ${alarm.label || 'unnamed'}`}
          >
            ✕
          </button>
        )}

        <div className="alarm-item__info">
          <span className="alarm-item__time">
            {alarm.hour}:{alarm.minute}
          </span>
          <sub className="alarm-item__period">&nbsp;{alarm.period}</sub>
          <small className="alarm-item__meta">{metaText}</small>
        </div>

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
