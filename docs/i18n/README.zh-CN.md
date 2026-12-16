# Launch Site：在 Claude Code 里用 AI 建站的开源工具

[![skills.sh](https://skills.sh/b/zentesimal/launch-site-skill)](https://skills.sh/zentesimal/launch-site-skill)

[English](../../README.md) · [Español](README.es.md) · **简体中文**

**一款运行在 Claude Code 里的开源 AI 建站工具：用几句话介绍你的产品，就能得到一个快速的 Next.js 网站，包含落地页、博客、帮助中心、更新日志和法律页面，并部署到 Vercel。** 如果你要做营销或内容网站，它是 [Lovable、v0 和 Framer 的免费开源替代方案](#与-lovablev0framer-及其他开源建站工具的对比)，代码完全归你。支持一种或多种语言，SEO 已经做好，发布新内容无需重新部署。适合独立开发者、一人公司和 vibe coding 用户。

**目前的运行方式：** 它是一组以插件形式安装的 [Claude Code](https://claude.com/claude-code) 技能（skills）。生成的网站是普通的 Next.js 和 Sanity 代码，不会绑定本工具。

由 [Zentesimal](https://zentesimal.com/?utm_source=github&utm_medium=oss&utm_campaign=launch-site-skill)（客户支持 AI 智能体）开发并自用。免费，采用 MIT 许可证。

[快速开始](#快速开始) · [使用场景](#使用场景) · [替代方案对比](#与-lovablev0framer-及其他开源建站工具的对比) · [费用](#方案与费用) · [环境要求](#环境要求) · [常见问题](#常见问题)

![用示例简介生成的网站：落地页、深色模式和西班牙语版本](../demo.gif)

> 本文是精简译文，完整文档请以[英文 README](../../README.md) 为准。

## 快速开始

1. 在 Claude Code 中**安装**：

   ```
   /plugin marketplace add zentesimal/launch-site-skill
   /plugin install launch-site@launch-site-skill
   ```

   或使用 [skills CLI](https://skills.sh/docs)：

   ```bash
   npx skills add zentesimal/launch-site-skill
   ```

2. 在一个空文件夹里，**用中文提出需求**：

   ```
   帮我做一个网站：<你的产品、产品链接，或几句介绍>
   ```

   它会先询问 Logo、品牌颜色和社交账号，再一次性问四个问题：今天做到哪一步、需要哪些版块、用哪些语言、选哪种外观。然后给出一份汇总，列出文案草稿和将要创建的所有资源。你确认之前，它不会创建任何东西。

3. **得到结果**：网站运行在 `http://localhost:3000`，并附上手机和桌面截图。整个过程约 **5 分钟**，除 Claude 外不需要其他账号。需要内容管理后台和正式上线时，再说“连接 Sanity”和“部署上线”。

手头没有产品介绍？[`examples/acme-invoice/`](../../examples/acme-invoice/) 提供了一个虚构的发票应用，包括简介、设置答案和技能写出的文案。

## 包含哪些内容

- **落地页**：首屏、功能、使用步骤、价格、常见问题和行动按钮，全部根据你的介绍撰写。
- **博客**：作者、主题、封面图、摘要、相关文章和 RSS。
- **帮助中心**：分类、文章目录和常见问题。
- **更新日志和法律页面**：隐私政策、服务条款和 Cookie 说明，先生成草稿供你审阅。
- **`/studio` 后台**：编辑博客、帮助文章、更新日志和法律页面，支持实时预览。
- **多语言**：默认语言在 `/`，其他语言在 `/es`、`/fr` 等路径，带 hreflang 和语言菜单。
- **SEO 与 AI 搜索**：每页独立的标题和描述、站点地图、结构化数据、重定向、`llms.txt`，以及自动生成的分享图。
- **快速、易用**：静态页面，支持浅色和深色模式，手机上不会横向滚动。

> **关于中文网站：** 按钮、日期等界面文字目前内置英语、西班牙语、法语、德语和葡萄牙语。中文还没有内置，添加中文时，技能会先复制英文版本，再由 Claude 翻译。

![clean、bold 和 developer 三种外观，桌面为浅色模式，手机为深色模式](../presets.png)

你可以从这三种外观开始，也可以使用自己的品牌：只需给出一种颜色，技能会推导出其余颜色，并保证文字清晰可读。

## 使用场景

- **发布产品网站**：从一段介绍开始，注册其他账号之前就能看到效果。
- **搭建自己的公司博客**：使用自己的域名，带 RSS 和结构化数据。
- **把帮助中心和更新日志放在同一个网站**：不必为每项功能单独购买工具。
- **面向海外市场的多语言网站**：各语言使用相同的页面结构。
- **为不同受众制作落地页**：例如 `/pricing` 或 `/for-agencies`。
- **直接使用 Next.js + Sanity 模板**：用不用 Claude 都可以（[英文指南](../nextjs-sanity-starter-template.md)）。

它只用于新建内容型网站，不做 Web 应用、网店、登录功能或联系表单，目前也不能加到已有的网站中。

## 与 Lovable、v0、Framer 及其他开源建站工具的对比

| 工具                                                                                             | 是什么                                                                                                    | 适合的情况                                                     |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| [Lovable](https://lovable.dev)                                                                   | 通过对话构建全栈 Web 应用的托管 AI 平台，按积分计费，代码可同步到 Git                                     | 你要做带后端、数据库和用户账号的应用                           |
| [v0](https://v0.app)                                                                             | Vercel 的托管 AI 工具，用 Next.js 和 React 构建界面与全栈应用                                             | 你想在浏览器里描述、预览并修改界面                             |
| [Framer](https://www.framer.com)                                                                 | 带 CMS、托管和 AI 智能体的可视化建站平台                                                                  | 你想在画布上设计，完全不碰代码                                 |
| [bolt.diy](https://github.com/stackblitz-labs/bolt.diy)、[Dyad](https://github.com/dyad-sh/dyad) | 自行运行、使用自己模型密钥的开源 AI 应用构建工具                                                          | 你想在自己的电脑上使用类似 Lovable 的工具                      |
| [HugoBlox](https://github.com/HugoBlox/kit)                                                      | 基于 Hugo 的开源建站框架，可用 AI 生成页面，内容保存为 Markdown                                           | 你想要没有数据库、全部用 Markdown 的静态网站                   |
| [Croftweaver](https://github.com/karero/croftweaver)                                             | 面向 Claude Code、Codex 和 Antigravity 的开源建站技能，生成部署在 Cloudflare 上的 Astro 网站              | 你偏好 Astro 和 Cloudflare，或使用 Codex、Antigravity          |
| **本仓库**                                                                                       | 开源的 Claude Code 技能，生成包含落地页、博客、帮助中心、更新日志和法律页面的 Next.js 网站，托管在 Vercel | 你使用 Claude Code，想要代码归自己、团队成员也能编辑内容的网站 |

以上信息于 2026 年 12 月根据各产品的官网或代码仓库核对。

## 方案与费用

| 项目                                         | 费用                                                                    |
| -------------------------------------------- | ----------------------------------------------------------------------- |
| Launch Site                                  | 免费（MIT）                                                             |
| Claude Code                                  | 需要 Claude 付费方案（[价格](https://claude.com/pricing)）              |
| Sanity（博客、帮助中心、更新日志、法律页面） | 免费方案足够大多数小型网站使用（[限制](https://www.sanity.io/pricing)） |
| Vercel（上线）                               | 个人网站免费；商业网站每位成员每月约 20 美元                            |
| 域名                                         | 由域名注册商收费，可选                                                  |

> [!WARNING]
> **Vercel 的免费方案（Hobby）仅限个人非商业用途。** 用于盈利产品或业务的网站需要 Pro 方案，详见 Vercel 的[合理使用准则](https://vercel.com/docs/limits/fair-use-guidelines)。

## 环境要求

- **Claude Code**
- **Node.js 22.12 或更高版本**，含 npm
- 约 **1.5 GB** 可用磁盘空间
- 网络能访问 `registry.npmjs.org` 和 Google Fonts。如果无法访问 Google Fonts，把 `look.fonts` 设为 `{ "body": "system" }`，即可使用系统字体
- **可选：** Sanity 账号、Vercel 账号、GitHub 仓库、域名

脚本按 macOS、Linux 和 Windows 编写，但 Windows 尚未测试。技能不会向我们发送任何数据，也不含遥测。Sanity 和 Vercel 的命令行工具有各自的遥测，可以关闭。详情见英文版的[完整要求](../../README.md#requirements)和[配置说明](../../README.md#configuration)。

## 常见问题

**Claude Code 能做出完整的网站吗？**
可以。借助这些技能，它会撰写文案、生成 Next.js 网站并在你的电脑上运行。如果你需要，它还会创建 Sanity 项目并部署到 Vercel。

**用 Claude Code 建站要花多少钱？**
本项目免费。你需要 Claude 付费方案。商业网站上线还需要 Vercel Pro，域名可选。详见[方案与费用](#方案与费用)。

**需要会编程吗？**
一般不需要：你只要回答问题，并在后台撰写文章。但需要先安装 Claude Code 和 Node.js。落地页文案保存在代码文件里，可以让 Claude 帮你修改。

**它是 Lovable 的开源替代方案吗？**
做内容网站时是。如果要做带登录或数据库的应用，Lovable、v0、bolt.diy 或 Dyad 更合适。

**代码归我吗？**
归你。它是你文件夹里的普通 Next.js 项目，不用这个技能也能继续运行。文章保存在你自己的 Sanity 项目中。

**可以部署到 Vercel 以外的平台吗？**
目前技能只支持部署到 Vercel。Netlify 和 Cloudflare 是[路线图](../../README.md#roadmap)上的设想。

**它会编造用户评价或数据吗？**
技能的规则禁止这样做：你没有提供的内容会直接省略。发布前仍请自行检查文案。

## 更多信息

- [如何用 Claude Code 建站](../build-a-website-with-claude-code.md)（英文）
- [Next.js 与 Sanity 入门模板](../nextjs-sanity-starter-template.md)（英文）
- [路线图](../../README.md#roadmap)与[贡献指南](../../CONTRIBUTING.md)（英文）

## 许可证

代码和文档采用 MIT 许可证（[LICENSE](../../LICENSE)）。Zentesimal 的名称和标志是商标，不在许可范围内。其他产品名称归各自所有者所有，本项目与它们没有关联。
