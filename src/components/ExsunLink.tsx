'use client';

import { AnchorHTMLAttributes, PropsWithChildren, useEffect, useRef } from 'react';

import { NewsPlacement, buildExsunUrl, resolveAdParams } from '@/lib/exsun-url';

interface ExsunLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Ссылка на exsun.net (без рекламных параметров — они добавятся на клиенте) */
  href: string;
  /** Место размещения ссылки — уходит на ExSun в параметре from_news */
  placement: NewsPlacement;
}

/**
 * Ссылка на основной сайт ExSun с сохранением рекламных меток.
 *
 * Маркер from_news есть в ссылке сразу. Сайт статически пререндерится,
 * поэтому рекламные метки входа доступны только на клиенте: после гидрации
 * href пересобирается с метками utm и yclid текущего визита.
 */
export function ExsunLink({
  href,
  placement,
  children,
  ...rest
}: PropsWithChildren<ExsunLinkProps>) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.href = buildExsunUrl(
        href,
        resolveAdParams(window.location.search),
        placement
      );
    }
  }, [href, placement]);

  return (
    <a
      ref={ref}
      href={buildExsunUrl(href, '', placement)}
      target="_blank"
      rel="noopener noreferrer"
      {...rest}
    >
      {children}
    </a>
  );
}
