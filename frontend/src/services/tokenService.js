import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'investflow.session.jwt';
export async function getToken() {
  return Platform.OS === 'web' ? null : SecureStore.getItemAsync(KEY);
}
export async function saveToken(token) {
  if (Platform.OS !== 'web') await SecureStore.setItemAsync(KEY, token);
}
export async function removeToken() {
  if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(KEY);
}
