import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Vyapar Voice',
  slug: 'vyapar-voice',
  version: '0.1.0',
  orientation: 'portrait',
  scheme: 'vyaparvoice',
  userInterfaceStyle: 'light',
  android: {
    package: 'com.vyaparvoice.app',
    permissions: ['android.permission.RECORD_AUDIO'],
  },
  plugins: ['expo-router', 'expo-secure-store', 'expo-audio'],
  extra: {
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:4000/api/v1',
  },
};

export default config;
