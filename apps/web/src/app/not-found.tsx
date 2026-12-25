import { DEFAULT_LOCALE, MESSAGES } from '@lbeldi/shared';
import './globals.css';

const t = MESSAGES[DEFAULT_LOCALE];

/** For addresses outside every language, such as /old-page.html. The root layout has no <html>. */
export default function NotFound() {
  return (
    <html lang={DEFAULT_LOCALE}>
      <body className="font-sans antialiased">
        <main className="container-page py-24 text-center">
          <p className="mb-4 font-display text-6xl font-bold text-madder" aria-hidden>
            404
          </p>
          <h1 className="mb-2 font-display text-2xl font-semibold">{t.errors.notFoundTitle}</h1>
          <p className="mx-auto mb-8 max-w-md text-muted">{t.errors.notFoundBody}</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- another root layout */}
          <a href="/" className="btn">
            {t.nav.home}
          </a>
        </main>
      </body>
    </html>
  );
}
