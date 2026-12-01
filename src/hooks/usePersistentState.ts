import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

/**
 * useState, значение которого хранится в localStorage (JSON).
 *  - parse проверяет/приводит прочитанное значение; вернул null → берётся fallback (повреждённые данные не ломают приложение);
 *  - ошибки записи (квота, приватный режим) не пробрасываются, состояние в памяти продолжает работать.
 * Ключ не должен меняться за время жизни компонента (при смене пользователя провайдеры пересоздаются — см. main.tsx).
 */
export function usePersistentState<T>(
  key: string,
  fallback: () => T,
  parse: (raw: unknown) => T | null = (r) => r as T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const v = parse(JSON.parse(raw));
        if (v !== null) return v;
      }
    } catch { /* повреждённое значение — используем fallback */ }
    return fallback();
  });

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* квота / storage недоступен */ }
  }, [key, value]);

  return [value, setValue];
}
