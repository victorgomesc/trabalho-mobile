import { View, Text, StyleSheet } from 'react-native';
import { colors, cardStyle } from '../../theme/theme';
export default function SummaryCard({ label, value, valueColor = colors.text }) {
  return <View style={styles.card}>
    <Text style={styles.label}>{label}</Text>
    <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
  </View>;
}
const styles = StyleSheet.create({
  card: { ...cardStyle, flex: 1, minWidth: 0, padding: 14, minHeight: 78, justifyContent: 'center', gap: 8 },
  label: { color: colors.textSecondary, fontSize: 10, fontWeight: '600' },
  value: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
