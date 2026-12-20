import { useCallback } from 'react';

import { useStore } from '@/store';
import { format, strings, type Lang, type StringKey } from './strings';

export type { Lang, StringKey };

export function useT() {
  const lang = useStore((s) => s.lang);
  const t = useCallback(
    (key: StringKey, params?: Record<string, string | number>) => format(strings[lang][key], params),
    [lang],
  );
  return { t, lang };
}
