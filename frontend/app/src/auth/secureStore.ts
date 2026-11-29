import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'vyapar_access_token';
const REFRESH_KEY = 'vyapar_refresh_token';

export async function saveTokens(access: string | null, refresh: string | null) {
  if (access) await SecureStore.setItemAsync(ACCESS_KEY, access);
  else await SecureStore.deleteItemAsync(ACCESS_KEY);

  if (refresh) await SecureStore.setItemAsync(REFRESH_KEY, refresh);
  else await SecureStore.deleteItemAsync(REFRESH_KEY);
}

export async function getAccessToken() {
  return SecureStore.getItemAsync(ACCESS_KEY);
}

export async function getRefreshToken() {
  return SecureStore.getItemAsync(REFRESH_KEY);
}
