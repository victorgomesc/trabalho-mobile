import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from '../common/Icon';
import { colors, cardStyle } from '../../theme/theme';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AssetCard({ asset, onMenuPress }) {
  const price = Number(asset.currentPrice ?? 0);
  const isEtf = String(asset.type ?? '').trim().toUpperCase() === 'ETF';

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.tags}>
          <Text style={[styles.tag, styles.ticker]}>{asset.ticker}</Text>
          <Text style={[styles.tag, styles.typeTag, isEtf && styles.etfTag]}>
            {asset.type}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Opções para ${asset.ticker}`}
          hitSlop={10}
          onPress={() => onMenuPress?.(asset)}
          style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
        >
          <Icon name="moreVertical" size={18} color={colors.textSecondary} />
        </Pressable>
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {asset.name}
      </Text>

      <View style={styles.bottomRow}>
        <View style={styles.priceGroup}>
          <Text style={styles.label}>Preço atual</Text>
          <Text style={styles.price}>{formatCurrency(price)}</Text>
        </View>
        <Text style={styles.updatedAt}>
          Atualizado {formatDate(asset.updatedAt)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  tag: {
    backgroundColor: colors.tag,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    overflow: 'hidden',
  },
  ticker: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 14,
  },
  typeTag: {
    color: colors.text,
    fontWeight: '500',
  },
  etfTag: {
    backgroundColor: colors.etf,
  },
  menuButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  name: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
    marginTop: 2,
  },
  priceGroup: {
    gap: 3,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  price: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  updatedAt: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'right',
  },
});
