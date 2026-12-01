import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoginForm from '../components/auth/LoginForm';
import { colors } from '../theme/theme';

export default function LoginScreen({ notice, noticeType, onLogin, onRegister }) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.main}>
            <View style={styles.header}>
              <View style={styles.logo}><Text style={styles.logoText}>IF</Text></View>
              <Text accessibilityRole="header" style={styles.title}>Bem-vindo de volta</Text>
              <Text style={styles.subtitle}>Entre na sua conta para acessar sua carteira.</Text>
            </View>
            {notice && <Text accessibilityRole="alert" style={[styles.notice, noticeType === 'success' && styles.successNotice]}>{notice}</Text>}
            <LoginForm onLogin={onLogin} onRegister={onRegister} />
          </View>
          <Text style={styles.footer}>© 2026 InvestFlow</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 22, paddingVertical: 18, alignItems: 'center' },
  main: { flexGrow: 1, width: '100%', maxWidth: 420, justifyContent: 'center', paddingVertical: 24, gap: 36 },
  header: { alignItems: 'center', gap: 10 },
  logo: { width: 62, height: 62, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14, elevation: 4, shadowColor: colors.primary, shadowOpacity: 0.15, shadowRadius: 7, shadowOffset: { width: 0, height: 5 } },
  logoText: { color: colors.secondary, fontSize: 23, fontWeight: '800' },
  title: { color: colors.text, fontSize: 25, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  notice: { color: colors.error, fontSize: 14, textAlign: 'center' },
  successNotice: { color: colors.success },
  footer: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', paddingTop: 12 },
});
