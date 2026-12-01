import { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/common/Header';
import BottomNavigation from '../components/common/BottomNavigation';
import Icon from '../components/common/Icon';
import AssetCard from '../components/assets/AssetCard';
import AssetFormModal from '../components/assets/AssetFormModal';
import ItemActionsModal from '../components/common/ItemActionsModal';
import useAssets from '../hooks/useAssets';
import { colors, borderRadius } from '../theme/theme';

const CATEGORIES = ['Todos', 'Ação', 'ETF', 'FII', 'Outro'];
const PAGE_SIZE = 8;

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function matchesCategory(assetType, selectedCategory) {
  if (selectedCategory === 'Todos') return true;
  const normalizedType = normalizeText(assetType);
  const normalizedCategory = normalizeText(selectedCategory);
  if (normalizedCategory === 'outro') {
    return (
      normalizedType === 'outro' ||
      !['acao', 'etf', 'fii'].includes(normalizedType)
    );
  }
  return normalizedType === normalizedCategory;
}

export default function AssetsScreen({
  token,
  user,
  onSessionExpired,
  onNavigate,
  showBottomNavigation = true,
}) {
  const {
    assets,
    loading,
    refreshing,
    error,
    reload,
    refresh,
    addAsset,
    editAsset,
    removeAsset,
  } = useAssets(token, onSessionExpired);

  const listRef = useRef(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todos');
  const [page, setPage] = useState(1);
  const [formVisible, setFormVisible] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [menuAsset, setMenuAsset] = useState(null);

  const filteredAssets = useMemo(() => {
    const query = normalizeText(search);
    return assets.filter((asset) => {
      if (!matchesCategory(asset.type, category)) return false;
      if (!query) return true;
      return (
        normalizeText(asset.ticker).includes(query) ||
        normalizeText(asset.name).includes(query)
      );
    });
  }, [assets, search, category]);

  const totalPages = Math.max(1, Math.ceil(filteredAssets.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredAssets.slice(start, start + PAGE_SIZE);
  }, [filteredAssets, currentPage]);

  function handleSearchChange(text) {
    setSearch(text);
    setPage(1);
  }

  function handleCategoryChange(nextCategory) {
    setCategory(nextCategory);
    setPage(1);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }

  function handlePageChange(nextPage) {
    const clamped = Math.max(1, Math.min(nextPage, totalPages));
    setPage(clamped);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }

  function navigate(route) {
    if (route === 'Assets') {
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    } else {
      onNavigate?.(route);
    }
  }

  function openCreate() {
    setEditingAsset(null);
    setFormVisible(true);
  }

  function openEdit(asset) {
    setEditingAsset(asset);
    setFormVisible(true);
  }

  async function handleFormSubmit(payload) {
    if (editingAsset) {
      await editAsset(editingAsset.id, payload);
    } else {
      await addAsset(payload);
    }
  }

  return (
    <View style={styles.root}>
      <SafeAreaView
        edges={['top', 'left', 'right', ...(showBottomNavigation ? [] : ['bottom'])]}
        style={styles.safe}
      >
        <Header name={user?.name ?? ''} title="Ativos" />

        <View style={styles.controlsWrapper}>
          <View style={styles.searchBox}>
            <Icon name="search" size={18} color={colors.textSecondary} />
            <TextInput
              value={search}
              onChangeText={handleSearchChange}
              placeholder="Buscar ativo..."
              placeholderTextColor={colors.textSecondary}
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
            />
            {search.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Limpar busca"
                onPress={() => handleSearchChange('')}
                hitSlop={8}
              >
                <Icon name="close" size={16} color={colors.textSecondary} />
              </Pressable>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {CATEGORIES.map((item) => {
              const selected = category === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => handleCategoryChange(item)}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {loading && assets.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.muted}>Carregando ativos...</Text>
          </View>
        ) : error && assets.length === 0 ? (
          <View style={styles.center}>
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={reload}
              style={styles.retry}
            >
              <Text style={styles.retryText}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={paginatedAssets}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <AssetCard asset={item} onMenuPress={setMenuAsset} />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            ListHeaderComponent={
              error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.error}>{error}</Text>
                  <Pressable onPress={reload} style={styles.retry}>
                    <Text style={styles.retryText}>Tentar novamente</Text>
                  </Pressable>
                </View>
              ) : null
            }
            ListFooterComponent={
              totalPages > 1 ? (
                <View style={styles.pagination}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Página anterior"
                    disabled={currentPage <= 1}
                    onPress={() => handlePageChange(currentPage - 1)}
                    style={[styles.pageButton, currentPage <= 1 && styles.pageButtonDisabled]}
                  >
                    <Text
                      style={[
                        styles.pageButtonText,
                        currentPage <= 1 && styles.pageButtonTextDisabled,
                      ]}
                    >
                      Anterior
                    </Text>
                  </Pressable>
                  <Text style={styles.pageInfo}>
                    {currentPage} / {totalPages}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Próxima página"
                    disabled={currentPage >= totalPages}
                    onPress={() => handlePageChange(currentPage + 1)}
                    style={[
                      styles.pageButton,
                      currentPage >= totalPages && styles.pageButtonDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pageButtonText,
                        currentPage >= totalPages && styles.pageButtonTextDisabled,
                      ]}
                    >
                      Próxima
                    </Text>
                  </Pressable>
                </View>
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Nenhum ativo encontrado</Text>
                <Text style={styles.muted}>
                  {search || category !== 'Todos'
                    ? 'Tente ajustar a busca ou o filtro selecionado.'
                    : 'Toque no botão + para cadastrar seu primeiro ativo.'}
                </Text>
              </View>
            }
          />
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cadastrar novo ativo"
          onPress={openCreate}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        >
          <Icon name="plus" size={24} color={colors.primary} />
        </Pressable>
      </SafeAreaView>

      {showBottomNavigation && (
        <BottomNavigation active="Assets" onNavigate={navigate} />
      )}

      {menuAsset && (
        <ItemActionsModal
          key={menuAsset.id}
          item={menuAsset}
          itemLabel="ativo"
          onClose={() => setMenuAsset(null)}
          onEdit={openEdit}
          onDelete={removeAsset}
        />
      )}

      <AssetFormModal
        visible={formVisible}
        asset={editingAsset}
        onClose={() => setFormVisible(false)}
        onSubmit={handleFormSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safe: {
    flex: 1,
  },
  controlsWrapper: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 10,
    gap: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 10,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 96,
    gap: 14,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  center: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  emptyBox: {
    paddingVertical: 40,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  error: {
    color: colors.error,
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: colors.errorLight,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  retry: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    minHeight: 44,
  },
  retryText: {
    color: colors.white,
    fontWeight: '700',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    paddingBottom: 4,
    gap: 12,
  },
  pageButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 96,
    alignItems: 'center',
  },
  pageButtonDisabled: {
    opacity: 0.45,
  },
  pageButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  pageButtonTextDisabled: {
    color: colors.textSecondary,
  },
  pageInfo: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
  fabPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
});
