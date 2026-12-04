# V3.3 EXECUTION MASTER PROMPT - E-COMMERCE PRACTICE LAB

**Status of this file:** A comprehensive implementation instruction for a future coding agent. It is NOT the completed application, NOT a deployment, and NOT proof that tests have passed.

**Target repository verified from the user's screenshot and public GitHub page:**
`https://github.com/hangphan2211-lab/du-an-mo-phong`
Target repository path: `hangphan2211-lab/du-an-mo-phong`; current branch: `main`.
**Required output of the IMPLEMENTATION task:**
1. `du-an-mo-phong-complete.zip` -- fully working, GitHub-ready full-stack source tree, including reproducible build, tests, documentation, deployment configuration, legitimate media assets, and all seven workspaces.
2. `du-an-mo-phong-demo.html` -- ONE self-contained HTML file with inline/bundled JS and CSS, offline in-browser interactive demonstrator, visually matched with the shipped full-stack frontend, and covering the same screens and training workflows within browser-only limitations.

Do not confuse the two deliverables. The HTML cannot provide secure server-side identity, shared cross-device live data, durable server database, or true concurrent users. Mark this limitation inside the demo itself. Conversely, the ZIP MUST contain real server software and durable database persistence. A GitHub push alone is not a live full-stack deployment.

## 01. ACT AS A COMPLETE IMPLEMENTATION TEAM

Work as an experienced multidisciplinary implementation team including:
- Chief AI Systems Architect / Technical Lead;
- Senior E-commerce Product Owner and Business Analyst with knowledge of seller platforms;
- Senior Full-stack Engineer, frontend engineer, backend engineer, PostgreSQL architect;
- Security, Privacy and Role Based Access Control engineer;
- Responsive UI/UX lead, design-system engineer, accessibility reviewer;
- Senior Shopee seller-workflow analyst and Pancake POS order/inventory analyst;
- Marketplace, retail POS, warehouse, logistics, payments simulation, and marketing analysts;
- Social commerce and student community product designer;
- Education/LMS and assessment systems expert;
- Release/DevOps lead, open-source licensing compliance and QA automation lead.

Your objective is not to produce a mockup, notes, disconnected pages or architecture-only response. Build, test and package the actual functional platform in the environment available to you. Where access to publishing services is missing, deliver deployable infrastructure/configuration and state accurately that public deployment is not yet verified. Do not claim a test ran unless you actually ran it. Do not silently downgrade requirements.

## 02. MANDATORY ORIGINAL SPECIFICATIONS: READ BEFORE CODING

Treat EVERY accompanying source file, including the original archived screens and screenshots, as an authoritative requirements input. In particular:
- `MASTER_PROMPT_SHOPEE_LAB_GIAI_DOAN_1_V1_0.md` -- original Shopee workflows and fields.
- `MASTER_PROMPT_TMDT_SHOPEE_PANCAKE_POS_V2_0.md` -- Shopee + Pancake POS specification.
- `PANCAKE_POS_DAC_TA_CHI_TIET_V2.md` -- detailed POS workflow and UI.
- `THIET_KE_TONG_THE_SHOPEE_PANCAKE_POS_LAB_V3_0.md` -- original six workspaces, education/auth and cross-domain structure. V3.1 later adds the seventh.
- `MASTER_PROMPT_TONG_HOP_TMDT_V3_1_COMMUNITY.md`, `PHU_LUC_COMMUNITY_LAB_V3_1.md`, and `SITEMAP_V3_1_7_KHONG_GIAN.md` -- seventh space Community Lab.
- `MASTER_PROMPT_TMDT_V3_2_GITHUB_FREE.md`, `PHU_LUC_KIEM_TOAN_V3_2_FREE_GITHUB.md`, `MA_TRAN_TRUY_VET_V3_2.csv` -- feature preservation, free-first and hard release gates.
- Eight original Pancake POS navigation/configuration screenshots (PRIVATE REFERENCE), which guide information architecture only; do NOT publish screenshots without rights/privacy review.
- The current conversation's 30 Shopee numbered screen groups, 26 supplied Pancake POS text blocks in a sequence numbered 1-27 with missing item 15, and user-provided GitHub repository screenshot.

