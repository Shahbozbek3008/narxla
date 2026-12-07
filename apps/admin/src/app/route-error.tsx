import { Button } from '@e-master/ui';
import { useTranslations } from 'use-intl';

export function RouteError() {
  const t = useTranslations();

  return (
    <div className="grid min-h-dvh place-items-center p-5 text-center">
      <div>
        <p className="m-0 text-fg-2">{t('errors.generic')}</p>
        <Button size="lg" className="mt-4" onClick={() => window.location.reload()}>
          {t('admin.list.retry')}
        </Button>
      </div>
    </div>
  );
}
