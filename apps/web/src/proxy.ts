import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Picks the visitor's language (English, French, Spanish or Arabic) and keeps it in the URL.
export default createMiddleware(routing);

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
