/**
 * Creates (or updates) the webhook that tells the site to refresh when content is published.
 * Run from the site folder with your own Sanity sign-in, no token needed (the launch-site skill's
 * `webhook.mjs` runs it for you on any OS):
 *
 *   npx sanity exec sanity/setup-webhook.ts --with-user-token
 *
 * The site address comes from SITE_URL or NEXT_PUBLIC_SITE_URL in .env.local; CHECK=1 shows the
 * webhook's last deliveries instead.
 * The secret comes from SANITY_REVALIDATE_SECRET in .env.local and is never printed.
 */
import { readFileSync } from 'node:fs'
import { getCliClient } from 'sanity/cli'
import { siteConfig as site } from '../siteConfig'

const NAME = `${site.name} site refresh`
const TYPES = [
  'post',
  'author',
  'topic',
  'helpArticle',
  'helpCategory',
  'changelogEntry',
  'legalPage',
  'redirect'
]

type Hook = { id: string; name: string; url: string; isDisabled?: boolean }
type Attempt = {
  createdAt: string
  resultCode: number | null
  isFailure: boolean
  resultBody: string | null
}

function envValue(name: string): string | undefined {
  try {
    const line = readFileSync('.env.local', 'utf8')
      .split('\n')
      .find((l) => l.startsWith(`${name}=`))
    return line?.slice(name.length + 1).trim() || undefined
  } catch {
    return undefined
  }
}

async function main() {
  const client = getCliClient({ apiVersion: '2025-02-19' })
  const { projectId, dataset } = client.config()
  if (!projectId) throw new Error('no Sanity project: set sanity.projectId in site.config.json')
  const base = `/hooks/projects/${projectId}`
  const hooks = await client.request<Hook[]>({ uri: base })
  const existing = hooks.find((h) => h.name === NAME)

  if (process.env.CHECK) {
    if (!existing) return console.log('no site webhook yet')
    const attempts = await client.request<Attempt[]>({
      uri: `${base}/${existing.id}/attempts?limit=5`
    })
    console.log(`${existing.name} → ${existing.url}${existing.isDisabled ? ' (disabled)' : ''}`)
    for (const a of attempts)
      console.log(
        `  ${a.createdAt} ${a.resultCode ?? 'no response'} ${a.isFailure ? 'FAILED' : 'ok'} ${(a.resultBody ?? '').slice(0, 120)}`
      )
    if (!attempts.length) console.log('  no deliveries yet: publish a document to trigger one')
    return
  }

  const siteUrl = (process.env.SITE_URL || envValue('NEXT_PUBLIC_SITE_URL') || '').replace(
    /\/$/,
    ''
  )
  if (!/^https:\/\//.test(siteUrl))
    throw new Error('set SITE_URL to the public https address of the site')
  const secret = envValue('SANITY_REVALIDATE_SECRET')
  if (!secret)
    throw new Error(
      'SANITY_REVALIDATE_SECRET is missing in .env.local (node env.mjs secret SANITY_REVALIDATE_SECRET)'
    )

  const body = {
    type: 'document',
    name: NAME,
    description:
      'Created by the launch-site skill: refreshes pages, the sitemap, RSS and llms.txt on publish.',
    url: `${siteUrl}/api/revalidate`,
    dataset: dataset || 'production',
    apiVersion: 'v2025-02-19',
    httpMethod: 'POST',
    includeDrafts: false,
    rule: {
      on: ['create', 'update', 'delete'],
      filter: `_type in ${JSON.stringify(TYPES)}`,
      projection: '{_type, slug, language}'
    },
    secret,
    isDisabledByUser: false
  }
  const hook = existing
    ? await client.request<Hook>({ uri: `${base}/${existing.id}`, method: 'PATCH', body })
    : await client.request<Hook>({ uri: base, method: 'POST', body })
  console.log(`${existing ? 'updated' : 'created'} webhook "${hook.name}" → ${hook.url}`)
}

main().catch((error: Error & { statusCode?: number }) => {
  console.error(`setup-webhook: ${error.statusCode ? `${error.statusCode} ` : ''}${error.message}`)
  process.exit(1)
})
