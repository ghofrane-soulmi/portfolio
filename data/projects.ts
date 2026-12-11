import type { Period, Project } from '../shared/types'
import { placeholder } from '../shared/utils/placeholder'

/*
 * Minefall, Atelier Dorée, Bookly (two entries) and Pushpilot are personal projects with public
 * code. Everything after them is client work, written as case studies:
 * - No client names in titles.
 * - No real screenshots: `images` stays empty and an abstract cover is generated.
 * - "estimated" is kept wherever it appears in the source material.
 */

const ROLE = 'Full Stack Developer'
const IBERIS = 'Iberis → Travel To Do'
const NEXT_CONSULT = 'Next Consult'

const periodTbd = (project: string): Period => ({
  start: placeholder(`start date for ${project}`),
  end: placeholder(`end date for ${project}`),
})

const problemTbd = (project: string): string =>
  placeholder(`problem statement for ${project} (what was broken or missing before)`)

const BOOKLY = 'Personal project'
const BOOKLY_PERIOD: Period = { start: '2026-08', end: null }
const BOOKLY_API_REPO = {
  label: 'GitHub: API (Laravel)',
  href: 'https://github.com/ghofrane-soulmi/Bookly_backend',
}

export const projects: Project[] = [
  {
    id: 'minefall',
    slug: 'minefall',
    title: 'Minefall',
    summary:
      'Real-time 2-player strategy game: drop tokens, line up four, and beware of your opponent’s hidden mines.',
    overview:
      'Minefall is a real-time 2-player strategy game: drop tokens, line up four, and beware of your opponent’s hidden mines. It is written in TypeScript (strict) end to end, with a NestJS + Socket.IO game server deployed on Render and a Vue 3 web client deployed on Vercel.',
    features: [
      'Guest play with a nickname',
      'Private rooms with a share link and QR code',
      'Quick match: a “Play now” matchmaking queue',
      'Play solo against a bot (easy or normal)',
      'Spectator mode',
      'Live chat with emoji reactions',
      'Reconnection after a refresh (60 s grace period)',
      'Rematch',
      'Accounts and personal stats',
      'Animations',
      'Keyboard play and screen-reader support',
    ],
    impact: ['~310 automated tests + 6 Playwright browser tests, all run in CI on every push'],
    highlights: [
      {
        title: 'Server-authoritative design',
        text: 'Clients only send intentions; the server validates every move and is the single source of truth.',
      },
      {
        title: 'Hidden information',
        text: 'Each player’s mines never reach the opponent’s browser: every message is built per player by a toPlayerView() function, proven by tests that scan 300 random games and the real network traffic.',
      },
      {
        title: 'Shared game engine',
        text: 'A pure, framework-free game engine shared by the server and the client, in a monorepo with pnpm workspaces.',
      },
      {
        title: 'Real-time robustness',
        text: 'Server-side timers, turn ids against double clicks, and reconnection that restores the exact game state.',
      },
      {
        title: 'Quality',
        text: '~310 automated tests + 6 Playwright browser tests (two browsers playing a full game), all run in CI on every push.',
      },
    ],
    role: 'Solo full-stack developer',
    stack: [
      'TypeScript',
      'NestJS',
      'Socket.IO',
      'Vue.js 3',
      'Pinia',
      'Tailwind CSS',
      'Vite',
      'PostgreSQL',
      'Prisma',
      'Vitest',
      'Playwright',
      'Docker',
      'GitHub Actions',
      'Vercel',
      'Render',
    ],
    category: 'web-application',
    company: 'Personal project',
    // PLACEHOLDER until the year is confirmed.
    period: {
      start: placeholder('year for Minefall'),
      end: placeholder('year for Minefall'),
    },
    images: [
      {
        // 7 MB animated GIF: cards show the light poster, the case study lazy-loads the GIF.
        src: '/projects/minefall/minefall-demo.gif',
        poster: '/projects/minefall/minefall-poster.jpg',
        width: 760,
        height: 487,
        alt: 'Animated demo of a Minefall match in two browser windows side by side: Alice and Bob take turns dropping tokens on the same board in real time, each sees only their own hidden mines, and the match ends with “You win!” on one screen and “You lose” on the other.',
      },
    ],
    liveUrl: 'https://mine-fall.vercel.app/',
    repoUrl: 'https://github.com/ghofrane-soulmi/MineFall',
    featured: true,
  },
  {
    id: 'atelier-doree',
    slug: 'atelier-doree',
    title: 'Atelier Dorée',
    summary:
      'Full-stack website and back office for an artisan bakery-pâtisserie in Lyon: a live oven in real time, click & collect and custom cake requests.',
    overview:
      'Atelier Dorée is a fictional artisan bakery-pâtisserie in Lyon, built as a portfolio project. The public site is in French: visitors follow the live oven, order for click & collect and request custom cakes. The team runs baking and orders from a Filament back office.',
    features: [
      'Live oven: what is baking, coming out of the oven and left in the shop window, in real time (WebSockets, with a polling fallback)',
      'Click & collect with a cart and 30-minute pickup slots with capacity',
      'Same-day orders capped by live stock; pre-orders up to 7 days ahead',
      'Signed confirmation links and a confirmation e-mail sent through a queue',
      'Custom cake requests with photo upload (private storage, temporary signed URLs)',
      'Cake request rules: date at least 3 days ahead, 4 to 60 servings',
      'Anti-spam: honeypot and rate limiting',
      'Back office (Filament) with roles: admin, baker, staff',
      '“Oven mode” for bakers',
      'Orders grouped by pickup slot, with a status workflow',
      'Live notifications for new orders',
      'JSON API with Sanctum and a consistent response envelope',
    ],
    impact: ['108 Pest tests, run on SQLite and PostgreSQL'],
    highlights: [
      {
        title: 'Real-time stock without overselling',
        text: 'Same-day orders are capped by live stock. Each order locks the stock rows in the database while it checks and reserves them, so two orders at the same moment cannot sell the same item. The new stock is broadcast with Reverb only after the transaction commits, so screens never show a change that was rolled back.',
      },
      {
        title: 'A live section that never looks empty on a free host',
        text: 'On the hosted demo, the oven runs by itself every 5 minutes, so there is always something baking when a visitor arrives. If the WebSocket connection drops, the page falls back to polling.',
      },
      {
        title: 'Several processes on one free container',
        text: 'One Docker image (FrankenPHP) runs four roles: the web server, the queue worker, the WebSocket server and the scheduler. It is deployed on Render, with PostgreSQL on Aiven.',
      },
      {
        title: 'Modular monolith',
        text: 'Seven modules with nwidart/laravel-modules: Catalog, Oven, Order, Customer, CakeRequest, Content and User. Logic lives in Services, with Form Requests, a Policy per model, Enums for statuses and Hashids for public ids.',
      },
    ],
    role: 'Solo: design to deployment',
    stack: [
      'Laravel 13',
      'Livewire 4',
      'Filament 5',
      'Laravel Reverb',
      'Laravel Echo',
      'Tailwind CSS 4',
      'GSAP',
      'Lenis',
      'Sanctum',
      'Pest',
      'PostgreSQL',
      'Docker',
      'FrankenPHP',
      'Render',
      'Aiven',
    ],
    category: 'web-application',
    company: 'Personal project',
    // PLACEHOLDER until the year is confirmed.
    period: {
      start: placeholder('year for Atelier Dorée'),
      end: placeholder('year for Atelier Dorée'),
    },
    /*
     * Screenshots of the live demo (1440x900). The first one is the cover on cards.
     * PLACEHOLDER, still to add (need a back-office login):
     *   backoffice-orders.jpg  Back office: orders grouped by pickup slot
     *   oven-mode.jpg          Back office: oven mode
     */
    images: [
      {
        src: '/projects/atelier-doree/live-oven.jpg',
        alt: 'Live oven section of the Atelier Dorée site, “Ce qui cuit en ce moment”: a mille-feuille and a wholemeal loaf marked “En cuisson”, each with a progress bar and the time left before it is ready',
        width: 1440,
        height: 900,
      },
      {
        src: '/projects/atelier-doree/home-hero.jpg',
        alt: 'Atelier Dorée home page hero on a warm brown background: “Le pain se regarde cuire.”, with buttons to watch the oven live and discover the menu',
        width: 1440,
        height: 900,
      },
      {
        src: '/projects/atelier-doree/menu.jpg',
        alt: 'Menu page “Ce qui sort de nos fours”, with category filters and bread cards showing live availability such as “91 disponibles” or “Épuisé”',
        width: 1440,
        height: 900,
      },
      {
        src: '/projects/atelier-doree/checkout.jpg',
        alt: 'Click & collect checkout “Réserver un créneau”: day tabs, a grid of 30-minute pickup slots and the order summary with the total',
        width: 1440,
        height: 900,
      },
    ],
    liveUrl: 'https://atelier-doree.onrender.com',
    // Never put the back-office password here: it is shared privately.
    liveNote:
      'Back-office demo account: admin@atelier-doree.test (password on request). Free hosting: the first visit after a quiet period can take about a minute to load.',
    repoUrl: 'https://github.com/ghofrane-soulmi/bakery',
    extraLinks: [
      {
        label: 'Back-office demo',
        href: 'https://atelier-doree.onrender.com/admin',
        kind: 'demo',
      },
    ],
    featured: true,
  },
  {
    id: 'bookly-booking-website',
    slug: 'bookly-booking-website',
    title: 'Bookly: Online Booking Website',
    summary:
      'Public site of a multi-tenant booking SaaS: a landing page, one booking page per business with live availability, and customer accounts to manage bookings.',
    problem:
      'Small salons, studios and clinics still take bookings by phone and DM. Clients cannot see free times, and businesses lose hours to back-and-forth and double bookings.',
    solution:
      'Built the customer side of Bookly: a marketing landing page and a public page per business at /b/{slug} with services, prices and opening hours. Free slots are computed server-side from opening hours and each staff member’s bookings, shown in the business’s timezone. Customers sign up once, book with any business and can cancel online up to a cut-off.',
    impact: [
      'Double bookings blocked server-side (row locks + HTTP 409)',
      'Live demo that rebuilds itself every night with fresh data',
      'Responsive, light and dark theme, tested end to end in a real browser',
    ],
    role: 'Solo: design, front end, API and deployment',
    stack: ['Vue.js 3', 'TypeScript', 'Vuetify 3', 'Pinia', 'Laravel 13', 'JWT', 'Vercel'],
    category: 'web-application',
    company: BOOKLY,
    period: BOOKLY_PERIOD,
    // The first image is the cover on cards and the case study: the live home page.
    images: [
      {
        src: '/projects/bookly/website-home.png',
        alt: 'Bookly home page: hero, call to action and product preview',
      },
      {
        src: '/projects/bookly/website-business-page.png',
        alt: 'Public booking page of the demo salon with services and opening hours',
      },
      {
        src: '/projects/bookly/website-booking.png',
        alt: 'Booking dialog with a day picker and free time slots',
      },
      { src: '/projects/bookly/website-mobile.png', alt: 'Booking page on a phone' },
    ],
    liveUrl: 'https://bookly-tn.vercel.app',
    repoUrl: 'https://github.com/ghofrane-soulmi/Bookly_frontoffice',
    extraLinks: [BOOKLY_API_REPO],
    featured: true,
  },
  {
    id: 'bookly-back-office',
    slug: 'bookly-back-office',
    title: 'Bookly: Business Back Office (SaaS)',
    summary:
      'Dashboard where each business runs its day: calendar, appointments, clients, services, invoices, staff and custom roles, on a multi-tenant Laravel API.',
    problem:
      'A booking page is only half the job: the business also needs one place for its team calendar, client history, invoicing and who is allowed to do what.',
    solution:
      'Built the staff app and the Laravel 13 API behind both apps. Every business is isolated by a tenant scope that fails closed, with per-business roles and permissions (owner, admin, staff, custom) that the menu and the API both enforce. Invoices use exact money in minor units with tax, discounts and partial payments. Deployed on Vercel with a TiDB (MySQL) database.',
    impact: [
      '138 automated backend tests, including tenant isolation',
      'Per-business roles and permissions enforced by API and UI',
      'Invoices from completed appointments in one click',
    ],
    role: 'Solo: architecture, API, back office and deployment',
    stack: [
      'Laravel 13',
      'PHP 8.4',
      'Vue.js 3',
      'TypeScript',
      'Vuetify 3',
      'MySQL / TiDB',
      'JWT',
      'Vercel',
    ],
    category: 'web-application',
    company: BOOKLY,
    period: BOOKLY_PERIOD,
    images: [
      {
        src: '/projects/bookly/backoffice-dashboard.png',
        alt: 'Back office dashboard with revenue, appointments and top services',
      },
      { src: '/projects/bookly/backoffice-calendar.png', alt: 'Team calendar in week view' },
      {
        src: '/projects/bookly/backoffice-invoice.png',
        alt: 'Invoice with tax, totals and payment actions',
      },
    ],
    liveUrl: 'https://bookly-admin-tn.vercel.app/login?demo=1',
    repoUrl: 'https://github.com/ghofrane-soulmi/Bookly_frontend',
    extraLinks: [BOOKLY_API_REPO],
    featured: true,
  },
  {
    id: 'pushpilot',
    slug: 'pushpilot',
    title: 'Pushpilot',
    summary:
      'An open-source dashboard that deploys Laravel apps to your own server with zero downtime: push to GitHub and the new version goes live; one click brings the previous one back.',
    overview:
      'Zero-downtime deployments for Laravel, self-hosted. Pushpilot is at v1.0 and open source under the MIT license, built in 3 weeks across 7 planned milestones.',
    problem:
      'Many developers deploy by SSH-ing into their server and running commands by hand. While that runs, visitors see errors, there is no easy rollback, and no record of who deployed what. The alternatives are paid services at $15–40 a month per server.',
    features: [
      'Servers over SSH: a dedicated SSH key per server, a connection test, and a check of the required tools with the exact command to fix anything missing',
      'Zero-downtime deployments: each release is built in its own folder, then the live version is switched atomically',
      'Deploy on git push through a GitHub webhook signed with HMAC SHA-256, or with one button',
      'Live deployment logs in the browser over WebSockets, with secrets masked',
      'One-click rollback in under 5 seconds, plus automatic rollback when the health check fails',
      'Notifications to Discord, Slack and email; a live dashboard; an activity log',
      'One-command self-hosting with automatic HTTPS',
    ],
    stats: [
      {
        value: '0 / 600',
        label: 'failed requests during live deployments, verified on every CI run',
      },
      { value: '< 5 s', label: 'rollback on a real server' },
      { value: '400+', label: 'automated tests, 17 of them against a real Ubuntu server' },
      {
        value: '6',
        label:
          'CI jobs on every push: PHP 8.3 & 8.4, frontend, Docker images, real-server tests, a full install on a clean machine',
      },
    ],
    impact: [],
    highlights: [
      {
        title: 'Cross-platform shell quoting',
        text: 'Caught a cross-platform shell-quoting bug: PHP’s escapeshellarg quotes differently on Windows. Replaced it with POSIX-only quoting, plus tests that run hostile input through a real shell.',
      },
      {
        title: 'Write-only .env editor',
        text: 'Values can be set but never read back.',
      },
      {
        title: 'Secrets and web hardening',
        text: 'Secrets encrypted at rest, a Content Security Policy with per-request nonces, and SSRF protection on notification webhooks.',
      },
    ],
    learnings: [
      'Design for failure first: the most important code decides what happens when a step fails.',
      'Test against the real thing: real-server tests found the bugs that mattered.',
      'Small, explicit steps beat clever scripts.',
    ],
    role: 'Solo developer: product, architecture, backend, frontend, DevOps',
    stack: [
      'Laravel 12',
      'PHP 8.4',
      'Vue.js 3',
      'TypeScript',
      'Inertia',
      'Tailwind CSS',
      'Laravel Reverb',
      'Redis',
      'Horizon',
      'PostgreSQL',
      'Docker',
      'FrankenPHP',
      'Pest',
      'GitHub Actions',
    ],
    category: 'devops-tooling',
    company: 'Personal project',
    period: { start: '2026-11', end: '2026-12' },
    /*
     * PLACEHOLDER: screenshots to add in /public/projects/pushpilot/, then list them
     * here (the first one becomes the cover on cards):
     *   dashboard.jpg        Live dashboard
     *   deployment-logs.jpg  Live deployment logs
     *   project-page.jpg     Project page
     *   rollback.jpg         Rollback
     * Until then, the neutral generated cover is shown (no stock images).
     */
    images: [],
    liveUrl: 'https://pushpilot-oy8x.onrender.com/',
    liveNote: 'Free hosting: the first load can take 30–60 seconds while it wakes up.',
    repoUrl: 'https://github.com/ghofrane-soulmi/pushpilot',
    featured: true,
  },
  {
    id: 'hr-management-platform',
    slug: 'hr-management-platform',
    title: 'HR Management Platform',
    summary:
      'REST API built from scratch with JWT, CSRF hardening and role-based access for 50+ employees across 6 departments, with real-time WebSocket notifications.',
    problem: problemTbd('HR Management Platform'),
    solution:
      'Built a REST API from scratch with JWT authentication, CSRF hardening and role-based access control. Added real-time WebSocket notifications with Laravel Reverb, triggered on employee response thresholds in the evaluation workflow.',
    impact: [
      'Role-based access for 50+ employees across 6 departments',
      'Estimated 30% fewer response-tracking delays',
    ],
    role: ROLE,
    stack: ['Laravel', 'Vue.js 3', 'TypeScript', 'JWT', 'Laravel Reverb', 'MySQL'],
    category: 'web-application',
    company: IBERIS,
    period: periodTbd('HR Management Platform'),
    images: [],
    featured: true,
  },
  {
    id: 'maintenance-helpdesk',
    slug: 'maintenance-helpdesk',
    title: 'Maintenance Helpdesk',
    summary:
      '8-stage ticket state machine taking each request from validation to resolution, on a co-designed database schema.',
    problem: problemTbd('Maintenance Helpdesk'),
    solution:
      'Built an 8-stage ticket state machine: request, validation, quote, purchase order, planning, intervention, resolution. Co-designed the database schema.',
    impact: ['Estimated 25% faster ticket resolution'],
    role: `${ROLE}, co-designed the database schema`,
    stack: ['Laravel', 'Vue.js 3', 'MySQL'],
    category: 'web-application',
    company: placeholder('company for Maintenance Helpdesk'),
    period: periodTbd('Maintenance Helpdesk'),
    images: [],
    featured: false,
  },
  {
    id: 'hotel-voucher-scanning-app',
    slug: 'hotel-voucher-scanning-app',
    title: 'Hotel Voucher Scanning App',
    summary:
      'Cross-platform mobile app for hotel staff with real-time Firebase push notifications.',
    problem: problemTbd('Hotel Voucher Scanning App'),
    solution:
      'Built a cross-platform mobile app for hotel staff with Ionic Vue, connected to a REST API, with real-time Firebase push notifications.',
    impact: ['Estimated 20% fewer manual reservation errors'],
    role: ROLE,
    stack: ['Ionic Vue', 'Firebase', 'REST API'],
    category: 'mobile-app',
    company: placeholder('company for Hotel Voucher Scanning App'),
    period: periodTbd('Hotel Voucher Scanning App'),
    images: [],
    featured: false,
  },
  {
    id: 'invoicing-payment-reconciliation',
    slug: 'invoicing-payment-reconciliation',
    title: 'Invoicing and Payment Reconciliation Modules',
    summary:
      'Backend validation across invoicing, banking and payment reconciliation, handling 500+ transactions per month.',
    problem: problemTbd('Invoicing and Payment Reconciliation Modules'),
    solution:
      'Built backend validation across invoicing, banking and payment reconciliation, integrated with the Slack API, Dropbox and the Flouci API.',
    impact: ['500+ transactions per month'],
    role: ROLE,
    stack: ['Laravel', 'Vue.js', 'Slack API', 'Dropbox', 'Flouci API'],
    category: 'web-application',
    company: placeholder('company for Invoicing and Payment Reconciliation Modules'),
    period: periodTbd('Invoicing and Payment Reconciliation Modules'),
    images: [],
    featured: false,
  },
  {
    id: 'event-forum-live-platform',
    slug: 'event-forum-live-platform',
    title: 'Event and Forum Live Platform',
    summary: 'Real-time chat and live streaming for 200+ concurrent attendees.',
    problem: problemTbd('Event and Forum Live Platform'),
    solution: 'Built real-time chat over WebSockets and live streaming through the YouTube API.',
    impact: ['200+ concurrent attendees'],
    role: ROLE,
    stack: ['Laravel', 'WebSockets', 'YouTube API'],
    category: 'web-application',
    company: placeholder('company for Event and Forum Live Platform'),
    period: periodTbd('Event and Forum Live Platform'),
    images: [],
    featured: false,
  },
  {
    id: 'bank-checkbook-workflow',
    slug: 'bank-checkbook-workflow',
    title: 'Bank Checkbook Workflow',
    summary: 'Secure request-to-print interface for bank staff.',
    problem: problemTbd('Bank Checkbook Workflow'),
    solution:
      "Redesigned the bank's checkbook request-to-print workflow as a secure interface for bank staff.",
    impact: ['Estimated 35% fewer manual steps'],
    role: ROLE,
    stack: ['Laravel', 'Vue.js', 'MySQL'],
    category: 'web-application',
    company: NEXT_CONSULT,
    period: periodTbd('Bank Checkbook Workflow'),
    images: [],
    featured: false,
  },
  {
    id: 'e-commerce-platform',
    slug: 'e-commerce-platform',
    title: 'E-commerce Platform',
    summary: '200+ products, order tracking and secure customer authentication.',
    problem: problemTbd('E-commerce Platform'),
    solution:
      'Built an e-commerce platform with a product catalog, order tracking and secure customer authentication.',
    impact: ['200+ catalog items', 'Order tracking and secure customer authentication'],
    role: ROLE,
    stack: ['Laravel', 'Vue.js', 'MySQL'],
    category: 'web-application',
    company: NEXT_CONSULT,
    period: periodTbd('E-commerce Platform'),
    images: [],
    featured: false,
  },
]
