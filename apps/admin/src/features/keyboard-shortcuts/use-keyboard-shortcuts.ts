import { useEffect } from 'react';

const ROW = '[data-row]';
const DIALOG = '[role="dialog"]';
const SIDE_PANEL = '[data-side-panel]';
const REVIEW_PARAM = 'review';
const NEXT = 'j';
const PREVIOUS = 'k';

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

const visibleRows = () => [...document.querySelectorAll<HTMLElement>(ROW)].filter((row) => row.offsetParent !== null);

const topDialog = () => [...document.querySelectorAll<HTMLElement>(DIALOG)].at(-1) ?? null;

export function useKeyboardShortcuts() {
  useEffect(() => {
    let cursor = -1;

    const step = (direction: 1 | -1, dialog: HTMLElement | null) => {
      const rows = visibleRows();
      if (rows.length === 0) return false;
      const reviewing = new URLSearchParams(window.location.search).get(REVIEW_PARAM);
      const current = dialog ? rows.findIndex((row) => row.dataset.row === reviewing) : rows.indexOf(document.activeElement as HTMLElement);
      const from = current >= 0 ? current : Math.min(cursor, rows.length - 1);
      cursor = from < 0 ? (direction === 1 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, from + direction));
      const row = rows[cursor]!;
      if (dialog) row.click();
      else {
        row.focus({ preventScroll: true });
        row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      return true;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || isEditable(event.target)) return;
      const key = event.key.toLowerCase();
      const dialog = topDialog();

      if (key === NEXT || key === PREVIOUS) {
        if (dialog && !dialog.matches(SIDE_PANEL)) return;
        if (step(key === NEXT ? 1 : -1, dialog)) event.preventDefault();
        return;
      }

      const action = (dialog ?? document).querySelector<HTMLButtonElement>(`[data-hotkey="${key}"]:not(:disabled)`);
      if (!action) return;
      event.preventDefault();
      action.click();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
}
