import { useState } from 'react';
import { Alert } from 'react-native';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import { login } from '../services/authService';

// Navegação local temporária, compatível com o pacote original da Home.
export default function AppNavigator() {
  const [session, setSession] = useState(null);
  async function handleLogin(credentials) {
    const result = await login(credentials);
    setSession(result);
  }
  function handleNavigate(route) {
    if (route === 'Logout') {
      setSession(null);
      return;
    }
    if (route === 'Home') return;
    const title = route === 'Assets' ? 'Ativos' : 'Carteira';
    Alert.alert(title, 'Esta tela será integrada ao aplicativo quando estiver disponível.');
  }
  if (!session) return <LoginScreen onLogin={handleLogin} onRegister={() => Alert.alert('Criar conta', 'A tela de cadastro ainda será integrada.')} />;
  return <HomeScreen onNavigate={handleNavigate} />;
}
