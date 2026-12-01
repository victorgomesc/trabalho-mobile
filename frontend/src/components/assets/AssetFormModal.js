import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from '../common/Icon';
import { colors, borderRadius } from '../../theme/theme';

const ASSET_TYPES = ['Ação', 'ETF', 'FII', 'Outro'];

export default function AssetFormModal({ visible, asset, onClose, onSubmit }) {
  const isEditing = Boolean(asset);
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('Ação');
  const [priceText, setPriceText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    setError('');
    if (asset) {
      setTicker(asset.ticker ?? '');
      setName(asset.name ?? '');
      setType(ASSET_TYPES.includes(asset.type) ? asset.type : 'Outro');
      const num = Number(asset.currentPrice ?? 0);
      setPriceText(num > 0 ? num.toFixed(2).replace('.', ',') : '');
    } else {
      setTicker('');
      setName('');
      setType('Ação');
      setPriceText('');
    }
  }, [visible, asset]);

  async function handleSave() {
    const cleanTicker = ticker.trim().toUpperCase();
    const cleanName = name.trim();
    const rawPrice = priceText.trim();
    const normalizedPrice = rawPrice.includes(',')
      ? rawPrice.replace(/\./g, '').replace(',', '.')
      : rawPrice;
    const parsedPrice = Number(normalizedPrice);

    if (!isEditing && !cleanTicker) {
      setError('Informe o ticker do ativo (ex.: PETR4).');
      return;
    }
    if (!cleanName) {
      setError('Informe o nome do ativo.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Informe um preço atual válido maior que zero.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = isEditing
        ? { name: cleanName, type, currentPrice: parsedPrice }
        : { ticker: cleanTicker, name: cleanName, type, currentPrice: parsedPrice };
      await onSubmit(payload);
      onClose();
    } catch (e) {
      setError(e?.message || 'Não foi possível salvar o ativo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {isEditing ? `Editar ${asset.ticker}` : 'Novo ativo'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              onPress={onClose}
              hitSlop={8}
              style={styles.closeBtn}
            >
              <Icon name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          {!isEditing && (
            <View style={styles.field}>
              <Text style={styles.label}>Ticker</Text>
              <TextInput
                value={ticker}
                onChangeText={(v) => setTicker(v.toUpperCase())}
                placeholder="Ex: PETR4"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="characters"
                maxLength={20}
                style={styles.input}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Nome</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ex: Petrobras"
              placeholderTextColor={colors.textSecondary}
              maxLength={100}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Categoria</Text>
            <View style={styles.chips}>
              {ASSET_TYPES.map((option) => {
                const selected = type === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setType(option)}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Preço atual (R$)</Text>
            <TextInput
              value={priceText}
              onChangeText={setPriceText}
              placeholder="Ex: 35,80"
              placeholderTextColor={colors.textSecondary}
              keyboardType="decimal-pad"
              style={styles.input}
            />
          </View>

          {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              disabled={saving}
              style={[styles.btn, styles.cancelBtn]}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={handleSave}
              disabled={saving}
              style={[styles.btn, styles.saveBtn, saving && styles.disabled]}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={styles.saveText}>
                  {isEditing ? 'Salvar' : 'Cadastrar'}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 22, 48, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 20,
    gap: 14,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  closeBtn: {
    padding: 4,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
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
  error: {
    color: colors.error,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  btn: {
    flex: 1,
    minHeight: 46,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    backgroundColor: colors.tag,
  },
  cancelText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 14,
  },
  saveBtn: {
    backgroundColor: colors.secondary,
  },
  saveText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 14,
  },
  disabled: {
    opacity: 0.7,
  },
});
