import type { ReactNode } from 'react';

/** Account, dashboard and admin pages share a simple centred container. */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return <div className="container-page py-10">{children}</div>;
}
