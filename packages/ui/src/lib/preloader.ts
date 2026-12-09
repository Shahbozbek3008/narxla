/**
 * Session cookie (no Max-Age/Expires): shared by every tab, cleared when the browser closes.
 * The server reads it to skip rendering the intro on repeat loads within the same session.
 */
export const PRELOADER_COOKIE = 'em-intro';
