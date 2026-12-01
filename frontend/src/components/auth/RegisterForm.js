import { useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import AuthInput from './AuthInput';
import { colors } from '../../theme/theme';

export default function RegisterForm({ onRegister, onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const pending = useRef(false);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const confirmInput = useRef(null);

  function change(field, value, setter) {
    setter(value);
    setErrors(old => ({ ...old, [field]: undefined, general: undefined }));
  }

  async function submit() {
    if (pending.current) return;
    const normalizedName = name.trim();
    const normalizedEmail = email.trim();
    const next = {};

    if (normalizedName.length < 3) next.name = 'O nome deve possuir pelo menos 3 caracteres.';
    else if (normalizedName.length > 100) next.name = 'O nome deve possuir no máximo 100 caracteres.';
    if (!normalizedEmail) next.email = 'Informe seu e-mail.';
    else if (normalizedEmail.length > 150) next.email = 'O e-mail deve possuir no máximo 150 caracteres.';
    else if (!/^(?!\.)(?!.*\.\.)([a-z0-9_'+\-.]*)[a-z0-9_+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i.test(normalizedEmail)) next.email = 'E-mail inválido.';
    if (password.length < 6) next.password = 'A senha deve possuir pelo menos 6 caracteres.';
    else if (password.length > 72) next.password = 'A senha deve possuir no máximo 72 caracteres.';
    if (!confirmPassword) next.confirmPassword = 'Confirme sua senha.';
    else if (password !== confirmPassword) next.confirmPassword = 'As senhas não coincidem.';

    setErrors(next);
    if (Object.keys(next).length) return;
    pending.current = true;
    setLoading(true);
    Keyboard.dismiss();
    try {
      await onRegister({ name: normalizedName, email: normalizedEmail, password });
    } catch (error) {
      setErrors({ general: error?.message || 'Não foi possível criar sua conta. Tente novamente.' });
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return (
    <View style={styles.form}>
      <AuthInput
        label="Nome completo"
        value={name}
        onChangeText={value => change('name', value, setName)}
        error={errors.name}
        placeholder="Como podemos te chamar?"
        autoCapitalize="words"
        autoCorrect={false}
        autoComplete="name"
        returnKeyType="next"
        onSubmitEditing={() => emailInput.current?.focus()}
        editable={!loading}
      />
      <AuthInput
        ref={emailInput}
        label="E-mail"
        value={email}
        onChangeText={value => change('email', value, setEmail)}
        error={errors.email}
        placeholder="seuemail@gmail.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        returnKeyType="next"
        onSubmitEditing={() => passwordInput.current?.focus()}
        editable={!loading}
      />
      <AuthInput
        ref={passwordInput}
        label="Senha"
        value={password}
        onChangeText={value => change('password', value, setPassword)}
        error={errors.password}
        placeholder="Mínimo de 6 caracteres"
        password
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        returnKeyType="next"
        onSubmitEditing={() => confirmInput.current?.focus()}
        editable={!loading}
      />
      <AuthInput
        ref={confirmInput}
        label="Confirmar senha"
        value={confirmPassword}
        onChangeText={value => change('confirmPassword', value, setConfirmPassword)}
        error={errors.confirmPassword}
        placeholder="Digite sua senha novamente"
        password
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={submit}
        editable={!loading}
      />
      {!!errors.general && <Text accessibilityRole="alert" style={styles.error}>{errors.general}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: loading, busy: loading }}
        disabled={loading}
        onPress={submit}
        style={({ pressed }) => [styles.button, (pressed || loading) && styles.dim]}
      >
        {loading ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.buttonText}>Criar conta</Text>}
      </Pressable>
      <View style={styles.loginRow}>
        <Text style={styles.hint}>Já possui uma conta?</Text>
        <Pressable accessibilityRole="button" onPress={onLogin} disabled={loading} style={styles.login}>
          <Text style={styles.link}>Entrar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 14 },
  button: { minHeight: 50, backgroundColor: colors.secondary, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  buttonText: { fontSize: 15, fontWeight: '700', color: colors.primary },
  dim: { opacity: 0.7 },
  error: { color: colors.error, fontSize: 13 },
  loginRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 2, columnGap: 4 },
  hint: { color: colors.textSecondary, fontSize: 13 },
  login: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  link: { color: colors.primary, fontSize: 13, fontWeight: '700' },
});
