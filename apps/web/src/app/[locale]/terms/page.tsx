import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { LegalPage } from '@/widgets/legal-page/legal-page';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('footer');
  return { title: t('terms') };
}

export default function TermsPage() {
  return <LegalPage document="terms" />;
}
