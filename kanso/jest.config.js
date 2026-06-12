module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?react-native|@react-native(-community)?|@react-native-firebase)',
  ],
  setupFiles: ['<rootDir>/jest.setup.js'],
};
