import { Inter } from 'next/font/google'

/*
 * Fonts for the `clean` look. The launch-site skill rewrites this file when you pick another look
 * or font; any Google font works (https://fonts.google.com). Variables: --font-body, --font-heading,
 * --font-code (the last two fall back to the body font when unset).
 */
const body = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-body', display: 'swap' })

export const fontVariables = [body.variable].join(' ')
