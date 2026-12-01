import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme/theme';
export default function Header({ name = '', title = '', compact = false }) {
  return <View style={[styles.container, title && !compact && styles.titleHeader, compact && styles.compactHeader]}>
    {title ? (
      <Text style={[styles.pageTitle, compact && styles.compactTitle]} accessibilityRole="header">{title}</Text>
    ) : (
      <View style={styles.brand}>
        <View style={styles.logo}><Text style={styles.logoText}>IF</Text></View>
        <Text style={styles.title}>InvestFlow</Text>
      </View>
    )}
    <View style={styles.avatar} accessible accessibilityLabel={name ? `Usuário: ${name}` : 'Usuário'}>
      <Text style={styles.initial}>{name.trim().charAt(0).toUpperCase() || '?'}</Text>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background },
  titleHeader: { borderBottomWidth: 0, paddingTop: 14, paddingBottom: 8 },
  compactHeader: { paddingHorizontal: 20, paddingVertical: 15 },
  pageTitle: { color: colors.text, fontSize: 22, fontWeight: '800' },
  compactTitle: { fontSize: 17 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  logo: { width: 32, height: 32, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: colors.secondary, fontSize: 12, fontWeight: '800' },
  title: { color: colors.text, fontSize: 17, fontWeight: '800' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' },
  initial: { color: colors.primary, fontSize: 15, fontWeight: '700' },
});
