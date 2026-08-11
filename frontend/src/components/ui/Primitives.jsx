export function Card({ children, className = '', as: As = 'div', ...rest }) {
  return (
    <As className={`bg-surface border border-line rounded-md2 shadow-card ${className}`} {...rest}>
      {children}
    </As>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex items-start justify-between gap-6 mb-6">
      <div>
        {eyebrow && <div className="text-xs font-medium uppercase tracking-wide text-teal mb-1">{eyebrow}</div>}
        <h1 className="font-display text-[26px] leading-tight text-ink">{title}</h1>
        {description && <p className="text-sm text-muted mt-1.5 max-w-xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

const BADGE_TONES = {
  teal: 'bg-teal-soft text-teal-dark',
  amber: 'bg-amber-soft text-amber',
  clay: 'bg-clay-soft text-clay',
  indigo: 'bg-indigo-soft text-indigo',
  sage: 'bg-sage-soft text-sage',
  neutral: 'bg-paper text-muted border border-line',
};

export function Badge({ tone = 'neutral', children }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${BADGE_TONES[tone] || BADGE_TONES.neutral}`}>
      {children}
    </span>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <Card className="p-10 text-center">
      <p className="font-display text-lg text-ink mb-1">{title}</p>
      {description && <p className="text-sm text-muted max-w-sm mx-auto mb-4">{description}</p>}
      {action}
    </Card>
  );
}

export function Button({ children, variant = 'primary', className = '', ...rest }) {
  const base = 'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-teal text-white hover:bg-teal-dark',
    secondary: 'bg-white border border-line text-ink hover:border-teal/50',
    ghost: 'text-teal hover:bg-teal-soft',
    danger: 'bg-clay text-white hover:opacity-90',
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse bg-line/60 rounded ${className}`} />;
}

export function Why({ text }) {
  return (
    <details className="group mt-1">
      <summary className="cursor-pointer text-xs text-teal hover:text-teal-dark list-none inline-flex items-center gap-1 select-none">
        <span className="border-b border-dashed border-teal/50">Why this score</span>
      </summary>
      <p className="text-xs text-muted mt-1.5 leading-relaxed">{text}</p>
    </details>
  );
}
