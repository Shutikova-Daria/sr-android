import React, { useState } from 'react';
import type { HistoryItem } from '@/context/translation-history-context';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
  Alert,
  Clipboard,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { useHistory } from '@/context/translation-history-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HistoryScreen() {
  const scheme = useColorScheme() ?? 'light';
  const C = Colors[scheme];
  const { history, clearHistory } = useHistory();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const styles = makeStyles(C, scheme);

  const handleClearAll = () => {
    Alert.alert(
      'Очистити історію',
      'Видалити всі збережені переклади?',
      [
        { text: 'Скасувати', style: 'cancel' },
        { text: 'Видалити', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  const formatDate = (ts: number): string => {
    const d = new Date(ts);
    return d.toLocaleString('uk-UA', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const renderItem = ({ item }: { item: HistoryItem }) => {
    const isExpanded = expandedId === item.id;
    return (
      <TouchableOpacity
        style={styles.historyCard}
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
        activeOpacity={0.8}
      >
        <View style={styles.historyCardHeader}>
          <View style={styles.langPair}>
            <Text style={styles.langPairText}>
              {item.sourceLangName}
            </Text>
            <MaterialIcons name="arrow-forward" size={14} color={C.textSecondary} />
            <Text style={styles.langPairText}>
              {item.targetLangName}
            </Text>
          </View>
          <Text style={styles.timestamp}>{formatDate(item.timestamp)}</Text>
        </View>

        <Text style={styles.originalText} numberOfLines={isExpanded ? undefined : 2}>
          {item.originalText}
        </Text>

        {isExpanded && (
          <View style={styles.translationBlock}>
            <View style={styles.translationDivider} />
            <Text style={styles.translatedText}>{item.translatedText}</Text>
            <TouchableOpacity
              style={styles.copyBtn}
              onPress={() => Clipboard.setString(item.translatedText)}
              activeOpacity={0.7}
            >
              <MaterialIcons name="content-copy" size={16} color={C.primary} />
              <Text style={styles.copyBtnText}>Копіювати переклад</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.expandIndicator}>
          <MaterialIcons
            name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={18}
            color={C.textSecondary}
          />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <MaterialIcons name="history" size={26} color="#fff" />
        <Text style={styles.headerTitle}>Історія перекладів</Text>
        {history.length > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={handleClearAll} activeOpacity={0.7}>
            <MaterialIcons name="delete" size={20} color="rgba(255,255,255,0.85)" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="translate" size={64} color={C.cardBorder} />
            <Text style={styles.emptyTitle}>Історія порожня</Text>
            <Text style={styles.emptySubtitle}>
              Ваші переклади зберігатимуться тут
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.countRow}>
              <Text style={styles.countText}>
                {history.length} {history.length === 1 ? 'переклад' : history.length < 5 ? 'переклади' : 'перекладів'}
              </Text>
            </View>
            <FlatList
              data={history}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function makeStyles(C: typeof Colors.light, scheme: 'light' | 'dark') {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: C.headerBg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 20,
      paddingTop: Platform.OS === 'android' ? 40 : 10,
      paddingBottom: 14,
      backgroundColor: C.headerBg,
    },
    headerTitle: { flex: 1, fontSize: 22, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
    clearBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(255,255,255,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: { flex: 1, backgroundColor: C.background },
    countRow: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 4,
    },
    countText: { fontSize: 13, color: C.textSecondary, fontWeight: '500' },
    list: { padding: 16, paddingTop: 8, gap: 10, paddingBottom: 40 },
    historyCard: {
      backgroundColor: C.card,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1.5,
      borderColor: C.cardBorder,
      elevation: 2,
    },
    historyCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    langPair: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    langPairText: { fontSize: 12, fontWeight: '700', color: C.primary },
    timestamp: { fontSize: 11, color: C.textSecondary },
    originalText: { fontSize: 15, color: C.text, lineHeight: 22 },
    translationBlock: { marginTop: 8 },
    translationDivider: { height: 1, backgroundColor: C.cardBorder, marginBottom: 8 },
    translatedText: {
      fontSize: 15,
      color: scheme === 'dark' ? '#86EFAC' : '#166534',
      lineHeight: 22,
      marginBottom: 8,
    },
    copyBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: C.primaryLight,
    },
    copyBtnText: { fontSize: 12, fontWeight: '600', color: C.primary },
    expandIndicator: { alignItems: 'center', marginTop: 4 },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      paddingBottom: 80,
    },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: C.text },
    emptySubtitle: { fontSize: 15, color: C.textSecondary, textAlign: 'center', paddingHorizontal: 40 },
  });
}
