import { getClient } from '@/lib/sanity/client'
import { getSanityEnv } from '@/lib/sanity/env'
import { defineEnableDraftMode } from 'next-sanity/draft-mode'

/** The Studio's Presentation tool calls this to show drafts. Needs SANITY_API_READ_TOKEN. */
const env = getSanityEnv()
const client = getClient()

export const GET =
  env?.readToken && client
    ? defineEnableDraftMode({ client: client.withConfig({ token: env.readToken }) }).GET
    : () =>
        new Response('Draft mode needs NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_READ_TOKEN', {
          status: 503
        })
