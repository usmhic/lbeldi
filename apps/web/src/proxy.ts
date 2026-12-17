import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Picks the visitor's language (Arabic, French or English) and keeps it in the URL.
export default createMiddleware(routing);

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
