import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors, cardStyle } from '../../theme/theme';
const palette = [colors.primary, colors.secondary, '#8174C5', '#2BAE99', '#F2A65A', '#64748B'];
const radius = 57;
const circumference = 2 * Math.PI * radius;
export default function PortfolioChart({ distribution }) {
  let offset = 0;
  return <View style={styles.card}>
    <Text style={styles.title} accessibilityRole="header">Distribuição da carteira</Text>
    {distribution.length === 0 ? <Text style={styles.empty}>Nenhum investimento para exibir.</Text> : <>
      <View style={styles.chart} accessible accessibilityLabel={distribution.map(d => `${d.label}: ${Math.round(d.percentage)}%`).join(', ')}>
        <Svg width={160} height={160} viewBox="0 0 160 160" accessible={false}>
          <G rotation={-90} origin="80, 80">
            <Circle cx={80} cy={80} r={radius} fill="none" stroke={colors.border} strokeWidth={22} />
            {distribution.map((d, index) => {
              const length = circumference * d.percentage / 100;
              const gap = distribution.length > 1 ? Math.min(4, length * 0.4) : 0;
              const start = offset;
              offset += length;
              return <Circle key={d.label} cx={80} cy={80} r={radius} fill="none" stroke={palette[index % palette.length]} strokeWidth={22} strokeDasharray={gap === 0 && d.percentage >= 99.999 ? undefined : [Math.max(0, length - gap), circumference]} strokeDashoffset={-start} />;
            })}
          </G>
        </Svg>
      </View>
      <View style={styles.legend}>
        {distribution.map((d, i) => <View key={d.label} style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: palette[i % palette.length] }]} />
          <Text style={styles.legendText}>{d.label}</Text>
          <Text style={styles.percent}>{Math.round(d.percentage)}%</Text>
        </View>)}
      </View>
    </>}
  </View>;
}
const styles = StyleSheet.create({
  card: { ...cardStyle, borderRadius: 22, padding: 20, gap: 12 },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  chart: { alignItems: 'center' }, legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 4, borderWidth: 1, borderColor: colors.border },
  legendText: { color: colors.text, fontSize: 12 }, percent: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  empty: { color: colors.textSecondary, textAlign: 'center', paddingVertical: 24 },
});
