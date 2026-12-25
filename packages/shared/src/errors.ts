/** What to tell people when the API refuses a request. Its own messages are English, for developers. */
const BY_STATUS: Record<number, string> = {
  400: 'errors.invalid',
  401: 'errors.signInAgain',
  403: 'errors.notAllowed',
  404: 'errors.gone',
  409: 'errors.changed',
  413: 'errors.fileTooLarge',
  429: 'errors.tooMany',
};

/**
 * The message key for a failed request. `error` is whatever was thrown: an error with a `status`
 * came from the API, any other means it could not be reached. `special` names the statuses that
 * mean something precise on the screen at hand.
 */
export function errorMessageKey(error: unknown, special: Record<number, string> = {}): string {
  const status = (error as { status?: unknown } | null)?.status;
  if (typeof status !== 'number') return 'errors.offline';
  return special[status] ?? BY_STATUS[status] ?? 'common.error';
}
