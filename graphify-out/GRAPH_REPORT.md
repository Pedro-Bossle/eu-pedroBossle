# Graph Report - eu-pedroBossle  (2026-12-15)

## Corpus Check
- 309 files · ~274,946 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 3, .webmanifest 2, .css 2)

## Summary
- 2085 nodes · 6071 edges · 98 communities (91 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 46 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `40bf557c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- forgot-password.ts
- Funnel.tsx
- learning.ts
- Neon
- package.json
- deploy.yml
- Panel.tsx
- useLanguage
- types/orcamentos.ts
- compilerOptions
- withAuth
- ProposalPdfDocument.tsx
- Layout.tsx
- App.tsx
- downloadResumePdf.ts
- compilerOptions
- downloadProposalPdf.ts
- API do funil de prospecção — guia para os bots
- dependencies
- Contato.tsx
- Prospects.tsx
- Finance.tsx
- _lib/prospects.ts
- Lakebase Postgres
- requireSession
- react
- LanguageContext.tsx
- Home.tsx
- Orçamentos · Neon
- json
- Semantic Vector Search
- json
- hybrid-search.md
- vite.config.ts
- scripts
- instagram.ts
- Managing Lakebase Search with Drizzle
- Claimable Neon
- prospectFunnel.ts
- Full-Text Search with BM25 Ranking
- Setup Flow
- Troubleshooting and Neon-Specific Performance
- React + TypeScript + Vite
- ClientSheet.tsx
- tsconfig.json
- vercel.json
- function-triggers.md
- parse-env.md
- sdk.md
- Today.tsx
- Instagram.tsx
- pluggy.ts
- models.ts
- payments.ts
- SeasonDeco.tsx
- posts.ts
- instagram-scheduler.yml
- agenda.ts
- finance/webhook.ts
- ModelPreview.tsx
- Pendências do seu lado — CRM Dev Bossle
- analyze.ts
- @neondatabase/serverless
- contractData.ts
- panelStyles.ts
- NichePage.tsx
- Editor.tsx
- Nav.tsx
- overlay.ts
- PreviewWindow.tsx
- BuilderPanels.tsx
- brand.ts
- api/orcamentos.ts
- meta/webhook.ts
- bot/leads.ts
- Sites.tsx
- digestEmail.ts
- LibraryPanels.tsx
- outline.ts
- templateDoc.ts
- Getting Started with Neon
- guide.ts
- proposalTemplate.ts
- move.ts
- oauth.ts
- prospectScore.ts
- kit.ts
- siteProject.ts
- SectionFade.tsx
- Neon Infrastructure as Code
- ItemColors.tsx
- share.ts
- botTokens.ts
- 3. Bot Dev Bossle (`prospector`)
- Logs: CLI, Loki, and SDK pagination
- Neon Documentation

## God Nodes (most connected - your core abstractions)
1. `json()` - 143 edges
2. `withAuth()` - 105 edges
3. `requireSession()` - 99 edges
4. `readBody()` - 85 edges
5. `react` - 82 edges
6. `Editor()` - 76 edges
7. `@vercel/node` - 74 edges
8. `useLanguage()` - 55 edges
9. `Panel()` - 54 edges
10. `Icon()` - 40 edges

## Surprising Connections (you probably didn't know these)
- `Combined setup: `neon init`` --references--> `link()`  [INFERRED]
  .agents/skills/neon/SKILL.md → api/_lib/siteProject.ts
- `Opting out of local env vars` --references--> `link()`  [INFERRED]
  .agents/skills/neon/SKILL.md → api/_lib/siteProject.ts
- `Useful CLI Commands` --references--> `link()`  [INFERRED]
  .agents/skills/neon/SKILL.md → api/_lib/siteProject.ts
- `Criar post — `POST /bot/instagram/posts`` --references--> `image()`  [INFERRED]
  docs/API-BOTS.md → api/_lib/siteProject.ts
- `Branch-First Dev Flow` --references--> `link()`  [INFERRED]
  .agents/skills/neon/SKILL.md → api/_lib/siteProject.ts

## Import Cycles
- None detected.

## Communities (98 total, 7 thin omitted)

### Community 0 - "forgot-password.ts"
Cohesion: 0.19
Nodes (17): handler(), hashToken(), isEmail(), handler(), isEmail(), buildContactAutoReplyHtml(), buildContactNotifyHtml(), EMAIL_THEMES (+9 more)

### Community 1 - "Funnel.tsx"
Cohesion: 0.08
Nodes (29): BotTokenRow(), BotTokens(), byRecent(), EXITS, FUNNEL, INVEST_LEVELS, LeadForm(), needsYou() (+21 more)

### Community 2 - "learning.ts"
Cohesion: 0.11
Nodes (36): dateOnly(), handler(), summary(), aiBlockMarkdown(), aiConfigured(), AiResult, analyze(), anonymize() (+28 more)

### Community 3 - "Neon"
Cohesion: 0.12
Nodes (14): Auth, Architecture: How to Use Neon, Backend Primitives, Choosing the Right Skill, Convert an app onto Neon, Installing the Right Skill, Manage Neon Resources, Neon (+6 more)

### Community 4 - "package.json"
Cohesion: 0.10
Nodes (30): devDependencies, eslint@^10.8.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.3, globals@^17.7.0, sharp@^0.35.5, @types/bcryptjs@^2.4.6 (+22 more)

### Community 5 - "deploy.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 6 - "Panel.tsx"
Cohesion: 0.07
Nodes (48): MailIcon(), WhatsAppIcon(), peek(), remember(), store, itemsFromTimeline(), PRESET_SECTIONS, timelineLines() (+40 more)

### Community 7 - "useLanguage"
Cohesion: 0.09
Nodes (40): InstagramIcon(), Projects(), ProjectsCarousel(), ProjectSlide(), Experience(), resume, resume, splitSkillItems() (+32 more)

### Community 8 - "types/orcamentos.ts"
Cohesion: 0.07
Nodes (55): orcamentosApi, ClientProposal(), formatWhen(), Props, statusClass(), PAY_METHODS, PLANS, ProjectEditor() (+47 more)

### Community 9 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 10 - "withAuth"
Cohesion: 0.15
Nodes (27): CLIENT_STATUSES, handler(), handler(), handler(), handler(), handler(), SECTIONS, handler() (+19 more)

### Community 11 - "ProposalPdfDocument.tsx"
Cohesion: 0.31
Nodes (9): proposalValidityEnd(), proposalValidityStart(), moneyRaw(), BulletList(), lines(), LINK_TYPE, ProposalPdfDocument(), Props (+1 more)

### Community 12 - "Layout.tsx"
Cohesion: 0.13
Nodes (21): lenis, CookieConsent(), Footer(), resume, Layout(), ScrollToTop(), PAGES, PageSeo (+13 more)

### Community 13 - "App.tsx"
Cohesion: 0.13
Nodes (24): App(), CasesPage, ContatoPage, isOrcamentosHost(), ModelPreview, NichePage, NotFound, OrcamentosApp (+16 more)

### Community 14 - "downloadResumePdf.ts"
Cohesion: 0.23
Nodes (15): jspdf, addPageLinks(), applyPrintLayout(), BlockRange, downloadResumePdf(), hidePdfExtras(), loadImage(), measureAtomicBlocks() (+7 more)

### Community 15 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 16 - "downloadProposalPdf.ts"
Cohesion: 0.18
Nodes (15): buildProposalPdf(), contentBottomY(), downloadProposalPdf(), EMAIL_PDF_MAX_BASE64_CHARS, loadImage(), measureRanges(), nextPageEnd(), PdfBuildOptions (+7 more)

### Community 17 - "API do funil de prospecção — guia para os bots"
Cohesion: 0.15
Nodes (12): 1. Conexão, 2. O funil, 4.1 Fila de envio — `GET /bot/queue`, 4.2 Registrar o que aconteceu — `POST /bot/move`, 4. Bot WhatsApp (`executor`), 4c. Controle total do funil (`funil_total`), 5. Mover de etapa — `POST /bot/move`, 6. Erros (+4 more)

### Community 18 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, bcryptjs@^3.0.3, cookie@^2.0.1, jose@^6.2.12, jspdf@^4.2.1, lenis@^1.3.26, modern-screenshot@^4.7.0, pluggy-connect-sdk@^2.15.0 (+15 more)

### Community 19 - "Contato.tsx"
Cohesion: 0.13
Nodes (25): HireMe(), HireMeProps, isEmail(), ALREADY_HAS, FEATURES, darkFields, DEFAULT_HIRE_STYLE_ID, fontJobs (+17 more)

### Community 20 - "Prospects.tsx"
Cohesion: 0.08
Nodes (49): ALIASES, buildMessage(), contactInfo(), CSV_COLUMNS, DEFAULT_CITY, downloadText(), firstProblem(), leadStatus (+41 more)

### Community 21 - "Finance.tsx"
Cohesion: 0.07
Nodes (63): isLost(), isWon(), monthShort(), Results(), ym(), Accounts(), buildInsights(), cap() (+55 more)

### Community 22 - "_lib/prospects.ts"
Cohesion: 0.30
Nodes (11): CleanProspect, clip(), count(), iso(), isoDate(), normalizeInstagram(), normalizeMapsUrl(), normalizeWebsite() (+3 more)

### Community 23 - "Lakebase Postgres"
Cohesion: 0.15
Nodes (13): Autoscaling, Branching, Connection Pooling, Gotchas, Instant Restore, IP Allow Lists, Lakebase Postgres, Lakebase Search (+5 more)

### Community 24 - "requireSession"
Cohesion: 0.13
Nodes (25): COUNTS, handler(), handler(), handler(), daysIn(), handler(), merchantKey(), monthOf() (+17 more)

### Community 25 - "react"
Cohesion: 0.12
Nodes (23): react, MOUNT_ALL, CHAT_MESSAGES, Hero(), HeroChat(), TRAVEL_MS, HeroBalloon(), HeroBalloonProps (+15 more)

### Community 26 - "LanguageContext.tsx"
Cohesion: 0.29
Nodes (8): dictionaries, LanguageContext, LanguageContextValue, LanguageProvider(), readStoredLocale(), en, pt, TranslationKeys

### Community 27 - "Home.tsx"
Cohesion: 0.23
Nodes (14): DeferredMount(), WhyWebsite(), Diagnostico, Experience, Faq, HireMe, Home(), Models (+6 more)

### Community 28 - "Orçamentos · Neon"
Cohesion: 0.15
Nodes (12): 1. Conectar Neon no projeto Vercel, 2. Variáveis de ambiente, 3. Schema + RLS, 4. Bootstrap do usuário, 5. Importar JSON, 6. Domínio, 7. Instagram (menu **Instagram**), 8. Finanças (menu **Finanças**) (+4 more)

### Community 29 - "json"
Cohesion: 0.10
Nodes (37): AuthRow, fetchUser(), handler(), tooManyAttempts(), handler(), handler(), hashToken(), handler() (+29 more)

### Community 30 - "Semantic Vector Search"
Cohesion: 0.22
Nodes (9): Build the Index, Contents, Create the Extension, Prepare Embeddings, Query, Semantic Vector Search, Tune Search, Tune the Index (+1 more)

### Community 31 - "json"
Cohesion: 0.14
Nodes (24): handler(), handler(), TABLES, handler(), ContactLead, handler(), mapLead(), handler() (+16 more)

### Community 33 - "hybrid-search.md"
Cohesion: 0.43
Nodes (3): Adapt the Hybrid Search, Hybrid Search, RRF Example

### Community 34 - "vite.config.ts"
Cohesion: 0.22
Nodes (6): @tailwindcss/vite@^4.3.3, vite@^8.2.0, @vitejs/plugin-react@^6.0.4, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 35 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, db:migrate, dev, dev:app, lint, optimize:logos, preview

### Community 36 - "instagram.ts"
Cohesion: 0.10
Nodes (34): connectIg(), containerStatus(), createContainer(), exchangeLongLived(), fetchProfile(), ig(), IgAccountMeta, IgCommentApi (+26 more)

### Community 37 - "Managing Lakebase Search with Drizzle"
Cohesion: 0.29
Nodes (7): BM25 Index, Config, Extensions, Managing Lakebase Search with Drizzle, Query, Schema, Tune Per Query

### Community 38 - "Claimable Neon"
Cohesion: 0.29
Nodes (6): Claim, Claimable Neon, If neon claim is missing, Path, With REST, With the CLI

### Community 39 - "prospectFunnel.ts"
Cohesion: 0.11
Nodes (19): Actor, ACTOR_LABEL, ALL_STAGES, BOT_SCOPES, BOT_TRANSITIONS, BotRole, BotScope, cityAllowed() (+11 more)

### Community 40 - "Full-Text Search with BM25 Ranking"
Cohesion: 0.33
Nodes (6): Full-Text Search with BM25 Ranking, Prepare and Index Text, Query and Interpret Scores, Set Parameters at Build Time or Per Query, Set the Candidate Limit, Use Prefilter Selectively

### Community 41 - "Setup Flow"
Cohesion: 0.33
Nodes (6): 1. Select the organization and project, 2. Get the connection string, 3. Pick the connection method and driver, 4. Set up the schema, Setup Flow, When to use pooled vs direct connections

### Community 42 - "Troubleshooting and Neon-Specific Performance"
Cohesion: 0.33
Nodes (6): Choose CLI or MCP, Inspect Neon Cache Behavior Per Query, Interpret Results Safely, Performance Workflow, Pick the Diagnostic, Troubleshooting and Neon-Specific Performance

### Community 43 - "React + TypeScript + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + TypeScript + Vite

### Community 44 - "ClientSheet.tsx"
Cohesion: 0.09
Nodes (48): react-dom, parsePhone(), AVATAR, avatarBg(), ClientList(), initials(), ClientSheet(), I (+40 more)

### Community 46 - "vercel.json"
Cohesion: 0.22
Nodes (8): maxDuration, crons, functions, api/orcamentos.ts, headers, redirects, regions, rewrites

### Community 51 - "Today.tsx"
Cohesion: 0.13
Nodes (22): CommandPalette(), norm(), PaletteCommand, TYPE_ICON, TYPE_LABEL, greeting(), relTime(), Attention() (+14 more)

### Community 52 - "Instagram.tsx"
Cohesion: 0.09
Nodes (48): Account(), blankPost(), Calendar(), CalEntry, Comments(), Composer(), DayAgenda(), dayKey() (+40 more)

### Community 53 - "pluggy.ts"
Cohesion: 0.16
Nodes (17): allTransactions(), apiKey(), CATEGORY_PT, classify(), ItemSync, loadRules(), mergeNext(), PAccount (+9 more)

### Community 54 - "models.ts"
Cohesion: 0.06
Nodes (6): react-router, ContactForm(), isEmail(), Props, Models(), MODELS

### Community 55 - "payments.ts"
Cohesion: 0.48
Nodes (6): Body, brl(), day(), handler(), iso(), mapPayment()

### Community 56 - "SeasonDeco.tsx"
Cohesion: 0.06
Nodes (66): handler(), handler(), callOnce(), geminiConfigured(), GeminiError, geminiJson(), GeminiPart, GeminiResponse (+58 more)

### Community 57 - "posts.ts"
Cohesion: 0.20
Nodes (17): handler(), handler(), Body, handler(), KINDS, validUrl(), ALLOWED_TYPES, blobUploadMode() (+9 more)

### Community 58 - "instagram-scheduler.yml"
Cohesion: 0.12
Nodes (16): APP_URL, CRON_SECRET, jobs, publish, name, on, schedule, workflow_dispatch (+8 more)

### Community 59 - "agenda.ts"
Cohesion: 0.13
Nodes (24): handler(), handler(), iso(), Item, part(), ymd(), Body, day() (+16 more)

### Community 60 - "finance/webhook.ts"
Cohesion: 0.16
Nodes (20): handler(), handler(), handler(), handler(), Payload, SYNC_EVENTS, handler(), Hook (+12 more)

### Community 61 - "ModelPreview.tsx"
Cohesion: 0.29
Nodes (11): Device, DeviceSwitch(), ExternalIcon(), Model, ModelPreview(), MonitorIcon(), PhoneIcon(), Screen() (+3 more)

### Community 62 - "Pendências do seu lado — CRM Dev Bossle"
Cohesion: 0.18
Nodes (10): 1. Colocar no ar (15 min), 2. Variáveis na Vercel, 3. Agendador de posts (GitHub), 4. Instagram (Meta), 5. Finanças (Pluggy), 6. No celular, 7. Teste rápido (10 min, depois do deploy), 8. O que não deu para testar daqui (+2 more)

### Community 63 - "analyze.ts"
Cohesion: 0.09
Nodes (39): checkAiFonts(), fetchLogo(), handler(), onGoogle(), AiKit, analyzeCss(), attr(), BrandKitInput (+31 more)

### Community 64 - "@neondatabase/serverless"
Cohesion: 0.15
Nodes (8): @neondatabase/serverless@^1.2.0, @neondatabase/serverless, pool, sqlFiles, files, logosDir, map, root

### Community 65 - "contractData.ts"
Cohesion: 0.12
Nodes (22): buildProposalEmailHtml(), escapeHtml(), isHttpUrl(), moneyBrl(), isCnpj(), buildContractPayload(), ContractPayload, estimateExecutionDays() (+14 more)

### Community 66 - "panelStyles.ts"
Cohesion: 0.08
Nodes (35): AI_LABEL, brDate(), cells(), CONF, Guide(), inline(), Learning(), Markdown() (+27 more)

### Community 67 - "NichePage.tsx"
Cohesion: 0.13
Nodes (35): COPY, Check, Diagnostico(), L, LABELS, Result, tone(), Bubble() (+27 more)

### Community 68 - "Editor.tsx"
Cohesion: 0.09
Nodes (36): findLogo(), templateBusinessName(), IconPicker(), MotionControls(), assetUrl(), Editor(), familiesOf(), inlineFamilies() (+28 more)

### Community 69 - "Nav.tsx"
Cohesion: 0.17
Nodes (20): LangButton(), Nav(), NAV_LINKS, RECRUITER_LINKS, SectionLink(), AudienceToggle(), NOW, RecruiterHero() (+12 more)

### Community 70 - "overlay.ts"
Cohesion: 0.11
Nodes (23): placementOf(), createOverlay(), show(), DropTarget, EXTERNAL_DRAG, freeCanvasOf(), GridCell, gridTracks() (+15 more)

### Community 71 - "PreviewWindow.tsx"
Cohesion: 0.18
Nodes (20): tabItem(), Envelope, openSiteChannel(), previewUrl(), SiteMsg, cleanInnerHtml(), clearEditorMarks(), frameLeftTemplate() (+12 more)

### Community 72 - "BuilderPanels.tsx"
Cohesion: 0.12
Nodes (17): BlocksPanel(), ElementDef, ELEMENTS, wrapInSection(), ICONS, iconSvg(), ANIMS, BLANK_SECTIONS (+9 more)

### Community 73 - "brand.ts"
Cohesion: 0.25
Nodes (21): bodyVars(), classifyVars(), contrast(), docSize(), imagePalette(), inkOn(), kitFromDoc(), kitOverrides() (+13 more)

### Community 74 - "api/orcamentos.ts"
Cohesion: 0.20
Nodes (15): handler(), handler(), STATUSES, handler(), expiresAt(), handler(), pick(), loadIgCredential() (+7 more)

### Community 75 - "meta/webhook.ts"
Cohesion: 0.22
Nodes (16): handler(), COMMENT_FIELDS, handler(), one(), appSecret(), flattenEvents(), KEEP_EVENTS, MetaChange (+8 more)

### Community 76 - "bot/leads.ts"
Cohesion: 0.18
Nodes (17): BotLeadBody, clip(), Db, findExisting(), handler(), LEAD_FIELDS, listStage(), Outcome (+9 more)

### Community 77 - "Sites.tsx"
Cohesion: 0.20
Nodes (17): blankPage(), sectionById(), editorUrl(), deleteDraft(), listDrafts(), saveDraft(), SiteDraft, KitList() (+9 more)

### Community 78 - "digestEmail.ts"
Cohesion: 0.24
Nodes (14): panelUrl(), TodayData, brl(), buildDigestHtml(), digestHasContent(), esc(), plural(), section() (+6 more)

### Community 79 - "LibraryPanels.tsx"
Cohesion: 0.24
Nodes (14): ElementsPanel(), LibraryPayload, startDrag(), UploadsPanel(), deleteBlock(), deleteUpload(), getDraft(), listUploads() (+6 more)

### Community 80 - "outline.ts"
Cohesion: 0.17
Nodes (15): CLASS_NAME, ID_NAME, LAYER_TAG, layerName(), LayerNode, layersOf(), OutlineItem, readOutline() (+7 more)

### Community 81 - "templateDoc.ts"
Cohesion: 0.20
Nodes (13): CssVar, escapeRe(), exportHtml(), ImageRef, readImages(), readVars(), replaceEverywhere(), replaceUrl() (+5 more)

### Community 82 - "Getting Started with Neon"
Cohesion: 0.18
Nodes (13): 1. Install the Neon CLI, 2. Install the Neon MCP Server, 3. Install Neon Agent Skills, 4. Link Your Project and Get Started, Bootstrap a New Project, Branch-First Dev Flow, Check the CLI, then credentials, Combined setup: `neon init` (+5 more)

### Community 83 - "guide.ts"
Cohesion: 0.29
Nodes (10): handler(), GuideRow, handler(), iso(), view(), handler(), hasBotToken(), inSendWindow() (+2 more)

### Community 84 - "proposalTemplate.ts"
Cohesion: 0.23
Nodes (11): buildProposalTemplate(), downloadProposalTemplate(), num(), parseItems(), parseLinks(), parseProposalTemplate(), ProposalTemplateData, ProposalTemplateFile (+3 more)

### Community 85 - "move.ts"
Cohesion: 0.36
Nodes (9): handler(), botActorFor(), botLabel(), canMove(), isFullBot(), isStage(), moveLead(), Stage (+1 more)

### Community 86 - "oauth.ts"
Cohesion: 0.42
Nodes (8): callback(), exchangeUnifiedCode(), graphVersion(), redirectUri(), start(), stateKey(), unifiedConfigId(), IG_SCOPES

### Community 87 - "prospectScore.ts"
Cohesion: 0.31
Nodes (9): updateProspect(), computeScore(), daysSince(), hasScoreData(), plain(), PRIORITY_NICHES, problemCount(), ScoreInput (+1 more)

### Community 88 - "kit.ts"
Cohesion: 0.20
Nodes (9): BUILDER_BASE, BUILDER_COMPONENTS, BUILDER_CSS, BUILDER_JS, BUILDER_SCRIPT_ID, BUILDER_STYLE_ID, BUILDER_VARS, ensureBuilderKit() (+1 more)

### Community 89 - "siteProject.ts"
Cohesion: 0.28
Nodes (6): color(), image(), sanitizeProject(), SiteProject, 4b. Instagram (`instagram`), Criar post — `POST /bot/instagram/posts`

### Community 90 - "SectionFade.tsx"
Cohesion: 0.50
Nodes (7): applySectionFade(), clamp(), clearSectionStyles(), enterAmount(), lerp(), SECTION_IDS, SectionFade()

### Community 91 - "Neon Infrastructure as Code"
Cohesion: 0.29
Nodes (7): Branch configuration, Function env and `neon deploy`, Function Triggers, Neon Infrastructure as Code, Provision services with neon config, Type-safe config: invalid setups don't compile, Type-safe env vars with parseEnv

### Community 92 - "ItemColors.tsx"
Cohesion: 0.43
Nodes (6): ColorRow(), ItemColors(), ItemColorValues, PaletteColor, toHex(), uniqueColors()

### Community 93 - "share.ts"
Cohesion: 0.73
Nodes (4): handler(), generateSharePassword(), generateShareToken(), publicProposalUrl()

### Community 94 - "botTokens.ts"
Cohesion: 0.53
Nodes (5): handler(), hashToken(), isBotScope(), newBotToken(), readBot()

### Community 95 - "3. Bot Dev Bossle (`prospector`)"
Cohesion: 0.33
Nodes (6): 3.1 Checar duplicado — `GET /bot/leads`, 3.2 Cadastrar ou atualizar — `POST /bot/leads`, 3.3 Descartar um lead — `POST /bot/move`, 3.4 Ver o que o Pedro aprovou e como ele editou — `GET /bot/leads?stage=aprovado`, 3.5 Editar trechos de um lead — `PATCH /bot/leads`, 3. Bot Dev Bossle (`prospector`)

### Community 97 - "Neon Documentation"
Cohesion: 0.67
Nodes (3): Fetching Docs as Markdown, Finding the Right Page, Neon Documentation

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `Funnel.tsx`, `package.json`, `Panel.tsx`, `useLanguage`, `types/orcamentos.ts`, `ProposalPdfDocument.tsx`, `Layout.tsx`, `App.tsx`, `dependencies`, `Contato.tsx`, `Prospects.tsx`, `Finance.tsx`, `LanguageContext.tsx`, `Home.tsx`, `ClientSheet.tsx`, `Today.tsx`, `Instagram.tsx`, `models.ts`, `SeasonDeco.tsx`, `ModelPreview.tsx`, `contractData.ts`, `panelStyles.ts`, `NichePage.tsx`, `Editor.tsx`, `Nav.tsx`, `PreviewWindow.tsx`, `BuilderPanels.tsx`, `Sites.tsx`, `LibraryPanels.tsx`, `outline.ts`, `SectionFade.tsx`?**
  _High betweenness centrality (0.273) - this node is a cross-community bridge._
- **Should `Funnel.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07954545454545454 - nodes in this community are weakly interconnected._
- **Why does `@vercel/node` connect `json` to `forgot-password.ts`, `learning.ts`, `package.json`, `withAuth`, `requireSession`, `json`, `prospectFunnel.ts`, `payments.ts`, `SeasonDeco.tsx`, `posts.ts`, `agenda.ts`, `finance/webhook.ts`, `analyze.ts`, `api/orcamentos.ts`, `meta/webhook.ts`, `bot/leads.ts`, `guide.ts`, `move.ts`, `oauth.ts`, `share.ts`, `botTokens.ts`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `learning.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `@neondatabase/serverless` connect `@neondatabase/serverless` to `learning.ts`, `instagram.ts`, `package.json`, `prospectFunnel.ts`, `withAuth`, `pluggy.ts`, `_lib/prospects.ts`, `requireSession`, `SeasonDeco.tsx`, `agenda.ts`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `Neon` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0967741935483871 - nodes in this community are weakly interconnected._