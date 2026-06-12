jest.mock('@react-native-firebase/app-check', () => ({
  firebase: {
    appCheck: () => ({
      newReactNativeFirebaseAppCheckProvider: () => ({ configure: jest.fn() }),
    }),
  },
  initializeAppCheck: jest.fn(() => Promise.resolve({})),
  getToken: jest.fn(() => Promise.resolve({ token: 'test-app-check-token' })),
}));
