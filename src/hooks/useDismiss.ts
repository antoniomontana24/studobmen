import { useEffect, useRef, type RefObject } from 'react';

/**
 * Закрытие всплывающего элемента: клик вне `ref` и клавиша Esc.
 * Клики внутри `ref` (в том числе по кнопке-триггеру, если она внутри) не закрывают элемент —
 * повторный клик по триггеру обрабатывается самим триггером.
 * onClose хранится в ref, поэтому inline-стрелка не заставляет переподписываться на каждый рендер.
 */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) closeRef.current();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, active]);
}
