import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
  FlatList,
  SafeAreaView,
  Platform,
  KeyboardAvoidingView,
  Clipboard,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { useTranslator, LANGUAGES, getLangName, getLangFlag } from '@/hooks/use-translator';
import { useHistory } from '@/context/translation-history-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const MAX_CHARS = 500;

export default function TranslatorScreen() {
  const scheme = useColorScheme() ?? 'light';
  const C = Colors[scheme];

  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('uk');
  const [targetLang, setTargetLang] = useState('en');
  const [pickerTarget, setPickerTarget] = useState<'source' | 'target' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const { translate, loading, error, clearError } = useTranslator();
  const { addToHistory } = useHistory();
  const inputRef = useRef<TextInput>(null);

  const filteredLanguages = LANGUAGES.filter((l) =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    const result = await translate(sourceText.trim(), sourceLang, targetLang);
    if (result) {
      setTranslatedText(result);
      addToHistory({
        originalText: sourceText.trim(),
        translatedText: result,
        sourceLang,
        targetLang,
        sourceLangName: getLangName(sourceLang),
        targetLangName: getLangName(targetLang),
        timestamp: Date.now(),
      });
    }
  };

  const handleSwap = () => {
    const prevTarget = targetLang;
    const prevSource = sourceLang;
    const prevTranslated = translatedText;
    setSourceLang(prevTarget);
    setTargetLang(prevSource);
    setSourceText(prevTranslated);
    setTranslatedText(sourceText);
  };

  const handleCopy = () => {
    Clipboard.setString(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setSourceText('');
    setTranslatedText('');
    clearError();
    inputRef.current?.focus();
  };

  const selectLanguage = (code: string) => {
    if (pickerTarget === 'source') {
      if (code === targetLang) setTargetLang(sourceLang);
      setSourceLang(code);
    } else {
      if (code === sourceLang) setSourceLang(targetLang);
      setTargetLang(code);
    }
    setPickerTarget(null);
    setSearchQuery('');
    setTranslatedText('');
  };

  const styles = makeStyles(C, scheme);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <MaterialIcons name="translate" size={26} color="#fff" />
        <Text style={styles.headerTitle}>Перекладач</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.langRow}>
            <TouchableOpacity
              style={styles.langBtn}
              onPress={() => setPickerTarget('source')}
              activeOpacity={0.7}
            >
              <Text style={styles.langFlag}>{getLangFlag(sourceLang)}</Text>
              <Text style={styles.langName} numberOfLines={1}>{getLangName(sourceLang)}</Text>
              <MaterialIcons name="keyboard-arrow-down" size={18} color={C.primary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.swapBtn} onPress={handleSwap} activeOpacity={0.7}>
              <MaterialIcons name="swap-horiz" size={22} color={C.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.langBtn}
              onPress={() => setPickerTarget('target')}
              activeOpacity={0.7}
            >
              <Text style={styles.langFlag}>{getLangFlag(targetLang)}</Text>
              <Text style={styles.langName} numberOfLines={1}>{getLangName(targetLang)}</Text>
              <MaterialIcons name="keyboard-arrow-down" size={18} color={C.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLangLabel}>
                {getLangFlag(sourceLang)} {getLangName(sourceLang)}
              </Text>
              {sourceText.length > 0 && (
                <TouchableOpacity onPress={handleClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <MaterialIcons name="clear" size={20} color={C.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="Введіть текст для перекладу..."
              placeholderTextColor={C.placeholder}
              multiline
              value={sourceText}
              onChangeText={(t) => {
                if (t.length <= MAX_CHARS) setSourceText(t);
                if (translatedText) setTranslatedText('');
              }}
            />

            <View style={styles.inputFooter}>
              <Text style={styles.charCount}>{sourceText.length}/{MAX_CHARS}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.translateBtn, (!sourceText.trim() || loading) && styles.translateBtnDisabled]}
            onPress={handleTranslate}
            disabled={!sourceText.trim() || loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <MaterialIcons name="translate" size={20} color="#fff" />
                <Text style={styles.translateBtnText}>Перекласти</Text>
              </>
            )}
          </TouchableOpacity>

          {error ? (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={18} color={C.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {translatedText ? (
            <View style={styles.resultCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardLangLabel}>
                  {getLangFlag(targetLang)} {getLangName(targetLang)}
                </Text>
                <TouchableOpacity style={styles.copyBtn} onPress={handleCopy} activeOpacity={0.7}>
                  <MaterialIcons
                    name={copied ? 'check' : 'content-copy'}
                    size={18}
                    color={copied ? C.success : C.primary}
                  />
                  <Text style={[styles.copyBtnText, copied && { color: C.success }]}>
                    {copied ? 'Скопійовано!' : 'Копіювати'}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.resultText}>{translatedText}</Text>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={pickerTarget !== null}
        animationType="slide"
        transparent
        onRequestClose={() => { setPickerTarget(null); setSearchQuery(''); }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {pickerTarget === 'source' ? 'Мова оригіналу' : 'Мова перекладу'}
              </Text>
              <TouchableOpacity
                onPress={() => { setPickerTarget(null); setSearchQuery(''); }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="close" size={24} color={C.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <MaterialIcons name="search" size={20} color={C.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Пошук мови..."
                placeholderTextColor={C.placeholder}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
            </View>

            <FlatList
              data={filteredLanguages}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => {
                const isSelected =
                  pickerTarget === 'source' ? item.code === sourceLang : item.code === targetLang;
                return (
                  <TouchableOpacity
                    style={[styles.langItem, isSelected && styles.langItemSelected]}
                    onPress={() => selectLanguage(item.code)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.langItemFlag}>{item.flag}</Text>
                    <Text style={[styles.langItemName, isSelected && styles.langItemNameSelected]}>
                      {item.name}
                    </Text>
                    {isSelected && <MaterialIcons name="check" size={18} color={C.primary} />}
                  </TouchableOpacity>
                );
              }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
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
    headerTitle: { fontSize: 22, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
    scroll: { flex: 1, backgroundColor: C.background },
    scrollContent: { padding: 16, paddingBottom: 40, gap: 14 },
    langRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    langBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: C.card,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderWidth: 1.5,
      borderColor: C.cardBorder,
      gap: 6,
      elevation: 2,
    },
    langFlag: { fontSize: 18 },
    langName: { flex: 1, fontSize: 13, fontWeight: '600', color: C.text },
    swapBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: C.swapBg,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: C.cardBorder,
    },
    card: {
      backgroundColor: C.card,
      borderRadius: 18,
      borderWidth: 1.5,
      borderColor: C.cardBorder,
      overflow: 'hidden',
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 6,
    },
    cardLangLabel: { fontSize: 13, fontWeight: '600', color: C.textSecondary },
    input: {
      fontSize: 17,
      color: C.text,
      paddingHorizontal: 14,
      paddingBottom: 10,
      minHeight: 110,
      textAlignVertical: 'top',
      lineHeight: 24,
    },
    inputFooter: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 14, paddingBottom: 10 },
    charCount: { fontSize: 12, color: C.textSecondary },
    translateBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: C.primary,
      borderRadius: 16,
      paddingVertical: 15,
      elevation: 5,
    },
    translateBtnDisabled: { opacity: 0.5, elevation: 0 },
    translateBtnText: { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },
    errorBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: scheme === 'dark' ? '#2D1515' : '#FEF2F2',
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: scheme === 'dark' ? '#7F1D1D' : '#FECACA',
    },
    errorText: { flex: 1, fontSize: 14, color: C.error },
    resultCard: {
      backgroundColor: C.resultBg,
      borderRadius: 18,
      borderWidth: 1.5,
      borderColor: C.resultBorder,
      overflow: 'hidden',
      elevation: 3,
    },
    copyBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: scheme === 'dark' ? '#1A2E1A' : '#E8F5E9',
    },
    copyBtnText: { fontSize: 12, fontWeight: '600', color: C.primary },
    resultText: { fontSize: 17, color: C.text, paddingHorizontal: 14, paddingBottom: 14, lineHeight: 26 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalSheet: {
      backgroundColor: C.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '80%',
      paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: C.cardBorder,
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: C.text },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      margin: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: C.inputBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: C.cardBorder,
    },
    searchInput: { flex: 1, fontSize: 15, color: C.text },
    langItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 13,
      gap: 12,
      borderBottomWidth: 0.5,
      borderBottomColor: C.cardBorder,
    },
    langItemSelected: { backgroundColor: C.primaryLight },
    langItemFlag: { fontSize: 22, width: 32, textAlign: 'center' },
    langItemName: { flex: 1, fontSize: 16, color: C.text, fontWeight: '400' },
    langItemNameSelected: { color: C.primary, fontWeight: '600' },
  });
}
