import type { ReactNode } from 'react';
import { ProductImage } from '@/src/components/ProductImage';

interface PageHeroProps {
  title: string;
  description?: ReactNode;
  image: string;
  children?: ReactNode;
}

/** Shared look for buttons and links placed inside a PageHero. */
export const PAGE_HERO_ACTION_CLASS =
  'inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface/90 px-5 py-2.5 text-sm font-semibold text-ink shadow-soft backdrop-blur transition-colors hover:border-accent hover:text-accent-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

/**
 * Full-width photo banner for inner pages, a shorter take on the landing hero:
 * the studio photo fills a compact band under a light canvas-colored veil, text centered on top.
 */
export function PageHero({ title, description, image, children }: PageHeroProps) {
  return (
    <section className="relative w-full overflow-hidden border-b border-line">
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <ProductImage src={image} alt="" className="h-full w-full" />
        <div className="absolute inset-0 bg-canvas/65" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-8 text-center sm:py-10 sm:px-6">
        <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-ink sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{description}</p>
        )}
        {children && <div className="mt-5 flex flex-wrap items-center justify-center gap-3">{children}</div>}
      </div>
    </section>
  );
}
