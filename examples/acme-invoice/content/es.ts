import type { SiteContent } from './types.ts'

const content: SiteContent = {
  tagline: 'Facturación para freelancers que odian el papeleo.',
  nav: {
    links: [
      { label: 'Funciones', href: '/#features' },
      { label: 'Precios', href: '/#pricing' },
      { label: 'Blog', href: '/blog' },
      { label: 'Ayuda', href: '/help' }
    ],
    cta: { label: 'Empieza gratis', href: 'https://app.example.com/signup' }
  },
  footer: {
    columns: [
      {
        title: 'Producto',
        links: [
          { label: 'Funciones', href: '/#features' },
          { label: 'Precios', href: '/#pricing' },
          { label: 'Novedades', href: '/changelog' }
        ]
      },
      {
        title: 'Recursos',
        links: [
          { label: 'Blog', href: '/blog' },
          { label: 'Centro de ayuda', href: '/help' }
        ]
      },
      {
        title: 'Legal',
        links: [
          { label: 'Privacidad', href: '/legal/privacy' },
          { label: 'Condiciones', href: '/legal/terms' }
        ]
      }
    ]
  },
  sectionMeta: {
    blog: {
      title: 'Blog de Acme Invoice: facturación para freelancers',
      description:
        'Consejos prácticos para facturar, cobrar a tiempo y reducir el papeleo, del equipo de Acme Invoice, pensados para freelancers.'
    },
    help: {
      title: 'Centro de ayuda de Acme Invoice: guías y respuestas',
      description:
        'Cómo enviar tu primera factura, configurar recordatorios, cobrar con tarjeta y gestionar tu cuenta en Acme Invoice, paso a paso.'
    },
    changelog: {
      title: 'Novedades de Acme Invoice: funciones y mejoras',
      description:
        'Todas las versiones de Acme Invoice en un solo sitio: funciones nuevas, mejoras y correcciones para freelancers, de la más reciente a la más antigua.'
    }
  },
  pages: {
    '/': {
      meta: {
        title: 'Acme Invoice: facturación para freelancers sin papeleo',
        description:
          'Envía una factura en 30 segundos, cobra a tiempo con recordatorios automáticos y dale a tu gestor una exportación limpia. Gratis para 3 clientes.'
      },
      sections: [
        {
          type: 'hero',
          eyebrow: 'Para freelancers',
          title: 'Envía la factura en 30 segundos.',
          titleAccent: 'Cobra sin perseguir a nadie.',
          subtitle:
            'Acme Invoice redacta la factura, recuerda con amabilidad a quien se retrasa y te avisa cuando llega el dinero, para que vuelvas al trabajo que te pagan.',
          primaryCta: { label: 'Empieza gratis', href: 'https://app.example.com/signup' },
          secondaryCta: { label: 'Cómo funciona', href: '/#how-it-works' },
          note: 'Gratis hasta 3 clientes. Sin tarjeta.'
        },
        {
          type: 'features',
          id: 'features',
          eyebrow: 'Funciones',
          title: 'El papeleo, hecho por ti',
          items: [
            {
              icon: 'zap',
              title: 'Facturas en 30 segundos',
              description:
                'Elige cliente y plantilla; importes, impuestos y numeración se rellenan solos, en cualquier moneda.'
            },
            {
              icon: 'message',
              title: 'Recordatorios amables',
              description:
                'Las facturas vencidas reciben un aviso los días 3, 10 y 20. Nunca más escribirás ese correo incómodo.'
            },
            {
              icon: 'check',
              title: 'Cobrada, automáticamente',
              description:
                'Conecta tu banco en modo lectura y la factura se marca como pagada en cuanto llega la transferencia.'
            },
            {
              icon: 'layers',
              title: 'Tu marca',
              description:
                'Tu logo, tus colores y tus datos de pago en cada factura y recordatorio.'
            },
            {
              icon: 'book',
              title: 'Lista para tu gestor',
              description:
                'Una exportación por trimestre con cada factura, pago e impuesto, en el formato que te pide.'
            },
            {
              icon: 'lock',
              title: 'Banco solo en lectura',
              description: 'Vemos los cobros, nunca movemos dinero. Desconéctalo con un clic.'
            }
          ]
        },
        {
          type: 'steps',
          id: 'how-it-works',
          eyebrow: 'Cómo funciona',
          title: 'Del trabajo hecho al dinero en la cuenta',
          items: [
            {
              title: 'Añade un cliente',
              description: 'Nombre, correo y moneda. Importa una lista si ya la tienes.'
            },
            {
              title: 'Envía la factura',
              description: 'Desde una plantilla, como enlace y PDF, en menos de un minuto.'
            },
            {
              title: 'Cobra',
              description: 'Los recordatorios salen solos y te avisamos cuando está pagada.'
            }
          ]
        },
        {
          type: 'pricing',
          id: 'pricing',
          eyebrow: 'Precios',
          title: 'Gratis hasta que crezcas',
          plans: [
            {
              name: 'Gratis',
              price: '0 $',
              period: '/mes',
              description: 'Para tus primeros clientes.',
              features: ['Hasta 3 clientes', 'Facturas ilimitadas', 'Recordatorios automáticos'],
              cta: { label: 'Empieza gratis', href: 'https://app.example.com/signup' }
            },
            {
              name: 'Pro',
              price: '12 $',
              period: '/mes',
              description: 'Para una cartera completa.',
              features: [
                'Clientes ilimitados',
                'Conexión bancaria',
                'Tu logo y tus colores',
                'Exportación para tu gestor'
              ],
              cta: { label: 'Pásate a Pro', href: 'https://app.example.com/signup?plan=pro' },
              highlighted: true,
              badge: 'El más elegido'
            }
          ]
        },
        {
          type: 'faq',
          id: 'faq',
          title: 'Lo que preguntan los freelancers',
          items: [
            {
              question: '¿Están seguros mis datos bancarios?',
              answer:
                'La conexión es solo de lectura: vemos los cobros y nada más, y nunca podemos mover dinero. Puedes desconectarla cuando quieras.'
            },
            {
              question: '¿Puedo usar mi logo?',
              answer:
                'Sí, en Pro: tu logo, tus colores y tus datos de pago aparecen en cada factura y recordatorio.'
            },
            {
              question: '¿Gestionáis el IVA?',
              answer:
                'Defines el tipo por cliente o por línea, y la exportación muestra cada impuesto para tu gestor.'
            },
            {
              question: '¿Puedo cancelar cuando quiera?',
              answer: 'Sí. Pro es mensual; cancela desde Ajustes y mantienes Pro hasta fin de mes.'
            },
            {
              question: '¿Qué pasa con mis datos si me voy?',
              answer:
                'Exporta todo en CSV y PDF antes. Borramos tu cuenta y tus datos 30 días después de cerrarla.'
            }
          ]
        },
        {
          type: 'cta',
          title: 'Tu próxima factura puede llevarte 30 segundos',
          subtitle: 'Gratis hasta 3 clientes. Sin tarjeta.',
          button: { label: 'Empieza gratis', href: 'https://app.example.com/signup' }
        }
      ]
    }
  }
}

export default content
