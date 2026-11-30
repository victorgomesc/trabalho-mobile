import { View, Text, StyleSheet } from 'react-native';
import Icon from '../common/Icon';
import { colors } from '../../theme/theme';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
export default function TransactionCard({ transaction, last }) {
  const buy = transaction.type === 'BUY';
  const color = buy ? colors.success : colors.error;
  return <View style={[styles.row, !last && styles.divider]}>
    <View style={[styles.icon, { backgroundColor: buy ? colors.successLight : colors.errorLight }]}><Icon name={buy ? 'up' : 'down'} size={17} color={color} /></View>
    <View style={styles.info}>
      <Text style={styles.symbol}>{transaction.symbol} <Text style={styles.name}>· {transaction.name}</Text></Text>
      <Text style={styles.meta}>{formatNumber(transaction.quantity)} un. · {formatDate(transaction.date)}</Text>
    </View>
    <View style={styles.total}>
      <Text style={styles.amount}>{formatCurrency(transaction.total)}</Text>
      <Text style={[styles.type, { color }]}>{buy ? 'COMPRA' : 'VENDA'}</Text>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { width: 35, height: 35, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 5 }, total: { alignItems: 'flex-end', maxWidth: '40%', gap: 4 },
  symbol: { color: colors.text, fontSize: 13, fontWeight: '700' }, name: { color: colors.textSecondary, fontWeight: '400', fontSize: 12 },
  meta: { color: colors.textSecondary, fontSize: 11 }, amount: { color: colors.text, fontSize: 13, fontWeight: '700', textAlign: 'right' },
  type: { fontSize: 10, fontWeight: '700' },
});
