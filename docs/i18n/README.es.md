# Launch Site: crea tu página web con IA en Claude Code, open source

[![skills.sh](https://skills.sh/b/zentesimal/launch-site-skill)](https://skills.sh/zentesimal/launch-site-skill)

[English](../../README.md) · **Español** · [简体中文](README.zh-CN.md)

**Un creador de páginas web open source que funciona en Claude Code y convierte unas líneas sobre tu producto en una web rápida en Next.js: una landing con tus palabras, más blog, centro de ayuda, changelog y páginas legales, publicada en Vercel.** Es una [alternativa gratuita y open source a Lovable, v0 y Framer](#comparativa-con-lovable-v0-framer-y-otros-creadores-open-source) para webs de marketing y contenido, y el código es tuyo. En uno o varios idiomas, con el SEO hecho, y lo que publicas aparece sin volver a desplegar. Para emprendedores en solitario, indie hackers y vibecoders.

**Cómo funciona hoy:** son skills de [Claude Code](https://claude.com/claude-code) que se instalan como plugin. La web que crean es código normal de Next.js y Sanity, sin dependencia de esta herramienta.

Creado y usado por [Zentesimal](https://zentesimal.com/?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill), agentes de IA para atención al cliente. Gratis y con licencia MIT.

[Empezar](#empezar) · [Casos de uso](#casos-de-uso) · [Alternativas](#comparativa-con-lovable-v0-framer-y-otros-creadores-open-source) · [Costes](#planes-y-costes) · [Requisitos](#requisitos) · [Preguntas frecuentes](#preguntas-frecuentes)

![Una web creada con el brief de ejemplo: la landing, el modo oscuro y la versión en español](../demo.gif)

> Esta es una traducción resumida. La documentación completa y de referencia es el [README en inglés](../../README.md).

## Empezar

1. **Instala** en Claude Code:

   ```
   /plugin marketplace add zentesimal/launch-site-skill
   /plugin install launch-site@launch-site-skill
   ```

   O con la [CLI de skills](https://skills.sh/docs):

   ```bash
   npx skills add zentesimal/launch-site-skill
   ```

2. **Pídelo** en una carpeta vacía, en tu idioma:

   ```
   hazme una página web para <tu producto, un enlace o unas líneas sobre él>
   ```

   Te pide el logo, los colores y tus perfiles, y hace una ronda de cuatro preguntas: hasta dónde llegar hoy, qué secciones quieres, en qué idiomas y con qué estilo. Después te enseña un resumen con los textos y todo lo que va a crear. No crea nada hasta que lo confirmas.

3. **Resultado:** la web funcionando en `http://localhost:3000`, con capturas de móvil y escritorio, en unos **5 minutos** y sin abrir ninguna cuenta aparte de la de Claude. Cuando quieras el gestor de contenidos y la web publicada, di `conecta Sanity` y `publícala`.

¿No tienes un brief a mano? [`examples/acme-invoice/`](../../examples/acme-invoice/) trae una aplicación de facturas inventada con su brief, las respuestas y los textos que escribió la skill, también en español.

## Qué incluye

- **Landing con tus palabras:** portada, funciones, cómo funciona, precios, preguntas frecuentes y llamada a la acción, a partir de tu brief.
- **Blog:** autores, temas, portadas, resúmenes, artículos relacionados y RSS.
- **Centro de ayuda:** categorías, índice por artículo y preguntas frecuentes.
- **Changelog y páginas legales:** privacidad, términos y cookies, en borrador para que las revises.
- **Panel en `/studio`:** escribes y editas blog, ayuda, changelog y páginas legales con vista previa.
- **Varios idiomas:** el principal en `/` y los demás en `/es`, `/fr`…, con hreflang y menú de idiomas. Los textos propios de la web vienen en español, inglés, francés, alemán y portugués.
- **SEO y búsqueda con IA:** título y descripción por página, sitemap, datos estructurados, redirecciones, `llms.txt` e imagen para compartir generada en cada página.
- **Rápida y accesible:** páginas estáticas, modo claro y oscuro, y sin desplazamiento lateral en el móvil.

![Los estilos clean, bold y developer, en escritorio con modo claro y en móvil con modo oscuro](../presets.png)

Puedes partir de uno de estos tres estilos o de tu marca: con un color, la skill calcula el resto con un contraste legible.

## Casos de uso

- **Lanzar la web de un producto** a partir de un brief, antes de abrir ninguna cuenta.
- **Crear un blog de empresa propio**, en tu dominio y con RSS y datos estructurados.
- **Tener centro de ayuda y changelog en la misma web**, en lugar de una herramienta para cada cosa.
- **Publicar en español, inglés y otros idiomas** con las mismas páginas.
- **Hacer una landing por público**, como `/pricing` o `/for-agencies`.
- **Usar la plantilla de Next.js y Sanity** por tu cuenta, con o sin Claude ([guía en inglés](../nextjs-sanity-starter-template.md)).

Crea webs de contenido nuevas. No hace aplicaciones, tiendas online, inicios de sesión ni formularios de contacto, y todavía no se puede añadir a una web que ya tengas.

## Comparativa con Lovable, v0, Framer y otros creadores open source

| Opción                                                                                           | Qué es                                                                                                                                            | Cuándo elegirla                                                                                   |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [Lovable](https://lovable.dev)                                                                   | Plataforma de IA que crea aplicaciones web completas desde un chat, con pago por créditos y el código sincronizado con Git                        | Quieres una aplicación con servidor, base de datos y usuarios                                     |
| [v0](https://v0.app)                                                                             | Creador con IA de Vercel para interfaces y aplicaciones en Next.js y React                                                                        | Quieres pedir, ver y editar una interfaz en el navegador                                          |
| [Framer](https://www.framer.com)                                                                 | Creador visual de webs con CMS, alojamiento y agentes de IA                                                                                       | Quieres diseñar en un lienzo sin tocar código                                                     |
| [bolt.diy](https://github.com/stackblitz-labs/bolt.diy), [Dyad](https://github.com/dyad-sh/dyad) | Creadores de aplicaciones con IA open source que ejecutas tú, con tus claves                                                                      | Quieres algo como Lovable en tu ordenador                                                         |
| [HugoBlox](https://github.com/HugoBlox/kit)                                                      | Framework open source sobre Hugo, con páginas generadas por IA y contenido en Markdown                                                            | Quieres una web estática, sin base de datos y toda en Markdown                                    |
| [Croftweaver](https://github.com/karero/croftweaver)                                             | Skills open source para Claude Code, Codex y Antigravity que crean una web en Astro sobre Cloudflare                                              | Prefieres Astro y Cloudflare, o usas Codex o Antigravity                                          |
| **Este repositorio**                                                                             | Skills open source de Claude Code que crean una web en Next.js con landing, blog, centro de ayuda, changelog y páginas legales, alojada en Vercel | Usas Claude Code y quieres una web de contenido con código tuyo y un CMS que pueda usar más gente |

Revisado en diciembre de 2026 en la web o el repositorio de cada producto.

## Planes y costes

| Concepto                                              | Coste                                                                                              |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Launch Site                                           | Gratis (MIT)                                                                                       |
| Claude Code                                           | Un plan de pago de Claude ([precios](https://claude.com/pricing))                                  |
| Sanity, para blog, ayuda, changelog y páginas legales | El plan gratuito basta para la mayoría de webs pequeñas ([límites](https://www.sanity.io/pricing)) |
| Vercel, para publicarla                               | Gratis para webs personales; unos 20 $ por miembro y mes si es comercial                           |
| Dominio                                               | Lo que cobre tu registrador; es opcional                                                           |

> [!WARNING]
> **El plan gratuito de Vercel (Hobby) es solo para uso personal y no comercial.** La web de un producto o negocio que gana dinero necesita el plan Pro. Lo explican sus [normas de uso](https://vercel.com/docs/limits/fair-use-guidelines).

## Requisitos

- **Claude Code.**
- **Node.js 22.12 o superior**, con npm.
- **1,5 GB libres** en el disco, aproximadamente.
- **Opcional:** cuentas de Sanity y Vercel, un repositorio de GitHub y un dominio.

En macOS y Linux está previsto que funcione sin cambios; en Windows aún no está probado. Las skills no nos envían nada ni llevan telemetría. Las herramientas de Sanity y Vercel sí tienen la suya, y se puede desactivar. El detalle está en los [requisitos completos](../../README.md#requirements) y la [configuración](../../README.md#configuration), en inglés.

## Preguntas frecuentes

**¿Puede Claude Code crear una página web completa?**
Sí. Con estas skills escribe los textos, crea la web en Next.js, la abre en tu ordenador y, si quieres, crea el proyecto de Sanity y la publica en Vercel.

**¿Cuánto cuesta crear una página web con Claude Code?**
Este proyecto es gratis. Necesitas un plan de pago de Claude y, si la web es comercial, el plan Pro de Vercel para publicarla. El dominio es opcional. Mira [planes y costes](#planes-y-costes).

**¿Necesito saber programar?**
Para lo habitual, no: respondes preguntas y escribes los artículos en el panel. Sí tienes que tener instalados Claude Code y Node.js. Los textos de la landing están en un archivo de código que puedes pedirle a Claude que cambie.

**¿Es una alternativa open source a Lovable?**
Para webs de contenido, sí. Para aplicaciones con usuarios o base de datos, no: ahí encajan mejor Lovable, v0, bolt.diy o Dyad.

**¿El código es mío?**
Sí. Es un proyecto normal de Next.js en tu carpeta y sigue funcionando sin la skill. Los artículos están en tu propio proyecto de Sanity.

**¿Puedo alojarla fuera de Vercel?**
Las skills solo publican en Vercel por ahora. Netlify y Cloudflare son ideas en la [hoja de ruta](../../README.md#roadmap).

**¿Se inventa testimonios o cifras?**
Tiene instrucciones de no hacerlo: lo que no le das, lo deja fuera. Aun así, lee los textos antes de publicar.

## Más información

- [Cómo crear una web con Claude Code](../build-a-website-with-claude-code.md) (en inglés)
- [Plantilla de Next.js y Sanity](../nextjs-sanity-starter-template.md) (en inglés)
- [Hoja de ruta](../../README.md#roadmap) y [cómo contribuir](../../CONTRIBUTING.md) (en inglés)

## Licencia

MIT ([LICENSE](../../LICENSE)). El nombre y el logo de Zentesimal son marcas y no entran en la licencia. Los demás nombres pertenecen a sus dueños, y este proyecto no está afiliado a ellos.
