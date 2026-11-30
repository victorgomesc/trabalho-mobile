import { View, Text, StyleSheet } from 'react-native';
import { colors, cardStyle } from '../../theme/theme';
import { formatCurrency, formatSignedCurrency, formatNumber } from '../../utils/formatters';
export default function PositionCard({ position }) {
  const profitColor = position.profit < 0 ? colors.error : position.profit > 0 ? colors.success : colors.text;
  return <View style={styles.card}>
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={styles.tags}>
          <Text style={[styles.tag, styles.symbol]}>{position.symbol}</Text>
          <Text style={[styles.tag, position.type === 'ETF' && { backgroundColor: colors.etf }]}>{position.type}</Text>
        </View>
        <Text style={styles.name}>{position.name}</Text>
        <Text style={styles.muted}>{formatNumber(position.quantity)} unidades</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.muted}>Valor atual</Text>
        <Text style={styles.value}>{formatCurrency(position.currentValue)}</Text>
      </View>
    </View>
    <View style={[styles.row, styles.footer]}>
      <View style={styles.left}>
        <Text style={styles.muted}>Preço médio</Text>
        <Text style={styles.value}>{formatCurrency(position.averagePrice)}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.muted}>Lucro</Text>
        <Text style={[styles.value, { color: profitColor }]}>{formatSignedCurrency(position.profit)}</Text>
      </View>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  card: { ...cardStyle, padding: 16, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  left: { flex: 1, gap: 5 }, right: { flexShrink: 1, maxWidth: '53%', alignItems: 'flex-end', gap: 5 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: colors.tag, color: colors.text, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, fontSize: 11 },
  symbol: { fontWeight: '800' }, name: { color: colors.text, fontSize: 14, fontWeight: '500' },
  muted: { color: colors.textSecondary, fontSize: 12 },
  value: { color: colors.text, fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'], textAlign: 'right' },
  footer: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
});