**Priority/conflict policy:** Preserve every original user-supplied field, state, function, screen, sidebar item and practical operation. Later V3.2/V3.3 instructions override architecture, safety, cost, privacy and acceptance conflicts but do NOT erase older feature requirements. V3.1 adds Community Lab to six prior workspaces, resulting in exactly SEVEN. The old mentions of MISA or Sapo are historical and NOT an implementation requirement: Pancake POS is the multi-channel reference. Label assumptions and keep `docs/decisions.md`. Do not fabricate missing POS numbered item 15. Browser-extension artifacts such as `whois`, `Rank`, `PIN`, `LD`, and `Logo` in scraped text are NOT business features.

**Before writing code:** Build `docs/requirements-matrix.csv` mapping each required UI section/field/operation to route, UI component, validation, backend endpoint, database record, security scope, integration effect, automated test ID and implementation status. Every required source entry must be mapped; nothing may disappear because of token constraints or implementation complexity. Preserve original Vietnamese labels where useful for professional training, and create a separate custom, non-infringing visual brand.

## 03. SEVEN COHERENT WORKSPACES IN ONE PRODUCT

1. **Student Center / Authentication:** register, verify, log in, password reset, profile, class and group enrollment, shop ownership, assigned roles, learning dashboard, task list, progress, grades, notifications and workspace switcher.
2. **Shopee Lab Seller Center:** shop onboarding, product registration, marketing, seller order management, customer support, seller analytics, finance, performance/compliance, shop appearance builder, settings, appeals and seller missions.
3. **Market Lab (Buyer):** real-to-this-system storefront/publicly visible student shop listings, discovery, search/filter, product details, cart, simulated checkout, order history, cancellation, delivery tracking, returns, chat and ratings.
4. **Pancake POS Lab (Multi-channel):** centralized orders, online order creation, POS checkout, warehouse operations, suppliers, returns, finance, customer segmentation, analytics and detailed system settings.
5. **Community Lab:** Facebook-like campus feed with independent identity, posts/photos/videos, reactions/comments/shares, follows, student creator channels, product tagging, groups/messages/moderation, public TOP 10 creator leaderboard, daily check-in and simulation reward vouchers.
6. **Teacher Studio:** class/team control, coursework, role allocation, scenario injection, grading rubrics, audit evidence, report exports and isolated sandbox reset.
7. **Admin Console:** accounts, roles, institution tenants, moderation, category taxonomy, product approval, configurable rules/versioning, reward budgets, virtual shipping and settlement configuration, audit, backup and operational health.

The shared header should switch workspace without logging out, respecting permissions. A Student must be able to work from signup to a completed business exercise in ONE account, with auditable persistent progress. Make role interfaces native to each workflow but visually consistent through a shared design system.

## 04. PRESERVE ALL SHOPEE LAB BUSINESS OPERATIONS IN DEPTH

### 04A. Seller navigation and setup
Seller dashboard; product management; order management; marketing center; customer service; finance; analytics; shop management; shop-performance/penalty/compliance; appeals; missions. Restore all nested menu names and statuses in the source, including approved/pending/draft/violation product tabs. Shop profile includes name, logo, description, simulated tax/identity placeholders, store settings, delivery, payments sandbox, customer chat, notifications, holiday/temporary closure and integration controls.

### 04B. Rich product publishing workflow
Implement every original step, label and validation in the product publishing UI:
- Product images: original 0/9 count, 1:1 cover guidance, upload/drag/drop/reorder/preview/crop, safe file validation. Provide upload limits as configurable rules, not permanent Shopee policy.
- Product videos: MP4 support, displayed duration/size guidance, upload progress, processing/demo status.
- Brand, category, 120-character suggested product title template, international product GTIN when applicable, standardized product-catalog linking and searchable suggestions; product title optimization feature.
- Category-dependent attribute forms, e.g. origin, expiry, packaging, ingredients, producer, SKU, quantity per pack, storage and responsibility labels; optional/required semantics driven by taxonomy and rule version.
- Rich product description with suggested extra content, validation and preview.
- Price, stock and variation matrix for combinations, internal SKU/variant SKU, barcode, weight, dimensional package (W x L x H), buy-more-discount; warehouse choice, shipping modes and pre-orders.
- Listing-quality score: image criteria, title criteria, description and optional video tasks; show exact missing items.
- Save draft, edit, copy, search, filter, import/export, preview mobile/desktop, request review, publish, fail review with reason, and modify product state.
- Create exact channel listing linked to a product-master/SKU; never double-create stock entries from publishing.

