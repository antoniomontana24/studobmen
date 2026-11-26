import { useEffect, useRef } from 'react';

interface Props {
  title: string;
  text: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Модальное подтверждение опасного действия. Фокус — на «Отмена», Esc и клик по фону отменяют. */
export function ConfirmDialog({ title, text, confirmLabel = 'Удалить', cancelLabel = 'Отмена', onConfirm, onCancel }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="dialog" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="dialog__box" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" aria-describedby="dlg-text">
        <h2 id="dlg-title">{title}</h2>
        <p id="dlg-text" className="muted">{text}</p>
        <div className="dialog__actions">
          <button ref={cancelRef} className="btn btn--outline" onClick={onCancel}>{cancelLabel}</button>
          <button className="btn btn--danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
