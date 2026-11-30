import { Alert } from 'react-native';
import HomeScreen from '../screens/HomeScreen';

// Adaptador temporário de navegação. Não implementa telas de outros integrantes.
export default function AppNavigator() {
  function handleNavigate(route) {
    if (route === 'Logout') {
      Alert.alert('Sair', 'O encerramento de sessão será conectado à autenticação da equipe.');
      return;
    }
    const title = route === 'Assets' ? 'Ativos' : 'Carteira';
    Alert.alert(title, 'Esta tela será integrada ao aplicativo quando estiver disponível.');
  }
  return <HomeScreen onNavigate={handleNavigate} />;
}