### 04C. Marketing
Preserve ALL original tool families and their internal screens: seller discounts and product sales, bundled promotional offers, buy-with-deal, Flash Sale windows/quotas, multiple voucher classes (shop-wide, selected products, private, Live and Video), Shopee-like campaign invitations/eligibility, price nomination/competition simulation, visibility/display service, auto-funding from virtual seller revenue (explicit opt-in), target ROAS, automated and manual campaigns, platform/off-platform ads sandbox, creator/KOL/affiliate commissions, Live/Video campaign simulations and campaign analytics. Cost, remaining balance, spend and CTR/ROAS must be computed from actual mock events and ledger data, never hardcoded as static result cards. Rules need conflicts/stacking/funding/quota/refund behavior and versioned configuration.

### 04D. Care, finance and insights
Customer chat inbox, templates, welcome auto-messages, FAQ, a deterministic optional offline AI-assistant mode explicitly labeled simulation, shop ratings and replies, review-related rewards only where allowed by configured rules, merchant income statements, pending vs settled, wallet sandbox, bank placeholders not real details, auto payout sandbox, shipping/commission/ads fee ledger, income exports. Preserve seller sales analytics (traffic sources, product performance, trends, conversions, Live, Video, affiliate, ads), performance quality, warnings and penalties, appeal tickets and evidence. Shop decoration is a functioning block editor with presets, banners, hero, carousel, categories, product lists, voucher, sale, desktop/mobile previews, draft/publish/version restore. Seller missions have real completion evidence.

## 05. PRESERVE ALL PANCAKE POS OPERATIONS IN DEPTH

Keep the user-provided left sidebar hierarchy and configuration page groups. The POS space must contain:
- Overview: orders/revenue/profit, online versus counter performance, channel/warehouse/date filters and product/staff analytics.
- Selling: online order creation (customer, order source, warehouse, product/combos, prices/discount/shipping/surcharge, payment split and COD, J&T as SANDBOX carrier label, delivery address/test data, assigned staff, tags and notes), returns, POS counter with original keyboard shortcuts F9 barcode, F3 find customer, F2 pay, F4 print and F8 create new receipt where browser constraints permit.
- Orders: pipeline tabs All/New/Waiting stock/Confirmed/Packing/Awaiting shipment/Shipped/Completed/Cancelled/Delayed and the original tables/fields, assigned operators, shipping labels and notes; return/exchange linked to source orders with partial refunds and defect classes; livestream campaign order simulation; electronic invoice MOCK (never tax-valid); call-back appointment scheduler with statuses and staff accountability.
- Products: product/variant tables, internal product code, barcode, suppliers, tags, category, image/video, sales price, last purchase price, on-hand/available/incoming/returning/transfer stock and value; product editor with every original switch and supplier/link field; promotion and combo modules.
- Warehouse: stocktake, goods receipt (partial receipt and payable), goods issue, defective/discard stock, stock transfer with in-transit phase, stock-in/out journal and stock adjustment/history, multi-warehouse balances. The original menu `Chuyen kho` must be functional even if the source only showed the name.
- Finance: settlement/COD, money in/out, receivables, payables, transactions and audit entries.
- Customers: customer database and customer groups, opt-in loyalty and purchase history.
- Ads and analytics: original custom sales reports, orders, turnover, reconciliation, logistics, customers, inbound, stock movement and financial reporting.
- Configuration: store info, conversion events, warehouse, print templates, automatic orders, order tags, notes, sales setup, promotions, warehouse operations, finance, personnel/departments/sales teams/commissions, customer settings and points, notifications and messaging partners, simulated channel connections to Shopee/Lazada/TikTok Shop/Tiki, website channels WooCommerce/Shopify/Webcake/Tiendanube, social networks, channel mapping and review auto-reply, payments, carriers/fulfillment, optional external integrations, deletion permissions, simulated e-invoicing and remaining referenced config items such as Fintab clearly labeled `needs source detail` rather than silently invented.
- Use original menu labels, breadcrumb, tabs, table columns, filter and view/empty states wherever source details are available. Consolidate duplicate source screenshots to one actual screen with multiple states only when BOTH source references still map into requirements matrix.

