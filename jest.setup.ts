// Silence the native animated helper warning in tests.
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('expo-video', () => ({ useVideoPlayer: () => ({ play: jest.fn(), pause: jest.fn(), currentTime: 0, duration: 0 }), VideoView: () => null }));
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn() }));
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  const C = (p: object) => require('react').createElement(View, p);
  return { __esModule: true, default: C, Svg: C, Path: C, SvgXml: C };
});
