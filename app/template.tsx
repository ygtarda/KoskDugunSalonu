import type { ReactNode } from 'react';

export default function PageTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="page-accent" aria-hidden="true" />
      <div className="page-enter">{children}</div>
    </>
  );
}