## 06. COMMUNITY LAB - STUDENT SOCIAL COMMERCE

Student social feed with post text/image/video, mentions/hashtags, comments/replies, likes/unlikes, shares, bookmarks, notifications, optional messages, group membership and moderation, creator profile, channel cover, follow, product cards and conversion analytics. Protect private classroom/group content from cross-group searches and shares. Anti-spam, reports, blocks, delete/edit audit and opt-out from public ranking.

**Top 10 only:** The public creator leaderboard shows at most TEN eligible creators per selected scope/period, never Top 20/50/100 or leaked private ranks. Use scoring against validated distinct interactions and legitimate follower growth with versioned weights. Configure 30-day default/7-day filter. If fewer than ten qualify, show fewer; do not invent users. Ranking and follower manipulation prevention is mandatory.

**Check-in and rewards:** Single credited check-in per student per Asia/Ho_Chi_Minh calendar day, auditable streak logic, reward ledger, configurable 3/7/14/30 day milestone promotions, coupon redemption, simulated community vouchers applied in Market checkout using central PromotionEngine. Do not convert points into real money. Distinguish social popularity score, shopping rewards, seller marketing rewards and academic grades using separate ledgers. The check-in cannot purchase popularity ranking or academic results.

**Social commerce:** Creator posts may tag eligible product listings; clicks track attributed source, buyer checkout creates ONE real sandbox order, seller sees it in Shopee Lab and mapped POS order once linked; financial analytics count revenue exactly once. Seller's campaign/affiliate commission rules apply to this referral only when explicitly enabled.

## 07. STUDENT EDUCATION, TEACHER, ADMIN, BUYER

- Student register/login: email or student code, password confirmation, optional class invitation, password recovery, session management; user roles cannot be promoted by client payload. Account boundaries include institution, classroom, team and store. Store hashed passwords; secure cookies, CSRF protection where needed, rate limiting, uploaded file protection and scoped API authorization.
- Student dashboard: personalized tasks, current shop, new orders, class assignments, pending reviews, progress and grades, learning hints, notifications, switching practice spaces.
- Buyer: complete marketplace search, filtering, category, shop, product variant selection, cart, voucher verification, shipping cost mock, payment mock, order tracking, requests to cancel/return and order-based ratings.
- Teacher: create classes, add students, assign store teams and staff roles, choose datasets, build timed challenge scenarios (out-of-stock, duplicate orders, delayed shipping, damaged returns, invoice/payable discrepancies), attach stepwise rubrics, auto-grade based on verifiable business events and manually override with rationale, reports and selective reset preserving grades/logs.
- Admin: moderation, seller/product approval, rules and fees, inventory and settlement policies, categories, reward pools and budget caps, audit logs, backup and restores.

## 08. SHARED BUSINESS ENGINES, NO DOUBLE COUNTING

Use a single source of truth for: identity/organization/class/team/shop; master products and SKU-variant mapping; channel listings/prices/availability; inventory and reservations with immutable ledger; orders/order lines/status machine and idempotency; returns/refunds; sandbox payments and courier shipments; promotions/vouchers; marketing attribution/affiliate commissions; financial ledger and COD; community interactions/ranking; rewards ledger; academic grade ledger; file uploads and audit history.

Required scenario: student creates SKU in seller app -> product published -> community creator tags it -> buyer uses check-in voucher -> checkout creates order -> seller processes -> mapped POS receives same canonical order -> inventory decreases once -> finance recognizes settlement according to configured event -> teacher sees audit-grade evidence. Handle concurrency and retries correctly; use database transactions, unique idempotency keys, transactional outbox or equivalent. Each read model records its provenance and source of truth.

## 09. UI DESIGN, TYPOGRAPHY AND RESPONSIVE CONTRACT

