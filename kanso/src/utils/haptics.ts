import { Vibration } from 'react-native';

export const haptics = {
  tap: () => Vibration.vibrate(8),
  tick: () => Vibration.vibrate(20),
  success: () => Vibration.vibrate([0, 35, 70, 45]),
  celebrate: () => Vibration.vibrate([0, 40, 70, 40, 70, 90]),
};
