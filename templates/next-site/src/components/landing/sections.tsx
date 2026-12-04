import Image from 'next/image'
import Link from 'next/link'
import type {
  Link as CopyLink,
  CtaSection,
  FaqSection,
  FeaturesSection,
  HeroSection,
  LogosSection,
  PricingSection,
  Section,
  StepsSection,
  TestimonialsSection,
  TextSection
} from '@/content/types'
import type { Locale } from '@/lib/i18n'
import { localizeHref } from '@/lib/routes'
import { cn } from '@/lib/utils'
import { Check, ChevronDown } from 'lucide-react'
import { icons } from './icons'

/*
 * One component per section type in src/content/types.ts. A page is its sections in order.
 * Change the look of a section here; change its words in src/content/<locale>.ts.
 */

function Button({
  link,
  locale,
  variant = 'primary'
}: {
  link: CopyLink
  locale: Locale
  variant?: 'primary' | 'secondary'
}) {
  return (
    <Link
      href={localizeHref(link.href, locale)}
      className={cn(
        'inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-medium transition',
        variant === 'primary'
          ? 'bg-accent text-accent-foreground shadow-sm hover:opacity-90'
          : 'bg-card hover:bg-muted border'
      )}
    >
      {link.label}
    </Link>
  )
}

function Heading({
  eyebrow,
  title,
  subtitle,
  as = 'h2'
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  as?: 'h1' | 'h2'
}) {
  const Tag = as
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      {eyebrow ? (
        <p className="text-accent mb-3 text-sm font-semibold uppercase tracking-wider">{eyebrow}</p>
      ) : null}
      <Tag className="text-3xl font-semibold sm:text-4xl">{title}</Tag>
      {subtitle ? <p className="text-muted-foreground mt-4 text-lg">{subtitle}</p> : null}
    </div>
  )
}