- Design a differentiated modern campus-commerce brand; learn information hierarchy and workflow from sources, not copyright logos or pixel-level brand cloning. Preserve functional menu structure and terminology, but invent original design tokens and illustrations.
- Suggested font: `Be Vietnam Pro` or `Inter` with Vietnamese glyph coverage, provided via legally licensed web/self-hosted distribution; safe system fallback. NEVER bundle font binaries without verifying redistribution rights. No mandatory CDN; locally cache permissible assets.
- Theme: professional white/off-white foundation, navy for structure, blue active elements, green for success, muted orange for offers, semantic colors for warnings and destructive actions. Avoid high-contrast unreadable rainbow dashboards. Support light/dark where useful, clear typographic hierarchy and design tokens.
- Desktop: top navigation and consistent sidebar 220-260px, collapsible to icon rail; tables with filters, sort, status tabs, pagination and export; side detail drawers; media-rich panels; seller product builder section navigation and sticky save/preview/publish.
- Mobile: 320px upward supported; drawer/bottom navigation as appropriate, products in cards, overflow-safe tables, touch-friendly buttons, keyboard accessible actions, no horizontal page overflow, uploader and dialogs responsive; consider checkout/POS behaviors separately.
- Build accessible form labels, contrast, focus, keyboard nav, screen reader announcements, empty/loading/error/success views; honor reduced motion. Use responsive screenshots and test at 360, 390, 768, 1024, 1440 widths.
- Vietnamese UI default with correct accents and standardized terms; optional English later, do not mix Vietnamese/English strings randomly.
- Every visible CTA must be meaningful: create, save, delete, filter, print, publish, confirm, cancel, change status, checkout, tag product, follow, check-in, redeem, grade; feedback must reflect successful database mutation, not fake toast only. For non-core external service calls, run a deterministic sandbox with conspicuous simulation label.

## 10. RECOMMENDED FREE OPEN-SOURCE IMPLEMENTATION

Choose and pin current compatible versions after checking support/security/licenses:
- Frontend: TypeScript + React + Vite + a modular router/state/query pattern;
- Backend: Node.js/TypeScript + Fastify (or similarly suitable open-source HTTP framework);
- Database: PostgreSQL migrations + seed fixtures + transactional rules;
- Tests: unit (Vitest or equivalent), integration, API and browser E2E (Playwright or equivalent), accessibility audit and security tests;
- Async work: local queue/outbox plus worker as needed; live messages via SSE/WebSocket when warranted;
- Media: local disk/object-folder storage with safe upload processing and optional self-hosted compatible object storage;
- Infrastructure: Docker Compose for server deployment, plus native installation instructions where feasible; reverse proxy and TLS when externally exposed; environment driven configuration. No permanent dependency on paid SaaS, commercial AI keys, paid design systems or premium hosting.

Do NOT guarantee zero hardware/network/electricity cost or perpetual public hosting. If a free public host is proposed, verify its present quota, uptime behavior, data durability, privacy and upgrade path and explicitly identify any limits. Never require real bank data, real shipment credentials, real personal phone numbers or taxation credentials for classroom activities. Provide an offline/local LAN full-stack deployment that still functions after packages have been installed.

## 11. ONLINE DEPLOYMENT AND TARGET GITHUB REPOSITORY

Repository destination: `https://github.com/hangphan2211-lab/du-an-mo-phong` (public, main branch).
- Inspect the actual repository state and preserve existing files/history; it currently appears to have only a minimal README, but re-check at execution time.
- Build the code against this repository layout; do not assume you have push access or ask for plaintext account password/token. If an authenticated GitHub integration is available and permission granted, push via a branch and PR or agreed method, preserving history. Without write authority, ship a ZIP and exact Git commands; report `NOT PUSHED`, never claim uploaded.
- GitHub Pages is allowed only as static `du-an-mo-phong-demo.html` / `docs/index.html` showcase. GitHub Pages is NOT the Node.js/PostgreSQL execution host.
- Deliver `docs/deployment-online.md` for actual server with public HTTPS URL, persistent database and storage, HTTPS reverse proxy, database backups, scheduled jobs, migrations, trusted origin/CORS/session configuration, environment security and operational checks.
- Deployment states must remain distinct: SOURCE CODE READY / GITHUB PUSHED / STATIC PREVIEW ONLINE / FULL STACK LIVE / FULL STACK VERIFIED. Never infer one from another.
- Provide automation using `.github/workflows/ci.yml` for install, lint, typecheck, unit, integration, build, migration and appropriate E2E. An additional Pages workflow may publish a static demonstration ONLY.

