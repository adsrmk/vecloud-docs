'use client';

import type { ComponentProps } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { FrameworkProvider, type Framework } from 'fumadocs-core/framework';
import { RootProvider } from 'fumadocs-ui/provider/base';
import { i18n } from '@/lib/i18n';

const defaultPrefix = new RegExp(`^/${i18n.defaultLanguage}(?=/|$)`);

/**
 * English guides are built as `/en/docs` and served as `/docs`. Without the same
 * path in both, React discards the server HTML of every English guide.
 */
function usePublicPathname() {
  return usePathname().replace(defaultPrefix, '') || '/';
}

export function DocsProvider(props: ComponentProps<typeof RootProvider>) {
  return (
    <FrameworkProvider
      usePathname={usePublicPathname}
      useRouter={useRouter}
      useParams={useParams}
      Link={Link as Framework['Link']}
      Image={Image as Framework['Image']}
    >
      <RootProvider {...props} />
    </FrameworkProvider>
  );
}
