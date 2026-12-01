import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RegisterForm from '../components/auth/RegisterForm';
import { colors } from '../theme/theme';

export default function RegisterScreen({ onRegister, onLogin }) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.main}>
            <View style={styles.header}>
              <View style={styles.logo}><Text style={styles.logoText}>IF</Text></View>
              <Text accessibilityRole="header" style={styles.title}>Crie sua conta</Text>
              <Text style={styles.subtitle}>Comece a acompanhar seus investimentos com o InvestFlow.</Text>
            </View>
            <RegisterForm onRegister={onRegister} onLogin={onLogin} />
          </View>
          <Text style={styles.footer}>© 2026 InvestFlow</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 22, paddingVertical: 18, alignItems: 'center' },
  main: { flexGrow: 1, width: '100%', maxWidth: 420, justifyContent: 'center', paddingVertical: 18, gap: 24 },
  header: { alignItems: 'center', gap: 10 },
  logo: { width: 62, height: 62, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 8, elevation: 4, shadowColor: colors.primary, shadowOpacity: 0.15, shadowRadius: 7, shadowOffset: { width: 0, height: 5 } },
  logoText: { color: colors.secondary, fontSize: 23, fontWeight: '800' },
  title: { color: colors.text, fontSize: 25, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  footer: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', paddingTop: 12 },
});
