import { useRef, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useAssets from '../../hooks/useAssets';
import { borderRadius, colors } from '../../theme/theme';
import Icon from '../common/Icon';

function parseDecimal(input, decimalPlaces) {
  const raw = input.trim();
  const normalized = raw.includes(',') && /^(?:\d*|\d{1,3}(?:\.\d{3})+),\d*$/.test(raw)
    ? raw.replace(/\./g, '').replace(',', '.')
    : raw;
  const parts = /^(\d*)(?:\.(\d*))?$/.exec(normalized);
  if (!parts || (!parts[1] && !parts[2])) return null;
  const [, integer, fraction = ''] = parts;
  const value = Number(normalized);
  return Number.isFinite(value) && integer.replace(/^0+/, '').length <= 15 - decimalPlaces
    && fraction.length <= decimalPlaces ? value : null;
}

function AssetPicker({ token, onSessionExpired, occupiedAssets, onSelect }) {
  const { assets, loading, error, reload } = useAssets(token, onSessionExpired);
  const [search, setSearch] = useState('');
  const query = search.trim().toLocaleLowerCase('pt-BR');
  const available = assets.filter((asset) => !occupiedAssets.has(asset.id));
  const matches = available.filter((asset) =>
    `${asset.ticker} ${asset.name}`.toLocaleLowerCase('pt-BR').includes(query),
  );

  if (loading) return <ActivityIndicator color={colors.primary} accessibilityLabel="Carregando ativos" />;
  if (error) return (
    <View style={styles.field}>
      <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
      <Pressable accessibilityRole="button" onPress={reload} style={styles.secondaryButton}>
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </Pressable>
    </View>
  );
  if (!available.length) {
    return <Text style={styles.description}>
      {assets.length ? 'Todos os ativos já têm uma posição.' : 'Cadastre um ativo na aba Ativos para adicionar uma posição.'}
    </Text>;
  }

  return (
    <View style={styles.field}>
      <TextInput
        accessibilityLabel="Buscar ativo"
        value={search}
        onChangeText={setSearch}
        placeholder="Buscar por ticker ou nome"
        placeholderTextColor={colors.textSecondary}
        autoCorrect={false}
        style={styles.input}
      />
      {matches.map((asset) => (
        <Pressable
          key={asset.id}
          accessibilityRole="button"
          onPress={() => onSelect(asset)}
          style={({ pressed }) => [styles.option, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>{asset.ticker}</Text>
          <Text style={styles.description}>{asset.name}</Text>
        </Pressable>
      ))}
      {!matches.length && <Text style={styles.description}>Nenhum ativo encontrado.</Text>}
    </View>
  );
}

export default function PositionFormModal({
  token, onSessionExpired, position, occupiedAssets, onClose, onSubmit,
}) {
  const [asset, setAsset] = useState(null);
  const [quantity, setQuantity] = useState(() => position ? String(position.quantity).replace('.', ',') : '');
  const [price, setPrice] = useState(() => position ? String(position.averagePrice).replace('.', ',') : '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const choosingAsset = !position && !asset;

  function close() {
    if (!pending.current) onClose();
  }

  async function save() {
    if (pending.current || choosingAsset) return;
    const payload = position ? {} : { assetId: asset.id };
    const nextQuantity = parseDecimal(quantity, 4);
    const nextPrice = parseDecimal(price, 2);
    if (!position || nextQuantity !== position.quantity) {
      if (!nextQuantity) {
        setError('Informe uma quantidade positiva com até 4 casas decimais.');
        return;
      }
      payload.quantity = nextQuantity;
    }
    if (!position || nextPrice !== position.averagePrice) {
      if (!nextPrice) {
        setError('Informe um preço médio positivo com até 2 casas decimais.');
        return;
      }
      payload.averagePrice = nextPrice;
    }
    if (position && !Object.keys(payload).length) {
      onClose();
      return;
    }

    pending.current = true;
    setSaving(true);
    setError('');
    try {
      await onSubmit(position, payload);
      onClose();
    } catch (failure) {
      setError(failure.message);
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>{position ? 'Editar posição' : 'Nova posição'}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={close} disabled={saving} hitSlop={12}>
              <Icon name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
            {choosingAsset ? (
              <>
                <Text style={styles.label}>Escolha o ativo</Text>
                <AssetPicker {...{ token, onSessionExpired, occupiedAssets }} onSelect={setAsset} />
              </>
            ) : (
              <>
                <View style={styles.identity}>
                  <View style={styles.asset}>
                    <Text style={styles.label}>{position ? position.ticker : asset.ticker}</Text>
                    <Text style={styles.description}>{position ? position.assetName : asset.name}</Text>
                  </View>
                  {!position && (
                    <Pressable accessibilityRole="button" onPress={() => { setAsset(null); setError(''); }} disabled={saving} style={styles.secondaryButton}>
                      <Text style={styles.buttonText}>Trocar</Text>
                    </Pressable>
                  )}
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Quantidade</Text>
                  <TextInput accessibilityLabel="Quantidade" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" editable={!saving} style={styles.input} />
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Preço médio (R$)</Text>
                  <TextInput accessibilityLabel="Preço médio (R$)" value={price} onChangeText={setPrice} keyboardType="decimal-pad" editable={!saving} style={styles.input} />
                </View>
                {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
                <Pressable accessibilityRole="button" onPress={save} disabled={saving} style={styles.submit}>
                  {saving ? <ActivityIndicator color={colors.primary} accessibilityLabel="Salvando posição" /> : <Text style={styles.buttonText}>Salvar posição</Text>}
                </Pressable>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(25, 22, 48, 0.45)' },
  sheet: { alignSelf: 'center', width: '100%', maxWidth: 640, maxHeight: '80%', backgroundColor: colors.surface, borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  form: { padding: 20, gap: 16 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  asset: { flex: 1, gap: 4 },
  field: { gap: 8 },
  label: { fontSize: 14, fontWeight: '700', color: colors.text },
  description: { fontSize: 13, color: colors.textSecondary },
  input: { paddingHorizontal: 12, minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, fontSize: 16, color: colors.text },
  option: { padding: 12, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 4 },
  pressed: { backgroundColor: colors.tag },
  submit: { alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: borderRadius.md, backgroundColor: colors.secondary },
  secondaryButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44, paddingHorizontal: 14, borderRadius: borderRadius.md, backgroundColor: colors.tag },
  buttonText: { fontSize: 14, fontWeight: '700', color: colors.text },
  error: { color: colors.error, fontSize: 13 },
});
