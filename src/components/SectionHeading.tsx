import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  id?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({ eyebrow, title, lead, id, align = 'left' }: SectionHeadingProps) {
  return (
    <div className={`section-heading${align === 'center' ? ' section-heading--center' : ''}`}>
      <p className="eyebrow">
        <span className="eyebrow__line" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 id={id}>{title}</h2>
      {lead ? <p className="section-heading__lead">{lead}</p> : null}
    </div>
  );
}
