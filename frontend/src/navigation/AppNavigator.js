import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import AssetsScreen from '../screens/AssetsScreen';
import PortfolioScreen from '../screens/PortfolioScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import { login, register, getProfile, logoutOnServer } from '../services/authService';
import { getToken, saveToken, removeToken } from '../services/tokenService';
import { apiErrorMessage, usesCookieSession } from '../services/api';
import { colors } from '../theme/theme';

export default function AppNavigator() {
  const [session, setSession] = useState(null);
  const [starting, setStarting] = useState(true);
  const [startError, setStartError] = useState(null);
  const [sessionNotice, setSessionNotice] = useState(null);
  const [authScreen, setAuthScreen] = useState('login');
  const [activeScreen, setActiveScreen] = useState('Home');
  const [retryLogout, setRetryLogout] = useState(null);
  const attempt = useRef(0);
  const ending = useRef(false);
  const restore = useCallback(async () => {
    if (ending.current) return;
    const id = ++attempt.current;
    setStarting(true); setStartError(null);
    try {
      const token = await getToken();
      if (id !== attempt.current) return;
      if (!token && !usesCookieSession) { setSession(null); return; }
      const user = await getProfile(token);
      if (id === attempt.current) setSession({ token, user });
    } catch (error) {
      if (id !== attempt.current) return;
      if (error?.response?.status === 401) {
        try {
          await removeToken();
          if (id === attempt.current) setSession(null);
        } catch {
          if (id === attempt.current) setStartError('Não foi possível limpar a sessão. Tente novamente.');
        }
      } else setStartError(apiErrorMessage(error, 'Não foi possível restaurar a sessão.'));
    } finally { if (id === attempt.current) setStarting(false); }
  }, []);
  useEffect(() => { restore(); return () => { attempt.current += 1; }; }, [restore]);

  async function handleLogin(credentials) {
    const result = await login(credentials);
    if (result.token) {
      try {
        await saveToken(result.token);
      } catch {
        throw new Error('Não foi possível salvar a sessão neste dispositivo. Tente novamente.');
      }
    }
    setSessionNotice(null);
    setActiveScreen('Home');
    setSession(result);
  }
  async function handleRegister(details) {
    await register(details);
    await handleLogin(details);
  }
  const logout = useCallback(async (
    /** @type {{ token?: string | null, expired?: boolean, revoked?: boolean }} */
    { token, expired = false, revoked = false } = {},
  ) => {
    if (ending.current) return;
    ending.current = true;
    attempt.current += 1;
    setSession(null);
    setStartError(null);
    setStarting(true);

    try {
      if (!expired && !revoked) {
        token ??= await getToken();
        await logoutOnServer(token);
        revoked = true;
      }
      try {
        await removeToken();
      } catch {
        throw new Error('Não foi possível apagar a sessão salva neste dispositivo.');
      }
      setRetryLogout(null);
      if (expired) setSessionNotice({ message: 'Sua sessão expirou. Entre novamente.', type: 'error' });
    } catch (error) {
      setRetryLogout({ token, expired, revoked });
      setStartError(apiErrorMessage(error, 'Não foi possível encerrar a sessão.'));
    } finally {
      ending.current = false;
      setStarting(false);
    }
  }, []);
  const onSessionExpired = useCallback(() => { void logout({ expired: true }); }, [logout]);
  function handleNavigate(route) {
    if (route === 'Logout') { void logout({ token: session?.token }); return; }
    if (route === 'Home' || route === 'Assets' || route === 'Portfolio') setActiveScreen(route);
  }
  if (starting || startError) return <SafeAreaView style={styles.center}>
    {starting ? <ActivityIndicator size="large" color={colors.primary} /> : <>
      <Text accessibilityRole="alert" style={styles.error}>{startError}</Text>
      {retryLogout ? (
        <Pressable style={styles.button} onPress={() => logout(retryLogout)}>
          <Text style={styles.buttonText}>Tentar sair novamente</Text>
        </Pressable>
      ) : <>
        <Pressable style={styles.button} onPress={restore}><Text style={styles.buttonText}>Tentar novamente</Text></Pressable>
        <Pressable style={styles.button} onPress={() => logout()}><Text style={styles.buttonText}>Limpar sessão</Text></Pressable>
      </>}
    </>}
  </SafeAreaView>;
  if (!session) {
    if (authScreen === 'register') {
      return <RegisterScreen onRegister={handleRegister} onLogin={() => setAuthScreen('login')} />;
    }
    return <LoginScreen
      notice={sessionNotice?.message}
      noticeType={sessionNotice?.type}
      onLogin={handleLogin}
      onRegister={() => { setSessionNotice(null); setAuthScreen('register'); }}
    />;
  }
  if (activeScreen === 'Assets') {
    return <AssetsScreen key={session.user.id} token={session.token} user={session.user} onSessionExpired={onSessionExpired} onNavigate={handleNavigate} />;
  }
  if (activeScreen === 'Portfolio') {
    return <PortfolioScreen key={session.user.id} token={session.token} user={session.user} onSessionExpired={onSessionExpired} onNavigate={handleNavigate} />;
  }
  return <HomeScreen key={session.user.id} token={session.token} onSessionExpired={onSessionExpired} onNavigate={handleNavigate} />;
}
const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  error: { color: colors.error, textAlign: 'center' },
  button: { backgroundColor: colors.primary, padding: 14, borderRadius: 10 }, buttonText: { color: colors.white, fontWeight: '700' },
});
