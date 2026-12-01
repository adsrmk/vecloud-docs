import { DocumentationLayout } from '@/components/documentation-layout';
import { isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function Layout({
  children,
  params,
}: LayoutProps<'/[lang]/docs'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <DocumentationLayout locale={lang}>{children}</DocumentationLayout>;
}
