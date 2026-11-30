import { useState, useRef } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet, Keyboard } from 'react-native';
import AuthInput from './AuthInput';
import { colors } from '../../theme/theme';

export default function LoginForm({ onLogin, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const pending = useRef(false);
  function change(field, value, setter) {
    setter(value);
    setErrors(old => ({ ...old, [field]: undefined, general: undefined }));
  }
  async function submit() {
    if (pending.current) return;
    const next = {};
    const normalizedEmail = email.trim();
    if (!normalizedEmail) next.email = 'Informe seu e-mail.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) next.email = 'Informe um e-mail válido.';
    if (!password) next.password = 'Informe sua senha.';
    setErrors(next);
    if (Object.keys(next).length) return;
    pending.current = true;
    setLoading(true);
    Keyboard.dismiss();
    try { await onLogin({ email: normalizedEmail, password }); }
    catch (error) { setErrors({ general: error?.message || 'Não foi possível entrar. Tente novamente.' }); }
    finally { pending.current = false; setLoading(false); }
  }
  return (
    <View style={styles.form}>
      <AuthInput label="E-mail" value={email} onChangeText={v => change('email', v, setEmail)} error={errors.email}
        placeholder="seuemail@gmail.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" editable={!loading} />
      <AuthInput label="Senha" value={password} onChangeText={v => change('password', v, setPassword)} error={errors.password}
        placeholder="Digite sua senha" password autoCapitalize="none" autoCorrect={false} autoComplete="current-password" returnKeyType="go" onSubmitEditing={submit} editable={!loading} />
      {!!errors.general && <Text accessibilityRole="alert" style={styles.error}>{errors.general}</Text>}
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: loading, busy: loading }} disabled={loading} onPress={submit}
        style={({ pressed }) => [styles.button, (pressed || loading) && styles.dim]}>
        {loading ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.buttonText}>Entrar</Text>}
      </Pressable>
      <View style={styles.registerRow}>
        <Text style={styles.hint}>Ainda não possui uma conta?</Text>
        <Pressable accessibilityRole="button" onPress={onRegister} disabled={loading} style={styles.register}>
          <Text style={styles.link}>Criar conta</Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  form: { gap: 16 }, button: { minHeight: 50, backgroundColor: colors.secondary, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: '700', color: colors.primary }, dim: { opacity: 0.7 },
  error: { color: colors.error, fontSize: 13 }, registerRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 4, columnGap: 4 },
  hint: { color: colors.textSecondary, fontSize: 13 }, register: { minHeight: 44, justifyContent: 'center' }, link: { color: colors.primary, fontSize: 13, fontWeight: '700' },
});
