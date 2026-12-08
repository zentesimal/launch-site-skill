// Brand colours → the site's light and dark colour tokens, with WCAG contrast guaranteed.
// Pure functions, no dependencies; `site.mjs brand` is the command that uses them.

export const MIN_CONTRAST = 4.5

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

export function parseHex(value) {
  const m = String(value ?? '')
    .trim()
    .match(HEX_RE)
  if (!m) return null
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}

export function normalizeHex(value) {
  const rgb = parseHex(value)
  return rgb ? toHex(rgb) : null
}

const toHex = (rgb) =>
  '#' +
  rgb
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')

function luminance(hex) {
  const [r, g, b] = parseHex(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export const isLight = (hex) => luminance(hex) > 0.4

/** `amount` of the way from `a` to `b` (0 = a, 1 = b), in sRGB. */
export function mix(a, b, amount) {
  const x = parseHex(a)
  const y = parseHex(b)
  return toHex(x.map((c, i) => c + (y[i] - c) * amount))
}

function toHsl(hex) {
  const [r, g, b] = parseHex(hex).map((c) => c / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h =
    max === r
      ? ((g - b) / d + (g < b ? 6 : 0)) / 6
      : max === g
        ? ((b - r) / d + 2) / 6
        : ((r - g) / d + 4) / 6
  return [h, s, l]
}

function fromHsl([h, s, l]) {
  if (s === 0) return toHex([l * 255, l * 255, l * 255])
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const channel = (t) => {
    t = (t + 1) % 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return toHex([channel(h + 1 / 3), channel(h), channel(h - 1 / 3)].map((c) => c * 255))
}

/**
 * Darken (on light backgrounds) or lighten (on dark ones) `color`, keeping its hue, until it reads
 * at `min` contrast against every colour in `against`. Returns the colour unchanged when it already does.
 */
export function readableOn(color, against, min = MIN_CONTRAST) {
  const worst = (c) => Math.min(...against.map((bg) => contrast(c, bg)))
  if (worst(color) >= min) return color
  const darken = isLight(against[0])
  const [h, s, l] = toHsl(color)
  for (let step = 1; step <= 100; step++) {
    const next = fromHsl([h, s, Math.min(1, Math.max(0, l + (darken ? -step : step) / 100))])
    if (worst(next) >= min) return next
  }
  return darken ? '#000000' : '#ffffff'
}

/**
 * White or a near-black of the accent's hue on `bg`, whichever reads better. On mid-tones the tinted
 * near-black can fall just short, so pure black is the fallback: white or black always clears 4.5:1.
 */
function textOn(bg, dark) {
  const best = contrast('#ffffff', bg) >= contrast(dark, bg) ? '#ffffff' : dark
  if (contrast(best, bg) >= MIN_CONTRAST) return best
  return contrast('#ffffff', bg) >= contrast('#000000', bg) ? '#ffffff' : '#000000'
}

/**
 * The 13 tokens for one theme. `base` is the preset's tokens for that theme (neutrals, success and
 * warning are kept from it); `accent` and `background` are the brand's.
 */
function theme(base, { accent, background }, mode) {
  const bg = background ?? base.background
  const customBg = !!background && background !== base.background
  const fg = readableOn(base.foreground, [bg])
  const card = customBg
    ? mode === 'light'
      ? mix(bg, '#ffffff', 0.5)
      : mix(bg, '#ffffff', 0.03)
    : base.card
  const muted = customBg ? mix(bg, fg, mode === 'light' ? 0.05 : 0.06) : base.muted
  const border = customBg ? mix(bg, fg, mode === 'light' ? 0.13 : 0.16) : base.border
  const mutedForeground = readableOn(customBg ? mix(fg, bg, 0.35) : base.mutedForeground, [
    bg,
    card,
    muted
  ])
  // accent is also link and label text, so it must read on the page and on its own tint; the tint
  // comes from the brand colour as given, so adjusting the accent can't move it
  const accentSoft = mix(accent, bg, mode === 'light' ? 0.93 : 0.82)
  const accentColor = readableOn(accent, [bg, card, accentSoft])
  const [hue, saturation] = toHsl(accentColor)
  const dark = fromHsl([hue, Math.min(saturation, 0.5), 0.08])
  return {
    background: bg,
    foreground: fg,
    muted,
    mutedForeground,
    border,
    card,
    accent: accentColor,
    accentForeground: textOn(accentColor, dark),
    accentSoft,
    success: base.success,
    successSoft: base.successSoft,
    warning: base.warning,
    warningSoft: base.warningSoft
  }
}

/**
 * Light and dark tokens from a brand accent (required) and optional backgrounds.
 * `base` is a preset's `look` (`{ light, dark }`). A background that is light becomes the light
 * theme's page colour; a dark one becomes the dark theme's.
 */
export function brandLook(base, { accent, background, darkBackground } = {}) {
  const a = normalizeHex(accent)
  if (!a) throw new Error(`"${accent}" isn't a hex colour like #e11d48`)
  let lightBg = null
  let darkBg = normalizeHex(darkBackground)
  const bg = normalizeHex(background)
  if (background && !bg) throw new Error(`"${background}" isn't a hex colour`)
  if (darkBackground && !darkBg) throw new Error(`"${darkBackground}" isn't a hex colour`)
  if (bg) {
    if (isLight(bg)) lightBg = bg
    else darkBg = darkBg ?? bg
  }
  return {
    light: theme(base.light, { accent: a, background: lightBg }, 'light'),
    dark: theme(base.dark, { accent: a, background: darkBg }, 'dark')
  }
}

/** Every text pairing the site uses, with its contrast; `ok` is false below 4.5:1. */
export function contrastReport(t) {
  const pairs = [
    ['foreground', 'background'],
    ['foreground', 'card'],
    ['mutedForeground', 'background'],
    ['mutedForeground', 'card'],
    ['mutedForeground', 'muted'],
    ['accent', 'background'],
    ['accent', 'card'],
    ['accent', 'accentSoft'],
    ['accentForeground', 'accent']
  ]
  return pairs.map(([text, bg]) => {
    const ratio = contrast(t[text], t[bg])
    return { text, bg, ratio: Math.round(ratio * 100) / 100, ok: ratio >= MIN_CONTRAST }
  })
}