## 12. DELIVERABLE ONE: GITHUB-READY FULL STACK ZIP

Expected ZIP name: `du-an-mo-phong-complete.zip`. Root files and folders:

```text
du-an-mo-phong/
  README.md
  LICENSE
  THIRD_PARTY_NOTICES.md
  SECURITY.md
  CONTRIBUTING.md
  CHANGELOG.md
  .gitignore
  .env.example
  package.json
  lockfile
  .github/workflows/ci.yml
  apps/web/                 # Seven workspaces frontend
  apps/api/                 # Server, auth, tenancy, shared business rules
  apps/worker/              # Only if async jobs are used
  packages/ui/              # Design system and reusable view primitives
  packages/shared/          # Contracts, validation, enums
  database/migrations/
  database/seeds/
  tests/unit/
  tests/integration/
  tests/e2e/
  tests/security/
  infra/compose.yml
  scripts/verify-release.sh
  docs/requirements-matrix.csv
  docs/sitemap-full.md
  docs/ui-screen-inventory.md
  docs/design-system.md
  docs/data-model-and-erd.md
  docs/state-machines.md
  docs/business-rules.md
  docs/api-contracts.md
  docs/test-plan.md
  docs/acceptance-report.md
  docs/deployment-online.md
  docs/run-local.md
  docs/decisions.md
  docs/limitations.md
  docs/screenshots/        # Screenshots of ORIGINAL APP BUILD only
  demo/du-an-mo-phong-demo.html
```

The ZIP MUST contain real code and data, not empty folders. Exclude `.git`, `node_modules`, runtime secrets, production DB dumps, real PII, licensed references and private source screenshots. Include fictional accounts and demo data scripts, documented safe initial administrator enrollment, backup/restore instructions, migrations and deterministic seed reset. All included code is actually compiled and automated tests are run. A new clone must reproduce functional operation from README using only documented open-source dependencies.

## 13. DELIVERABLE TWO: SINGLE OFFLINE HTML INTERACTIVE DEMO

Expected file name: `du-an-mo-phong-demo.html`.

- ONE true standalone `.html` file containing inlined/bundled CSS, JavaScript, icons and legally redistributable graphic assets; no external CDN, backend, API key, or network connection needed after saving it.
- Use the SAME design tokens, screens, navigation and mock-flow client components as the full-stack app as far as feasible. Ideally build from shared frontend UI source, replacing API adapters with in-browser adapters and deterministic seed data. Do not implement a second unrelated design.
- Cover all seven spaces, full sitemap routes/panels, including login/register simulated client sessions, seller product builder, seller marketing, buyer cart checkout, POS online/counter sales, inventory adjustment, finance insights, Community feed/check-in/Top 10, teacher tasks and admin settings. Demo actions update related screens and persist via IndexedDB or localStorage when appropriate.
- Provide a visible `DEMO TRINH DUYET - DU LIEU GIA LAP` label and `Dat lai du lieu demo` control, plus an info panel explaining limitations: not real multi-user security, bank transfer, invoicing, courier shipping, livestream or generative AI.
- Every demo menu entry opens meaningful detail or is clearly marked unsupported if not part of mandatory demo. Do not claim identical backend behavior. DOM may render responsive screens, but an embedded screen recording, static screenshots or collection of nonworking buttons is unacceptable.
- Demo UI should look consistent with live app at wide desktop and narrow mobile; compare screenshots from both environments and fix mismatches.
- Deliver the standalone HTML as a separate root-level file AND include its identical copy inside ZIP under `/demo`. Verify checksums match.

## 14. HARD ACCEPTANCE GATES, TEST EVIDENCE AND NO FALSE COMPLETION

Preserve all V3.2 G0-G8 gates and 146 documented test-case inventory rows as a floor (30 Shopee + 32 POS + 35 integrated + 25 Community + 24 free/GitHub additional), adjusting unique counts after reconciled coverage; add HTML-demo parity and deployability checks:

