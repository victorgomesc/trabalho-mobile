import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import { login, getProfile } from '../services/authService';
import { getToken, saveToken, removeToken } from '../services/tokenService';
import { apiErrorMessage } from '../services/api';
import { colors } from '../theme/theme';

export default function AppNavigator() {
  const [session, setSession] = useState(null);
  const [starting, setStarting] = useState(true);
  const [startError, setStartError] = useState(null);
  const attempt = useRef(0);
  const ending = useRef(false);
  const restore = useCallback(async () => {
    if (ending.current) return;
    const id = ++attempt.current;
    setStarting(true); setStartError(null);
    try {
      const token = await getToken();
      if (id !== attempt.current) return;
      if (!token) { setSession(null); return; }
      const user = await getProfile(token);
      if (id === attempt.current) setSession({ token, user });
    } catch (error) {
      if (id !== attempt.current) return;
      if (error?.response?.status === 401) {
        try { await removeToken(); setSession(null); }
        catch { setStartError('Não foi possível limpar a sessão. Tente novamente.'); }
      } else setStartError(apiErrorMessage(error, 'Não foi possível restaurar a sessão.'));
    } finally { if (id === attempt.current) setStarting(false); }
  }, []);
  useEffect(() => { restore(); return () => { attempt.current += 1; }; }, [restore]);

  async function handleLogin(credentials) {
    const result = await login(credentials);
    await saveToken(result.token);
    setSession(result);
  }
  const logout = useCallback(async (expired = false) => {
    if (ending.current) return;
    ending.current = true;
    attempt.current += 1;
    try {
      await removeToken();
      setSession(null); setStartError(null);
      if (expired) Alert.alert('Sessão expirada', 'Entre novamente para continuar.');
    } catch {
      // Não informar sucesso quando o token ainda pode estar no armazenamento.
      setSession(null);
      setStartError('Não foi possível apagar o token salvo. Use Limpar sessão para tentar novamente.');
    } finally { ending.current = false; setStarting(false); }
  }, []);
  const onSessionExpired = useCallback(() => { void logout(true); }, [logout]);
  function handleNavigate(route) {
    if (route === 'Logout') { void logout(); return; }
    if (route === 'Home') return;
    Alert.alert(route === 'Assets' ? 'Ativos' : 'Carteira', 'Esta tela será integrada quando estiver disponível.');
  }
  if (starting || startError) return <SafeAreaView style={styles.center}>
    {starting ? <ActivityIndicator size="large" color={colors.primary} /> : <>
      <Text accessibilityRole="alert" style={styles.error}>{startError}</Text>
      <Pressable style={styles.button} onPress={restore}><Text style={styles.buttonText}>Tentar novamente</Text></Pressable>
      <Pressable style={styles.button} onPress={() => logout()}><Text style={styles.buttonText}>Limpar sessão</Text></Pressable>
    </>}
  </SafeAreaView>;
  if (!session) return <LoginScreen onLogin={handleLogin} onRegister={() => Alert.alert('Criar conta', 'A tela de cadastro ainda será integrada.')} />;
  return <HomeScreen key={session.user.id} token={session.token} onSessionExpired={onSessionExpired} onNavigate={handleNavigate} />;
}
const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  error: { color: colors.error, textAlign: 'center' },
  button: { backgroundColor: colors.primary, padding: 14, borderRadius: 10 }, buttonText: { color: colors.white, fontWeight: '700' },
});
