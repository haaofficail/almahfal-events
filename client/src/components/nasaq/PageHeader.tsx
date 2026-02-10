import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div
      className="nasaq-fade-in"
      style={{
        borderBottom: '1px solid var(--nasaq-border-light)',
        background: 'var(--nasaq-surface)',
      }}
    >
      <div className="px-6 lg:px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-xl font-bold tracking-tight"
              style={{
                color: 'var(--nasaq-text)',
                fontFamily: 'var(--nasaq-font-family-heading)',
              }}
            >
              {title}
            </h1>
            {description && (
              <p
                className="mt-1 text-[13px]"
                style={{ color: 'var(--nasaq-text-secondary)' }}
              >
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
