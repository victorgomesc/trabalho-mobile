import { View, StyleSheet, useWindowDimensions } from 'react-native';
import SummaryCard from './SummaryCard';
import { colors } from '../../theme/theme';
import { formatCurrency, formatSignedCurrency } from '../../utils/formatters';
export default function PortfolioSummary({ summary }) {
  const { width, fontScale } = useWindowDimensions();
  const narrow = width < 340 || fontScale > 1.45;
  const cards = [
    { label: 'TOTAL INVESTIDO', value: formatCurrency(summary.invested) },
    { label: 'VALOR ATUAL', value: formatCurrency(summary.currentValue) },
    { label: 'LUCRO', value: formatSignedCurrency(summary.profit), valueColor: summary.profit < 0 ? colors.error : summary.profit > 0 ? colors.success : colors.text },
    { label: 'Nº DE ATIVOS', value: String(summary.count) },
  ];
  if (narrow) return <View style={styles.grid}>{cards.map(c => <SummaryCard key={c.label} {...c} />)}</View>;
  return <View style={styles.grid}>
    <View style={styles.row}>{cards.slice(0, 2).map(c => <SummaryCard key={c.label} {...c} />)}</View>
    <View style={styles.row}>{cards.slice(2).map(c => <SummaryCard key={c.label} {...c} />)}</View>
  </View>;
}
const styles = StyleSheet.create({ grid: { gap: 12 }, row: { flexDirection: 'row', gap: 12 } });
