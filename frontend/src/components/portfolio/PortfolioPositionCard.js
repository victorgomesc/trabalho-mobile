import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { cardStyle, colors, borderRadius } from '../../theme/theme';
import { formatCurrency, formatNumber, formatSignedCurrency } from '../../utils/formatters';
import Icon from '../common/Icon';

function Metric({ label, value }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.caption}>{label}</Text>
      <Text style={styles.amount}>{formatCurrency(value)}</Text>
    </View>
  );
}

export default function PortfolioPositionCard({ position, onMenuPress }) {
  const { ticker, assetName, quantity, averagePrice, currentPrice, investedValue, currentValue, profitLoss } = position;
  const result = profitLoss > 0 ? 'Lucro' : profitLoss < 0 ? 'Prejuízo' : 'Resultado';
  const resultColor = profitLoss > 0 ? colors.success : profitLoss < 0 ? colors.error : colors.text;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.identity}>
          <Text style={styles.ticker}>{ticker}</Text>
          <Text style={styles.name}>{assetName}</Text>
          <Text style={styles.caption}>{formatNumber(quantity)} {quantity === 1 ? 'unidade' : 'unidades'}</Text>
        </View>
        {onMenuPress && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Opções de ${ticker}`}
            onPress={() => onMenuPress(position)}
            style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
          >
            <Icon name="moreVertical" size={15} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
      <View style={styles.metrics}>
        <View style={styles.column}>
          <Metric label="Preço médio" value={averagePrice} />
          <Metric label="Valor investido" value={investedValue} />
        </View>
        <View style={styles.column}>
          <Metric label="Preço atual" value={currentPrice} />
          <Metric label="Valor atual" value={currentValue} />
        </View>
      </View>
      <Text style={[styles.amount, styles.result, { color: resultColor }]}>
        {result}: {formatSignedCurrency(profitLoss)}
      </Text>
    </View>
  );
}

const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const styles = StyleSheet.create({
  card: { ...cardStyle, padding: 16, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  identity: { flex: 1, alignItems: 'flex-start', gap: 4 },
  ticker: { alignSelf: 'flex-start', color: colors.text, fontFamily: mono, fontSize: 14, lineHeight: 18, fontWeight: '700', backgroundColor: colors.tag, paddingHorizontal: 8, paddingVertical: 3, borderRadius: borderRadius.sm },
  name: { color: colors.text, fontSize: 14, lineHeight: 19 },
  caption: { color: colors.textSecondary, fontSize: 12, lineHeight: 16 },
  menuButton: { width: 44, height: 44, marginTop: -6, marginRight: -6, borderRadius: borderRadius.sm, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: colors.tag },
  metrics: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  column: { flex: 1, gap: 8 },
  metric: { gap: 2 },
  amount: { color: colors.text, fontFamily: mono, fontSize: 13, fontWeight: '700', lineHeight: 18 },
  result: { fontSize: 14, lineHeight: 20 },
});
