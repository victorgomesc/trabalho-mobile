import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavigation from '../components/common/BottomNavigation';
import Header from '../components/common/Header';
import Icon from '../components/common/Icon';
import ItemActionsModal from '../components/common/ItemActionsModal';
import PortfolioPositionCard from '../components/portfolio/PortfolioPositionCard';
import PositionFormModal from '../components/portfolio/PositionFormModal';
import usePortfolio from '../hooks/usePortfolio';
import { borderRadius, cardStyle, colors } from '../theme/theme';
import { formatCurrency, formatSignedCurrency } from '../utils/formatters';

function PortfolioSummary({ summary }) {
  const { currentValue, totalInvested, profitLoss } = summary;
  const result = profitLoss > 0 ? 'Lucro' : profitLoss < 0 ? 'Prejuízo' : 'Resultado';
  const resultColor = profitLoss > 0 ? colors.success : profitLoss < 0 ? colors.error : colors.text;

  return (
    <View style={styles.summary}>
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>VALOR ATUAL</Text>
        <Text style={styles.balanceValue}>{formatCurrency(currentValue)}</Text>
      </View>
      <View style={styles.totals}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>TOTAL INVESTIDO</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalInvested)}</Text>
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>{result.toUpperCase()}</Text>
          <Text style={[styles.totalValue, { color: resultColor }]}>{formatSignedCurrency(profitLoss)}</Text>
        </View>
      </View>
    </View>
  );
}

function PositionSeparator() {
  return <View style={styles.separator} />;
}

export default function PortfolioScreen({ token, user, onNavigate, onSessionExpired }) {
  const { data, loading, refreshing, error, reload, save, remove } = usePortfolio(token, onSessionExpired);
  const [menu, setMenu] = useState(null);
  const [form, setForm] = useState(null);
  const list = useRef(null);
  const occupiedAssets = useMemo(() => new Set(data?.positions.map(({ assetId }) => assetId)), [data]);

  function navigate(route) {
    if (route === 'Portfolio') {
      list.current?.scrollToOffset({ offset: 0, animated: true });
    } else {
      onNavigate(route);
    }
  }

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <Header title="Minha Carteira" name={user.name} compact />
        <View style={styles.body}>
          <FlatList
            ref={list}
            data={data?.positions ?? []}
            keyExtractor={(position) => position.id}
            renderItem={({ item }) => <PortfolioPositionCard position={item} onMenuPress={error ? undefined : setMenu} />}
            ItemSeparatorComponent={PositionSeparator}
            contentContainerStyle={styles.content}
            onRefresh={reload}
            refreshing={refreshing}
            ListHeaderComponent={(
              <>
                <Text style={styles.intro}>Acompanhe suas posições.</Text>
                {data && <PortfolioSummary summary={data.summary} />}
                {error && (
                  <View style={styles.feedback}>
                    <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
                    <Pressable accessibilityRole="button" onPress={reload} style={styles.retry}>
                      <Text style={styles.retryText}>Tentar novamente</Text>
                    </Pressable>
                  </View>
                )}
                {data && <Text accessibilityRole="header" style={styles.sectionTitle}>Minhas posições</Text>}
              </>
            )}
            ListEmptyComponent={loading ? (
              <ActivityIndicator accessibilityLabel="Carregando carteira" color={colors.primary} size="large" style={styles.loader} />
            ) : data && !error ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Você ainda não tem posições</Text>
                <Text style={styles.intro}>Use o botão + para adicionar um ativo à carteira.</Text>
              </View>
            ) : null}
          />
          {data && !error && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Adicionar posição"
              onPress={() => setForm({ position: null })}
              style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
            >
              <Icon name="plus" size={21} color={colors.primary} />
            </Pressable>
          )}
        </View>
      </SafeAreaView>
      <BottomNavigation active="Portfolio" onNavigate={navigate} />
      {menu && (
        <ItemActionsModal
          key={menu.id}
          item={{ id: menu.id, ticker: menu.ticker, name: menu.assetName }}
          itemLabel="posição"
          onClose={() => setMenu(null)}
          onEdit={() => setForm({ position: menu })}
          onDelete={remove}
        />
      )}
      {form && (
        <PositionFormModal
          key={form.position?.id ?? 'new'}
          token={token}
          position={form.position}
          occupiedAssets={occupiedAssets}
          onSessionExpired={onSessionExpired}
          onClose={() => setForm(null)}
          onSubmit={save}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 640, backgroundColor: colors.background },
  safe: { flex: 1 },
  body: { flex: 1 },
  content: { paddingTop: 12, paddingHorizontal: 20, paddingBottom: 76 },
  intro: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  summary: { gap: 18, marginTop: 18, marginBottom: 18 },
  balanceCard: { backgroundColor: colors.primary, borderRadius: borderRadius.xl, paddingHorizontal: 20, paddingVertical: 21, gap: 9 },
  balanceLabel: { color: colors.mutedOnDark, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  balanceValue: { color: colors.white, fontSize: 32, fontWeight: '800', fontVariant: ['tabular-nums'] },
  totals: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  totalCard: { ...cardStyle, flex: 1, minWidth: 126, padding: 16, gap: 8 },
  totalLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  totalValue: { color: colors.text, fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginBottom: 12 },
  separator: { height: 12 },
  loader: { marginTop: 28 },
  empty: { ...cardStyle, padding: 16, gap: 6 },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  feedback: { ...cardStyle, padding: 16, marginVertical: 12, gap: 12 },
  error: { color: colors.error, fontSize: 14 },
  retry: { alignSelf: 'flex-start', backgroundColor: colors.tag, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: borderRadius.sm },
  retryText: { color: colors.text, fontWeight: '700' },
  fab: { position: 'absolute', right: 20, bottom: 16, width: 56, height: 56, borderRadius: borderRadius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.secondary, shadowColor: colors.primary, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.16, shadowRadius: 8, elevation: 5 },
  fabPressed: { opacity: 0.75 },
});
