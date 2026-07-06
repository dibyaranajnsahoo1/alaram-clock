import AT from '../actionTypes';
import { SCREENS } from '../../constants';

const withMetadata = (data) => ({
  lastFiredDate: null,
  snoozeUntil: null,
  ...data,
});

const SEED_ALARMS = [
  withMetadata({
    id: 1,
    hour: '06',
    minute: '20',
    period: 'AM',
    label: 'Morning walk',
    repeat: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    snooze: true,
    sound: 'Radar',
    enabled: true,
  }),
  withMetadata({
    id: 2,
    hour: '09',
    minute: '00',
    period: 'AM',
    label: 'Weekly Catch up',
    repeat: ['Monday'],
    snooze: false,
    sound: 'Beep',
    enabled: false,
  }),
  withMetadata({
    id: 3,
    hour: '10',
    minute: '20',
    period: 'AM',
    label: 'Daily Standup',
    repeat: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    snooze: true,
    sound: 'Radar',
    enabled: true,
  }),
];

const INITIAL_STATE = {
  alarms: SEED_ALARMS,
  currentScreen: SCREENS.CLOCK,
  editingAlarm: null,
  playingAlarm: null,
  editMode: false,
};

const rootReducer = (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case AT.ADD_ALARM:
      return {
        ...state,
        alarms: [
          ...state.alarms,
          withMetadata({ ...action.payload, id: Date.now() }),
        ],
      };

    case AT.UPDATE_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload.id ? { ...alarm, ...action.payload } : alarm
        ),
      };

    case AT.DELETE_ALARM:
      return {
        ...state,
        alarms: state.alarms.filter((alarm) => alarm.id !== action.payload),
      };

    case AT.TOGGLE_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload
            ? { ...alarm, enabled: !alarm.enabled, lastFiredDate: null, snoozeUntil: null }
            : alarm
        ),
      };

    case AT.STOP_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload
            ? { ...alarm, lastFiredDate: new Date().toDateString(), snoozeUntil: null }
            : alarm
        ),
        playingAlarm: null,
        currentScreen: SCREENS.CLOCK,
      };

    case AT.SNOOZE_ALARM:
      return {
        ...state,
        alarms: state.alarms.map((alarm) =>
          alarm.id === action.payload.id
            ? { ...alarm, snoozeUntil: action.payload.snoozeUntil, lastFiredDate: null }
            : alarm
        ),
        playingAlarm: null,
        currentScreen: SCREENS.CLOCK,
      };

    case AT.SET_SCREEN:
      return { ...state, currentScreen: action.payload };

    case AT.SET_EDITING:
      return { ...state, editingAlarm: action.payload };

    case AT.SET_PLAYING:
      return { ...state, playingAlarm: action.payload };

    case AT.SET_EDIT_MODE:
      return { ...state, editMode: action.payload };

    default:
      return state;
  }
};

export default rootReducer;
