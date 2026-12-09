import { LOCALE_LABELS, LOCALES } from '@e-master/i18n';
import { cn, Dialog, DialogContent, DialogDescription, DialogTitle, PathIcon, toggleTheme, useDocumentTheme } from '@e-master/ui';
import { Languages, LogOut, Moon, Search, Sun } from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSignOut } from '@/entities/session';
import { RecordVisualMark, useRecordSummary } from '@/entities/record';
import { NAV_ITEMS } from '@/shared/config/nav';
import { ROUTES } from '@/shared/config/routes';
import { useSetLocale } from '@/shared/i18n/locale-context';
import { useNow } from '@/shared/lib/use-now';
import { useRecordSearch } from './use-record-search';

type Group = 'pages' | 'records' | 'actions';

type PaletteItem = { id: string; group: Group; label: string; hint?: string; icon: ReactNode; run: () => void };

const GROUPS: Group[] = ['records', 'pages', 'actions'];

const matches = (label: string, query: string) => label.toLocaleLowerCase().includes(query.toLocaleLowerCase());

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded border border-line-2 bg-s2 px-1.5 font-mono text-[10px] leading-[18px] text-fg-2">{children}</kbd>;
}

function usePaletteItems(query: string, close: () => void) {
  const t = useTranslations();
  const navigate = useNavigate();
  const locale = useLocale();
  const setLocale = useSetLocale();
  const theme = useDocumentTheme();
  const signOut = useSignOut();
  const summarize = useRecordSummary(useNow());
  const search = useRecordSearch(query);

  const items = useMemo(() => {
    const act = (run: () => void) => () => {
      close();
      run();
    };
    const pages: PaletteItem[] = NAV_ITEMS.map((item) => ({
      id: `page:${item.key}`,
      group: 'pages',
      label: t(`admin.nav.${item.key}`),
      icon: <PathIcon d={item.icon} size={16} />,
      run: act(() => navigate(item.href)),
    }));
    const records: PaletteItem[] = search.records.map(({ kind, record }) => {
      const summary = summarize(kind, record);
      return {
        id: `record:${kind}:${record.id}`,
        group: 'records',
        label: summary.title,
        hint: `${t(`admin.kinds.${kind}`)} · ${summary.subtitle}`,
        icon: <RecordVisualMark visual={summary.visual} />,
        run: act(() => navigate(`${ROUTES.list(kind)}?review=${kind}:${record.id}`)),
      };
    });
    const actions: PaletteItem[] = [
      {
        id: 'action:theme',
        group: 'actions',
        label: t('admin.palette.theme'),
        icon: theme === 'dark' ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />,
        run: act(() => toggleTheme(theme)),
      },
      ...LOCALES.filter((item) => item !== locale).map<PaletteItem>((item) => ({
        id: `action:locale:${item}`,
        group: 'actions',
        label: t('admin.palette.language', { locale: LOCALE_LABELS[item] }),
        icon: <Languages size={16} strokeWidth={1.5} />,
        run: act(() => setLocale(item)),
      })),
      {
        id: 'action:logout',
        group: 'actions',
        label: t('admin.palette.logout'),
        icon: <LogOut size={16} strokeWidth={1.5} />,
        run: act(() => signOut.mutate(undefined, { onSettled: () => navigate(ROUTES.login, { replace: true }) })),
      },
    ];
    return [...records, ...pages.filter((item) => matches(item.label, query)), ...actions.filter((item) => matches(item.label, query))];
  }, [t, navigate, search.records, summarize, theme, locale, setLocale, signOut, query, close]);

  return { items, searching: search.searching };
}

function PaletteBody({ close }: { close: () => void }) {
  const t = useTranslations('admin.palette');
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const { items, searching } = usePaletteItems(query, close);
  const current = Math.min(active, Math.max(items.length - 1, 0));

  const changeQuery = (value: string) => {
    setQuery(value);
    setActive(0);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current + step + items.length) % Math.max(items.length, 1));
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      items[current]?.run();
    }
  };

  useEffect(() => {
    document.getElementById(`${listId}-${current}`)?.scrollIntoView({ block: 'nearest' });
  }, [listId, current]);

  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-line px-4">
        <Search size={17} strokeWidth={1.5} className="shrink-0 text-fg-3" />
        <input
          autoFocus
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t('placeholder')}
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={items.length ? `${listId}-${current}` : undefined}
          className="h-[52px] min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-fg-3"
        />
        {searching && <span className="text-xs text-fg-3">{t('searching')}</span>}
      </div>
      <div id={listId} role="listbox" aria-label={t('title')} className="max-h-[min(420px,60vh)] overflow-y-auto p-1.5">
        {items.length === 0 && !searching && <div className="px-3 py-8 text-center text-sm text-fg-3">{t('empty')}</div>}
        {GROUPS.map((group) => {
          const groupItems = items.filter((item) => item.group === group);
          if (groupItems.length === 0) return null;
          return (
            <div key={group} role="presentation">
              <div className="px-2.5 pt-2.5 pb-1 font-mono text-[10px] tracking-[.06em] text-fg-3 uppercase">{t(group)}</div>
              {groupItems.map((item) => {
                const index = items.indexOf(item);
                const selected = index === current;
                return (
                  <div
                    key={item.id}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(index)}
                    onClick={item.run}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors duration-100',
                      selected ? 'bg-s3 text-fg' : 'text-fg-2',
                    )}
                  >
                    <span className="grid size-8 shrink-0 place-items-center text-fg-3">{item.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-fg">{item.label}</span>
                      {item.hint && <span className="block truncate text-xs text-fg-3">{item.hint}</span>}
                    </span>
                    {selected && <span className="text-fg-3">↵</span>}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="hidden flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line px-4 py-2.5 text-[11px] text-fg-3 min-[900px]:flex">
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          {t('hintNavigate')}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd>
          {t('hintOpen')}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>J</Kbd>
          <Kbd>K</Kbd>
          {t('hintRows')}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>A</Kbd>
          {t('hintApprove')}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>R</Kbd>
          {t('hintReject')}
        </span>
      </div>
    </>
  );
}

export function CommandPalette({ wide }: { wide: boolean }) {
  const t = useTranslations('admin.palette');
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
        return;
      }
      if (event.key === '/' && !isEditable(event.target) && !document.querySelector('[role="dialog"]')) {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('title')}
        className={cn(
          'flex h-8 items-center gap-2 rounded-lg border border-line text-[13px] text-fg-3 transition-[border-color,color,scale] hover:border-line-2 hover:text-fg-2 active:scale-[.97]',
          wide ? 'w-[min(280px,30vw)] px-2.5' : 'w-8 justify-center',
        )}
      >
        <Search size={15} strokeWidth={1.5} className="shrink-0" />
        {wide && (
          <>
            <span className="flex-1 text-left">{t('open')}</span>
            <Kbd>⌘K</Kbd>
          </>
        )}
      </button>
      <DialogContent showClose={false} className="max-w-[560px] self-start p-0 min-[900px]:mt-[12vh]">
        <DialogTitle className="sr-only">{t('title')}</DialogTitle>
        <DialogDescription className="sr-only">{t('placeholder')}</DialogDescription>
        {open && <PaletteBody close={close} />}
      </DialogContent>
    </Dialog>
  );
}
