import { source } from '@/lib/source';
import { notFound } from 'next/navigation';
import { generateOGImage } from 'fumadocs-ui/og';
import { isLocale } from '@/lib/i18n';
import { appName } from '@/lib/shared';

export const dynamic = 'force-static';
export const revalidate = false;

export async function GET(
  _req: Request,
  { params }: RouteContext<'/og/docs/[lang]/[...slug]'>,
) {
  const { slug, lang } = await params;
  if (!isLocale(lang) || slug.at(-1) !== 'image.png') notFound();
  const page = source.getPage(slug.slice(0, -1), lang);
  if (!page || page.locale !== lang) notFound();

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: appName,
  });
}
