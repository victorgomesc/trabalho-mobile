import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'investflow.session.jwt';
// No navegador, manter apenas em memória: recarregar exige novo login.
let webToken = null;
export async function getToken() {
  return Platform.OS === 'web' ? webToken : SecureStore.getItemAsync(KEY);
}
export async function saveToken(token) {
  if (Platform.OS === 'web') { webToken = token; return; }
  await SecureStore.setItemAsync(KEY, token);
}
export async function removeToken() {
  if (Platform.OS === 'web') { webToken = null; return; }
  await SecureStore.deleteItemAsync(KEY);
}
