import { firebase, getToken, initializeAppCheck } from '@react-native-firebase/app-check';
import type { FirebaseAppCheckTypes } from '@react-native-firebase/app-check';

let instance: Promise<FirebaseAppCheckTypes.Module> | null = null;

function init(): Promise<FirebaseAppCheckTypes.Module> {
  const provider = firebase.appCheck().newReactNativeFirebaseAppCheckProvider();
  provider.configure({
    android: {
      provider: __DEV__ ? 'debug' : 'playIntegrity',
    },
    apple: {
      provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback',
    },
  });
  return initializeAppCheck(undefined, {
    provider,
    isTokenAutoRefreshEnabled: true,
  });
}

export async function getAppCheckToken(): Promise<string | null> {
  try {
    instance ??= init();
    const { token } = await getToken(await instance);
    return token || null;
  } catch {
    instance = null;
    return null;
  }
}
