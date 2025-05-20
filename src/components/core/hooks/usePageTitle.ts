'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { breadcrumbsState } from '../../breadcrumbs';

export default function usePageTitle(title: string) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  const href = `${pathname}${search ? `?${search}` : ''}`;

  useEffect(() => {
    const index = breadcrumbsState.breadcrumbs.findIndex((breadcrumb) => breadcrumb.href?.startsWith(pathname));
    if (index === -1) {
      breadcrumbsState.breadcrumbs.push({
        title,
        href,
      });
    } else {
      breadcrumbsState.breadcrumbs[index] = {
        title,
        href,
      };
      breadcrumbsState.breadcrumbs = breadcrumbsState.breadcrumbs.slice(0, index + 1);
    }

    document.title = title;
    setTimeout(() => {
      document.title = title;
    }, 600);
  }, [href, pathname, title]);

  return null;
}
