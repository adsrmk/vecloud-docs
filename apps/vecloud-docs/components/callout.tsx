import type { ReactNode } from 'react';
import { CircleX, Info, TriangleAlert } from 'lucide-react';

const icons = { info: Info, warning: TriangleAlert, error: CircleX };

export function Callout({
  type = 'info',
  title,
  children,
}: {
  type?: keyof typeof icons;
  title?: string;
  children: ReactNode;
}) {
  const Icon = icons[type];
  return (
    <div className="docs-callout" data-type={type}>
      <Icon aria-hidden />
      <div>
        {title && <p className="docs-callout-title">{title}</p>}
        {children}
      </div>
    </div>
  );
}