function Hero({ section, locale }: { section: HeroSection; locale: Locale }) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(60%_60%_at_50%_0%,var(--accent-soft),transparent)]"
      />
      <div className="container-page py-20 text-center sm:py-28">
        {section.eyebrow ? (
          <p className="bg-card text-muted-foreground mx-auto mb-6 inline-flex rounded-full border px-3 py-1 text-xs font-medium">
            {section.eyebrow}
          </p>
        ) : null}
        <h1 className="mx-auto max-w-4xl text-4xl font-semibold leading-[1.05] sm:text-6xl">
          {section.title}
          {section.titleAccent ? (
            <span className="text-accent block">{section.titleAccent}</span>
          ) : null}
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg sm:text-xl">
          {section.subtitle}
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button link={section.primaryCta} locale={locale} />
          {section.secondaryCta ? (
            <Button link={section.secondaryCta} locale={locale} variant="secondary" />
          ) : null}
        </div>
        {section.note ? <p className="text-muted-foreground mt-4 text-sm">{section.note}</p> : null}
        {section.image ? (
          <div className="bg-card mx-auto mt-16 max-w-5xl overflow-hidden rounded-2xl border shadow-2xl">
            <Image
              src={section.image.src}
              alt={section.image.alt}
              width={section.image.width}
              height={section.image.height}
              priority
              className="h-auto w-full"
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}

function Logos({ section }: { section: LogosSection }) {
  return (
    <section className="container-page py-10">
      <p className="text-muted-foreground mb-6 text-center text-sm">{section.title}</p>
      <ul className="text-muted-foreground/80 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-lg font-semibold">
        {section.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

function Features({ section }: { section: FeaturesSection }) {
  return (
    <section id={section.id} className="container-page py-20">
      <Heading eyebrow={section.eyebrow} title={section.title} subtitle={section.subtitle} />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {section.items.map((item) => {
          const Icon = icons[item.icon] ?? icons.sparkles
          return (
            <li key={item.title} className="bg-card rounded-2xl border p-6">
              <span className="bg-accent-soft text-accent mb-4 flex size-10 items-center justify-center rounded-lg">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="text-muted-foreground mt-2">{item.description}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Steps({ section }: { section: StepsSection }) {
  return (
    <section id={section.id} className="container-page py-20">
      <Heading eyebrow={section.eyebrow} title={section.title} subtitle={section.subtitle} />
      <ol className="grid gap-6 md:grid-cols-3">
        {section.items.map((item, index) => (
          <li key={item.title} className="bg-card relative rounded-2xl border p-6">
            <span className="bg-accent text-accent-foreground mb-4 flex size-9 items-center justify-center rounded-full text-sm font-semibold">
              {index + 1}
            </span>
            <h3 className="text-lg font-semibold">{item.title}</h3>
            <p className="text-muted-foreground mt-2">{item.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Testimonials({ section }: { section: TestimonialsSection }) {
  return (
    <section className="container-page py-20">
      <Heading title={section.title} />
      <ul className="grid gap-6 md:grid-cols-3">
        {section.items.map((item) => (
          <li key={item.name}>
            <figure className="bg-card h-full rounded-2xl border p-6">
              <blockquote className="text-pretty">“{item.quote}”</blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold">{item.name}</span>
                {item.role ? <span className="text-muted-foreground"> · {item.role}</span> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Pricing({ section, locale }: { section: PricingSection; locale: Locale }) {
  return (
    <section id={section.id} className="container-page py-20">
      <Heading eyebrow={section.eyebrow} title={section.title} subtitle={section.subtitle} />
      <ul
        className={cn(
          'mx-auto grid gap-6',
          section.plans.length === 2 ? 'max-w-4xl md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
        )}
      >
        {section.plans.map((plan) => (
          <li
            key={plan.name}
            className={cn(
              'bg-card relative flex flex-col rounded-2xl border p-8',
              plan.highlighted && 'border-accent ring-accent shadow-xl ring-1'
            )}
          >
            {plan.badge ? (
              <span className="bg-accent text-accent-foreground absolute -top-3 left-8 rounded-full px-3 py-1 text-xs font-semibold">
                {plan.badge}
              </span>
            ) : null}
            <h3 className="text-lg font-semibold">{plan.name}</h3>
            <p className="text-muted-foreground mt-1 text-sm">{plan.description}</p>
            <p className="mt-6">
              <span className="font-display text-4xl font-semibold">{plan.price}</span>
              {plan.period ? <span className="text-muted-foreground">{plan.period}</span> : null}
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <Check className="text-accent mt-0.5 size-4 shrink-0" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-8 [&>a]:w-full">
              <Button
                link={plan.cta}
                locale={locale}
                variant={plan.highlighted ? 'primary' : 'secondary'}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="bg-card divide-y rounded-2xl border">
      {items.map((item) => (
        <details key={item.question} className="group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
            {item.question}
            <ChevronDown className="size-4 shrink-0 transition group-open:rotate-180" aria-hidden />
          </summary>
          <p className="text-muted-foreground mt-3 whitespace-pre-line">{item.answer}</p>
        </details>
      ))}
    </div>
  )
}

function Faq({ section }: { section: FaqSection }) {
  return (
    <section id={section.id} className="container-page max-w-3xl py-20">
      <Heading title={section.title} />
      <FaqList items={section.items} />
    </section>
  )
}

function Cta({ section, locale }: { section: CtaSection; locale: Locale }) {
  return (
    <section className="container-page py-20">
      <div className="bg-accent text-accent-foreground rounded-3xl px-6 py-16 text-center sm:px-16">
        <h2 className="text-3xl font-semibold sm:text-4xl">{section.title}</h2>
        {section.subtitle ? (
          <p className="mx-auto mt-4 max-w-xl text-lg opacity-90">{section.subtitle}</p>
        ) : null}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={localizeHref(section.button.href, locale)}
            className="bg-background text-foreground inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-medium hover:opacity-90"
          >
            {section.button.label}
          </Link>
          {section.secondary ? (
            <Link
              href={localizeHref(section.secondary.href, locale)}
              className="inline-flex items-center justify-center rounded-lg border border-current px-5 py-3 text-sm font-medium"
            >
              {section.secondary.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function Text({ section }: { section: TextSection }) {
  return (
    <section id={section.id} className="container-page max-w-3xl py-16">
      {section.title ? <h2 className="mb-6 text-3xl font-semibold">{section.title}</h2> : null}
      <div className="prose prose-site max-w-none">
        {section.body.split(/\n{2,}/).map((paragraph) => (
          <p key={paragraph.slice(0, 40)}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
}

export function Sections({ sections, locale }: { sections: Section[]; locale: Locale }) {
  return (
    <>
      {sections.map((section, index) => {
        const key = `${section.type}-${index}`
        switch (section.type) {
          case 'hero':
            return <Hero key={key} section={section} locale={locale} />
          case 'logos':
            return <Logos key={key} section={section} />
          case 'features':
            return <Features key={key} section={section} />
          case 'steps':
            return <Steps key={key} section={section} />
          case 'testimonials':
            return <Testimonials key={key} section={section} />
          case 'pricing':
            return <Pricing key={key} section={section} locale={locale} />
          case 'faq':
            return <Faq key={key} section={section} />
          case 'cta':
            return <Cta key={key} section={section} locale={locale} />
          case 'text':
            return <Text key={key} section={section} />
          default:
            return null
        }
      })}
    </>
  )
}
