import { useState, useCallback } from 'react';

export const LANGUAGES = [
  { code: 'uk', name: 'Українська', flag: '🇺🇦' },
  { code: 'en', name: 'Англійська', flag: '🇬🇧' },
  { code: 'de', name: 'Німецька', flag: '🇩🇪' },
  { code: 'fr', name: 'Французька', flag: '🇫🇷' },
  { code: 'es', name: 'Іспанська', flag: '🇪🇸' },
  { code: 'it', name: 'Італійська', flag: '🇮🇹' },
  { code: 'pl', name: 'Польська', flag: '🇵🇱' },
  { code: 'pt', name: 'Португальська', flag: '🇵🇹' },
  { code: 'cs', name: 'Чеська', flag: '🇨🇿' },
  { code: 'sk', name: 'Словацька', flag: '🇸🇰' },
  { code: 'nl', name: 'Нідерландська', flag: '🇳🇱' },
  { code: 'sv', name: 'Шведська', flag: '🇸🇪' },
  { code: 'no', name: 'Норвезька', flag: '🇳🇴' },
  { code: 'da', name: 'Данська', flag: '🇩🇰' },
  { code: 'fi', name: 'Фінська', flag: '🇫🇮' },
  { code: 'zh', name: 'Китайська', flag: '🇨🇳' },
  { code: 'ja', name: 'Японська', flag: '🇯🇵' },
  { code: 'ko', name: 'Корейська', flag: '🇰🇷' },
  { code: 'ar', name: 'Арабська', flag: '🇸🇦' },
  { code: 'tr', name: 'Турецька', flag: '🇹🇷' },
  { code: 'ro', name: 'Румунська', flag: '🇷🇴' },
  { code: 'bg', name: 'Болгарська', flag: '🇧🇬' },
  { code: 'hr', name: 'Хорватська', flag: '🇭🇷' },
  { code: 'hu', name: 'Угорська', flag: '🇭🇺' },
  { code: 'el', name: 'Грецька', flag: '🇬🇷' },
  { code: 'he', name: 'Іврит', flag: '🇮🇱' },
];

export function getLangName(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.name ?? code.toUpperCase();
}

export function getLangFlag(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.flag ?? '🌐';
}

export function useTranslator() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const translate = useCallback(
    async (text: string, sourceLang: string, targetLang: string): Promise<string | null> => {
      if (!text.trim()) return null;
      setLoading(true);
      setError(null);
      try {
        const url =
          'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' +
          encodeURIComponent(sourceLang) +
          '&tl=' +
          encodeURIComponent(targetLang) +
          '&dt=t&q=' +
          encodeURIComponent(text);
        const response = await fetch(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) {
          setError('Помилка сервера. Спробуйте пізніше.');
          return null;
        }
        const data = await response.json();
        // Response format: [[[translatedText, originalText, ...], ...], ...]
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const parts: string[] = data[0]
            .filter((chunk: unknown[]) => Array.isArray(chunk) && typeof chunk[0] === 'string')
            .map((chunk: unknown[]) => chunk[0] as string);
          const result = parts.join('');
          if (result) return result;
        }
        setError('Не вдалося перекласти. Спробуйте ще раз.');
        return null;
      } catch {
        setError("Немає з'єднання з мережею.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { translate, loading, error, clearError: () => setError(null) };
}
