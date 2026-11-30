import { useMemo, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import BalanceCard from '../components/home/BalanceCard';
import PortfolioSummary from '../components/home/PortfolioSummary';
import PortfolioChart from '../components/home/PortfolioChart';
import PositionList from '../components/home/PositionList';
import RecentTransactions from '../components/home/RecentTransactions';
import useHome from '../hooks/useHome';
import { buildHomeSummary } from '../utils/homeAdapter';
import { colors } from '../theme/theme';

export default function HomeScreen({ token, onSessionExpired, onNavigate, showBottomNavigation = true }) {
  const { data, loading, refreshing, error, reload, refresh } = useHome(token, onSessionExpired);
  const scroll = useRef(null);
  const summary = useMemo(() => buildHomeSummary(data), [data]);
  const firstName = data?.user?.name?.trim().split(/\s+/)[0];
  function navigate(route) {
    if (route === 'Home') scroll.current?.scrollTo({ y: 0, animated: true });
    else onNavigate?.(route);
  }
  return <View style={styles.root}>
    <SafeAreaView edges={['top', 'left', 'right', ...(showBottomNavigation ? [] : ['bottom'])]} style={styles.safe}>
      <Header name={data?.user?.name ?? ''} />
      {loading && !data ? <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.subtitle}>Carregando carteira...</Text></View> : !data ? <View style={styles.center}>
        <Text style={styles.error} accessibilityRole="alert">{error || 'Dados indisponíveis.'}</Text>
        <Pressable accessibilityRole="button" onPress={reload} style={styles.retry}><Text style={styles.retryText}>Tentar novamente</Text></Pressable>
      </View> : <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />}>
        <View style={styles.greeting}>
          <Text style={styles.title} accessibilityRole="header">Olá{firstName ? `, ${firstName}` : ''}! 👋</Text>
          <Text style={styles.subtitle}>Acompanhe o resumo da sua carteira.</Text>
        </View>
        {error && <View style={styles.errorBox}><Text style={styles.error} accessibilityRole="alert">{error}</Text><Pressable accessibilityRole="button" onPress={reload} style={styles.retry}><Text style={styles.retryText}>Tentar novamente</Text></Pressable></View>}
        <BalanceCard balance={data.balance} />
        <PortfolioSummary summary={summary} />
        <PortfolioChart distribution={summary.distribution} />
        <PositionList positions={summary.positions} onViewPortfolio={() => navigate('Portfolio')} />
        <RecentTransactions transactions={data.transactions} />
      </ScrollView>}
    </SafeAreaView>
    {showBottomNavigation && <BottomNavigation onNavigate={navigate} />}
  </View>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background }, safe: { flex: 1 }, scroll: { flex: 1 },
  content: { padding: 18, gap: 18, paddingBottom: 24, width: '100%', maxWidth: 640, alignSelf: 'center' },
  greeting: { gap: 5 }, title: { fontSize: 23, fontWeight: '800', color: colors.text }, subtitle: { fontSize: 14, color: colors.textSecondary },
  center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },
  error: { color: colors.error, textAlign: 'center' }, errorBox: { backgroundColor: colors.errorLight, padding: 14, borderRadius: 12, gap: 10 },
  retry: { backgroundColor: colors.primary, padding: 12, borderRadius: 10, alignItems: 'center', minHeight: 44 }, retryText: { color: colors.white, fontWeight: '700' },
});
