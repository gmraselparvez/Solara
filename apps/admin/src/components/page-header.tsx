import type { ReactNode } from "react";

/** Title row at the top of every dashboard page: same size and spacing everywhere. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
      <div className="max-w-2xl">
        <h1 className="text-title text-brand">{title}</h1>
        {description ? <p className="mt-2 text-body text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}
