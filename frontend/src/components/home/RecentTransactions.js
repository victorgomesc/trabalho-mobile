import { View, Text, StyleSheet } from 'react-native';
import TransactionCard from './TransactionCard';
import { colors, cardStyle } from '../../theme/theme';
export default function RecentTransactions({ transactions }) {
  const recent = [...(transactions ?? [])].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  return <View style={styles.section}>
    <Text style={styles.title} accessibilityRole="header">Transações recentes</Text>
    <View style={styles.card}>
      {recent.length ? recent.map((t, i) => <TransactionCard key={t.id} transaction={t} last={i === recent.length - 1} />) : <Text style={styles.empty}>{transactions == null ? 'Histórico de transações ainda não disponibilizado pela API.' : 'Nenhuma transação recente.'}</Text>}
    </View>
  </View>;
}
const styles = StyleSheet.create({
  section: { gap: 12 }, title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  card: { ...cardStyle }, empty: { color: colors.textSecondary, padding: 20 },
});
