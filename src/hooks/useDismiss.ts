import { useEffect, type RefObject } from 'react';

/**
 * Закрытие всплывающего элемента: клик вне `ref` и клавиша Esc.
 * Клики внутри `ref` (в том числе по кнопке-триггеру, если она внутри) не закрывают элемент —
 * повторный клик по триггеру обрабатывается самим триггером.
 */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [ref, active, onClose]);
}
