import { View, Text, StyleSheet } from 'react-native';
import { colors, borderRadius } from '../../theme/theme';
import { formatCurrency } from '../../utils/formatters';
export default function BalanceCard({ balance }) {
  return <View style={styles.card}>
    <Text style={styles.label}>SALDO DISPONÍVEL</Text>
    <Text style={styles.amount}>{formatCurrency(balance)}</Text>
    <Text style={styles.subtitle}>saldo em conta</Text>
  </View>;
}
const styles = StyleSheet.create({
  card: { backgroundColor: colors.primary, borderRadius: borderRadius.xl, padding: 20, gap: 10 },
  label: { color: colors.mutedOnDark, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  amount: { color: colors.white, fontSize: 32, fontWeight: '800', fontVariant: ['tabular-nums'] },
  subtitle: { color: colors.mutedOnDark, fontSize: 12 },
});
