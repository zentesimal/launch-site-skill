import type { UiMessages } from './types.ts'

const ui: UiMessages = {
  skipToContent: 'Pular para o conteúdo',
  home: 'Início',
  menu: 'Menu',
  close: 'Fechar',
  language: 'Idioma',
  theme: { toggle: 'Mudar tema', light: 'Claro', dark: 'Escuro', system: 'Sistema' },
  footer: { rights: 'Todos os direitos reservados.', credit: 'Feito com launch-site-skill' },
  blog: {
    title: 'Blog',
    description: 'Artigos, guias e novidades.',
    readMore: 'Ler mais',
    by: 'Por',
    published: 'Publicado',
    updated: 'Atualizado',
    minutesRead: '{n} min de leitura',
    empty: 'Ainda não há artigos. Volte em breve.',
    related: 'Artigos relacionados',
    summary: 'Em resumo',
    faq: 'Perguntas frequentes',
    toc: 'Nesta página',
    rss: 'Feed RSS'
  },
  help: {
    title: 'Central de ajuda',
    description: 'Guias e respostas às perguntas mais comuns.',
    articles: '{n} artigos',
    empty: 'Ainda não há artigos. Volte em breve.',
    related: 'Artigos relacionados',
    faq: 'Perguntas frequentes',
    toc: 'Nesta página',
    updated: 'Atualizado'
  },
  changelog: {
    title: 'Novidades',
    description: 'O que há de novo e melhorado.',
    empty: 'Ainda não há nada aqui.',
    kinds: { new: 'Novo', improved: 'Melhorado', fixed: 'Corrigido' }
  },
  legal: { updated: 'Última atualização' },
  notFound: {
    title: 'Página não encontrada',
    body: 'A página que você procura não existe ou foi movida.',
    back: 'Voltar ao início'
  },
  cookies: {
    message: 'Usamos cookies para entender como o site é usado.',
    accept: 'Aceitar',
    decline: 'Recusar'
  },
  preview: { exit: 'Sair da pré-visualização' },
  a11y: { mainNav: 'Principal', mobileNav: 'Menu móvel', breadcrumb: 'Trilha de navegação' }
}

export default ui
