import { type ThemeTokens, site } from '@/config/site'

function tokens(t: ThemeTokens): string {
  return [
    `--background:${t.background}`,
    `--foreground:${t.foreground}`,
    `--muted:${t.muted}`,
    `--muted-foreground:${t.mutedForeground}`,
    `--border:${t.border}`,
    `--card:${t.card}`,
    `--accent:${t.accent}`,
    `--accent-foreground:${t.accentForeground}`,
    `--accent-soft:${t.accentSoft}`,
    `--success:${t.success}`,
    `--success-soft:${t.successSoft}`,
    `--warning:${t.warning}`,
    `--warning-soft:${t.warningSoft}`
  ].join(';')
}

/** The look from site.config.json as CSS variables, light and dark. */
export function ThemeStyle() {
  const css = `:root{${tokens(site.look.light)};--radius:${site.look.radius};color-scheme:light}.dark{${tokens(site.look.dark)};color-scheme:dark}`
  return <style dangerouslySetInnerHTML={{ __html: css }} />
}
