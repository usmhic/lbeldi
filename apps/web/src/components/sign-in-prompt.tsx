'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Icon } from './icons';
import { useSession } from './providers';

/**
 * Shown in place of a page that needs an account: its title, what to do, and a way back to it.
 * Someone signed in with another kind of account is told so instead of being asked to sign in.
 */
export function SignInPrompt({ title, message }: { title: string; message?: string }) {
  const t = useTranslations();
  const pathname = usePathname();
  const { user } = useSession();
  return (
    <div className="container-page py-16 text-center md:py-24">
      <span className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-madder-soft text-madder">
        <Icon name={user ? 'lock' : 'user'} className="h-7 w-7" />
      </span>
      <h1 className="mb-2 font-display text-2xl font-semibold">{title}</h1>
      <p className="mx-auto mb-8 max-w-md text-muted">
        {user ? t('auth.wrongAccount') : (message ?? t('auth.signInToContinue'))}
      </p>
      {user ? (
        <Link href="/" className="btn">
          {t('nav.home')}
        </Link>
      ) : (
        <Link href={{ pathname: '/login', query: { next: pathname } }} className="btn">
          {t('nav.login')}
        </Link>
      )}
    </div>
  );
}
