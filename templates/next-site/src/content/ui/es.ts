import type { UiMessages } from './types.ts'

const ui: UiMessages = {
  skipToContent: 'Saltar al contenido',
  home: 'Inicio',
  menu: 'Menú',
  close: 'Cerrar',
  language: 'Idioma',
  theme: { toggle: 'Cambiar tema', light: 'Claro', dark: 'Oscuro', system: 'Sistema' },
  footer: { rights: 'Todos los derechos reservados.', credit: 'Hecho con launch-site-skill' },
  blog: {
    title: 'Blog',
    description: 'Artículos, guías y novedades.',
    readMore: 'Leer más',
    by: 'Por',
    published: 'Publicado',
    updated: 'Actualizado',
    minutesRead: '{n} min de lectura',
    empty: 'Todavía no hay artículos. Vuelve pronto.',
    related: 'Artículos relacionados',
    summary: 'En resumen',
    faq: 'Preguntas frecuentes',
    toc: 'En esta página',
    rss: 'Feed RSS'
  },
  help: {
    title: 'Centro de ayuda',
    description: 'Guías y respuestas a las preguntas más comunes.',
    articles: '{n} artículos',
    empty: 'Todavía no hay artículos. Vuelve pronto.',
    related: 'Artículos relacionados',
    faq: 'Preguntas frecuentes',
    toc: 'En esta página',
    updated: 'Actualizado'
  },
  changelog: {
    title: 'Novedades',
    description: 'Lo nuevo y lo mejorado.',
    empty: 'Todavía no hay nada aquí.',
    kinds: { new: 'Nuevo', improved: 'Mejorado', fixed: 'Corregido' }
  },
  legal: { updated: 'Última actualización' },
  notFound: {
    title: 'Página no encontrada',
    body: 'La página que buscas no existe o se ha movido.',
    back: 'Volver al inicio'
  },
  cookies: {
    message: 'Usamos cookies para entender cómo se usa el sitio.',
    accept: 'Aceptar',
    decline: 'Rechazar'
  },
  preview: { exit: 'Salir de la vista previa' },
  a11y: { mainNav: 'Principal', mobileNav: 'Menú móvil', breadcrumb: 'Ruta de navegación' }
}

export default ui
