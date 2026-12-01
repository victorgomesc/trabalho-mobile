import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Icon from '../common/Icon';
import { colors, borderRadius } from '../../theme/theme';

export default function AssetActionsModal({ asset, onClose, onEdit, onDelete }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setConfirmingDelete(false);
    setDeleting(false);
    setError('');
  }, [asset]);

  if (!asset) return null;

  async function handleConfirmDelete() {
    setDeleting(true);
    setError('');
    try {
      await onDelete(asset.id);
      onClose();
    } catch (e) {
      setError(e?.message || 'Não foi possível excluir o ativo.');
      setDeleting(false);
    }
  }

  return (
    <Modal visible={Boolean(asset)} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <View>
              <Text style={styles.ticker}>{asset.ticker}</Text>
              <Text style={styles.name}>{asset.name}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              onPress={onClose}
              hitSlop={8}
            >
              <Icon name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {!confirmingDelete ? (
            <View style={styles.list}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  const target = asset;
                  onClose();
                  onEdit(target);
                }}
                style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
              >
                <Icon name="edit" size={18} color={colors.text} />
                <Text style={styles.actionText}>Editar ativo</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmingDelete(true)}
                style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
              >
                <Icon name="trash" size={18} color={colors.error} />
                <Text style={[styles.actionText, styles.dangerText]}>Excluir ativo</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.confirmBox}>
              <Text style={styles.confirmText}>
                Tem certeza que deseja excluir {asset.ticker}?
              </Text>
              <View style={styles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmingDelete(false)}
                  disabled={deleting}
                  style={[styles.btn, styles.cancelBtn]}
                >
                  <Text style={styles.cancelText}>Cancelar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleConfirmDelete}
                  disabled={deleting}
                  style={[styles.btn, styles.deleteBtn]}
                >
                  {deleting ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <Text style={styles.deleteText}>Excluir</Text>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 22, 48, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: 20,
    gap: 14,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 12,
  },
  ticker: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  name: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  list: {
    gap: 6,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: borderRadius.md,
  },
  pressed: {
    backgroundColor: colors.tag,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  dangerText: {
    color: colors.error,
  },
  error: {
    color: colors.error,
    fontSize: 13,
  },
  confirmBox: {
    gap: 12,
    paddingVertical: 4,
  },
  confirmText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    minHeight: 44,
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
  },
  deleteBtn: {
    backgroundColor: colors.error,
  },
  deleteText: {
    color: colors.white,
    fontWeight: '700',
  },
});
