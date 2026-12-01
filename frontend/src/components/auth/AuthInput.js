import { forwardRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { colors } from '../../theme/theme';

const AuthInput = forwardRef(function AuthInput({ label, error, password = false, ...props }, ref) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputBox, error && styles.invalid]}>
        <TextInput {...props} ref={ref} accessibilityLabel={label} style={styles.input}
          placeholderTextColor={colors.textSecondary} secureTextEntry={password && !visible} />
        {password && <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ocultar senha' : 'Mostrar senha'}
          onPress={() => setVisible(v => !v)} style={styles.toggle}>
          <Text style={styles.toggleText}>{visible ? 'Ocultar' : 'Ver'}</Text>
        </Pressable>}
      </View>
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
});

export default AuthInput;
const styles = StyleSheet.create({
  field: { gap: 7 }, label: { color: colors.text, fontSize: 14, fontWeight: '500' },
  inputBox: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  input: { flex: 1, minHeight: 50, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: colors.text },
  invalid: { borderColor: colors.error }, toggle: { minHeight: 48, minWidth: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  toggleText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' }, error: { color: colors.error, fontSize: 12 },
});
