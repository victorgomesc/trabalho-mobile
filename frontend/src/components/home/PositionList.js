import { View, Text, Pressable, StyleSheet } from 'react-native';
import PositionCard from './PositionCard';
import Icon from '../common/Icon';
import { colors, cardStyle } from '../../theme/theme';
export default function PositionList({ positions, onViewPortfolio }) {
  return <View style={styles.section}>
    <Text style={styles.title} accessibilityRole="header">Principais posições</Text>
    {positions.length ? positions.slice(0, 4).map(p => <PositionCard key={p.id} position={p} />) : <View style={styles.empty}><Text style={styles.emptyText}>Sua carteira ainda não possui ativos.</Text></View>}
    <Pressable accessibilityRole="button" onPress={onViewPortfolio} style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}>
      <Text style={styles.buttonText}>Ver carteira completa</Text><Icon name="right" size={17} />
    </Pressable>
  </View>;
}
const styles = StyleSheet.create({
  section: { gap: 12 }, title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  empty: { ...cardStyle, padding: 20 }, emptyText: { color: colors.textSecondary },
  button: { backgroundColor: colors.secondary, borderRadius: 14, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, gap: 6 },
  buttonText: { color: colors.text, fontSize: 15, fontWeight: '700' },
});
