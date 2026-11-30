import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from './Icon';
import { colors } from '../../theme/theme';
const items = [
  { key: 'Home', label: 'Home', icon: 'home' },
  { key: 'Assets', label: 'Ativos', icon: 'trend' },
  { key: 'Portfolio', label: 'Carteira', icon: 'wallet' },
  { key: 'Logout', label: 'Sair', icon: 'logout' },
];
export default function BottomNavigation({ active = 'Home', onNavigate }) {
  return <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safe}>
    <View style={styles.row}>
      {items.map((item) => {
        const selected = active === item.key;
        const color = selected ? colors.secondary : colors.mutedOnDark;
        return <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ selected }} accessibilityLabel={item.label} onPress={() => onNavigate(item.key)} style={({ pressed }) => [styles.item, pressed && { opacity: 0.65 }]}>
          <Icon name={item.icon} color={color} />
          <Text style={[styles.label, { color, fontWeight: selected ? '700' : '500' }]}>{item.label}</Text>
        </Pressable>;
      })}
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { backgroundColor: colors.primary },
  row: { flexDirection: 'row', paddingTop: 6, paddingBottom: 4 },
  item: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { fontSize: 11, textAlign: 'center' },
});