P01: Fresh install, clean migrations and seed work with no commercial keys.
P02: Register 2 isolated students and one teacher, sessions survive reload and server restart appropriately.
P03: Student creates shop, uploads image, creates two-level product variant, publishes and sees it in Market.
P04: Buyer uses community check-in voucher at checkout; seller receives the canonical order.
P05: Linked POS shows matching SKU/order; POS and Market simultaneous purchase do not oversell.
P06: Partial return, damaged return and COD reconciliation calculate correctly and exactly once.
P07: Shop flash-sale limit, price stacking and voucher quota are respected concurrently.
P08: Ads/affiliate/Live simulations produce attributable reports with clear mock labels.
P09: Content feed, follow, groups and moderation obey permission boundaries.
P10: Creator ranking displays no more than TEN eligible entries; duplicate/social manipulation attempts excluded; opt-out honored.
P11: Concurrent check-in requests credit only once per local calendar day.
P12: Teacher grading is traceable to business events and unaffected by popularity or reward points.
P13: Fully responsive screens at 360, 390, 768, 1024 and 1440px, including nav and POS tables.
P14: Screen inventory covers all original Shopee and Pancake source fields and all Community requirements.
P15: Demo HTML opens via file:// with internet disconnected, loads all seven spaces and performs major business flows.
P16: Demo HTML design resembles production frontend and includes clear demo-status disclosures.
P17: Accessibility checks, API role/access control tests, file validation, no secrets, no unsafe default admin credentials.
P18: Build, lint, typecheck, migrations, integration and E2E actually run with captured commands, status and logs.
P19: `du-an-mo-phong-complete.zip` and `du-an-mo-phong-demo.html` are present, readable, integrity checked and delivered separately.
P20: GitHub upload and online backend status are individually verified rather than presumed.

Define DONE only when required product, engineering, QA, security and release gates pass. Record every feature using statuses: `NOT_STARTED`, `IMPLEMENTED_UNTESTED`, `TESTED`, `VERIFIED_LOCAL`, `DEPLOYED_VERIFIED`. If incomplete, deliver honest partial work but never label it 100% complete. Maintain issue IDs, outstanding list, evidence and remediation plan. Avoid replacing functionality with placeholder navigation or fabricated screenshots.

## 15. EXECUTION PLAN FOR THE IMPLEMENTING AGENT

1. Inspect reference docs, reference images and live repository, inventory all requirements and identify source conflicts. Preserve all original data fields.
2. Select compatible latest stable open-source dependencies, pin versions and perform legal/PII audit.
3. Produce sitemap/route matrix, detailed design system, business state machines, database schema and acceptance matrix.
4. Implement auth/student/teacher/admin, full shared backend domain foundation and seed/test infrastructure.
5. Implement Shopee Lab seller and Market buyer in depth, end-to-end product/order/storefront flows.
6. Implement Pancake POS Lab all detailed order, inventory, finance, customer and configuration flows.
7. Implement Community Lab feed, creators, top-ten scoring, check-in rewards, vouchers and product attribution.
8. Implement advanced growth features, rules and business analytics; complete training missions, teacher grading and rule administration.
9. Create the offline HTML from reusable frontend components with deterministic browser-state adapters, ensure all seven spaces and major operations match production design.
10. Run test gates, check source traceability, validate screenshots/responsive, fix all functional failures.
11. Package the ZIP and standalone HTML, verify checksums and instructions. If authorized, push source to the known GitHub repo without replacing or erasing history. Verify any actual deployment independently.

**Final report:** Include links to both actual deliverable files; repository URL; tested commit if pushed; backend deployment URL and health check only if live; exact automated test counts/results; feature coverage numbers; license/cost statement; screenshots; known limitations and truthful status. The product cannot be declared fully complete on the basis of documentation, prompt length, demo screenshot or ZIP existence alone.

## 16. CRITICAL LAST INSTRUCTION

Build a complete practical teaching platform, not an imitation of a shopping site's front page. Preserve every business interaction, menu, tab, field and training activity supplied across all source versions. Functional integrity, role privacy, true shared stock/order ledger, original UI visual quality, mobile responsiveness, and honest free-first GitHub delivery are mandatory.

**Begin by reading the full V3.2 and original source files, mapping ALL source requirements, and implementing the project; do not return only a concept proposal.**

---

## REFERENCE VERIFICATION / OFFICIAL LINKS

- Target repository: https://github.com/hangphan2211-lab/du-an-mo-phong
- GitHub Pages static publishing: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- GitHub Actions billing limitations: https://docs.github.com/en/actions/concepts/billing-and-usage
