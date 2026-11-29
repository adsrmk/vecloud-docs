import Image from 'next/image';
import screenshotDimensions from '@/lib/screenshot-dimensions.json';

import {
  optimizedScreenshotRoot,
  screenshotRevision,
  screenshotWebpQuality,
  screenshotWidths,
} from '@/lib/screenshot-variants.mjs';
const dimensions: Record<string, { width: number; height: number; density?: number }> =
  screenshotDimensions;

export function PortalScreenshot({
  name,
  alt,
  caption,
}: {
  name: string;
  alt: string;
  caption: string;
}) {
  const { width, height, density = 1 } = dimensions[name];
  const displayWidth = Math.min(Math.round(width / density), 900);
  const widths = screenshotWidths(width);
  const sizes = `auto, (max-width: 767px) calc(100vw - 32px), ${displayWidth}px`;
  return (
    <figure
      className="portal-screenshot not-prose mx-auto grid w-full"
      style={{ maxWidth: displayWidth }}
    >
      {(['light', 'dark'] as const).map((theme) => {
        const original = `/screenshots/${name}-${theme}.jpg?v=${screenshotRevision}`;
        const stem = `${optimizedScreenshotRoot}/${name}-${theme}`;
        return (
          <a
            key={theme}
            href={original}
            className={
              theme === 'light'
                ? 'col-start-1 row-start-1 block dark:hidden'
                : 'col-start-1 row-start-1 hidden dark:block'
            }
            target="_blank"
            rel="noreferrer"
            aria-label={alt}
          >
            {process.env.NODE_ENV === 'production' ? (
              // The build has already generated these responsive WebP files.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`${stem}-${widths.at(-1)}.webp`}
                srcSet={widths.map((size) => `${stem}-${size}.webp ${size}w`).join(', ')}
                sizes={sizes}
                alt={alt}
                width={width}
                height={height}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <Image src={original} alt={alt} width={width} height={height}
                quality={screenshotWebpQuality} sizes={sizes} />
            )}
          </a>
        );
      })}
      <figcaption className="col-start-1 row-start-2">{caption}</figcaption>
    </figure>
  );
}
