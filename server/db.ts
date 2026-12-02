import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  AdminDashboardStats,
  BlogPost,
  InquiryItem,
  InquiryStatus,
  MediaAsset,
  PackageItem,
  ProcessStep,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  UiKitItem,
} from '../src/types/studio';
import { estimateReadingTime, slugify } from '../src/utils/studioLogic';

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : process.env.VERCEL
    ? path.resolve('/tmp', 'zarvix-data')
    : path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const DB_PATH = path.resolve(DATA_DIR, 'zarvix.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    deliverables_json TEXT NOT NULL DEFAULT '[]',
    icon_name TEXT NOT NULL DEFAULT 'Globe',
    display_order INTEGER NOT NULL DEFAULT 0,
    published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    subtitle TEXT NOT NULL,
    price_label TEXT NOT NULL,
    billing_note TEXT NOT NULL DEFAULT '',
    features_json TEXT NOT NULL DEFAULT '[]',
    cta_text TEXT NOT NULL DEFAULT 'Select Package',
    popular INTEGER NOT NULL DEFAULT 0,
    published INTEGER NOT NULL DEFAULT 1,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ui_kits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    preview_image_url TEXT NOT NULL,
    components_count INTEGER NOT NULL DEFAULT 40,
    format_label TEXT NOT NULL DEFAULT 'Figma + React',
    price_label TEXT NOT NULL DEFAULT 'Free Preview',
    demo_url TEXT NOT NULL DEFAULT '',
    tags_json TEXT NOT NULL DEFAULT '[]',
    featured INTEGER NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 1,
    published INTEGER NOT NULL DEFAULT 1,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    cover_image_url TEXT NOT NULL,
    gallery_images_json TEXT NOT NULL DEFAULT '[]',
    project_url TEXT NOT NULL DEFAULT '',
    tags_json TEXT NOT NULL DEFAULT '[]',
    featured INTEGER NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 0,
    published INTEGER NOT NULL DEFAULT 1,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    cover_image_url TEXT NOT NULL,
    category TEXT NOT NULL,
    tags_json TEXT NOT NULL DEFAULT '[]',
    reading_time_minutes INTEGER NOT NULL DEFAULT 3,
    published_at TEXT NOT NULL,
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'published',
    featured INTEGER NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS process_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    step_number TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    service_required TEXT NOT NULL,
    estimated_budget TEXT NOT NULL,
    start_timeline TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media_assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    alt_text TEXT NOT NULL DEFAULT '',
    mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
    size_bytes INTEGER NOT NULL DEFAULT 0,
    is_system_asset INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

// Migrate older admin_users schema (if it used email column instead of username)
const adminCols = db.prepare('PRAGMA table_info(admin_users)').all() as Array<{ name: string }>;
const hasUsernameCol = adminCols.some((c) => c.name === 'username');
if (!hasUsernameCol) {
  db.exec(`
    DROP TABLE IF EXISTS admin_users;
    CREATE TABLE admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

// Pre-computed salted scrypt hash for configured studio admin username 'ahmed'
const DEFAULT_ADMIN_SCRYPT_HASH =
  'ecae7364ae2febe479281db2dfd2a79b:a16ffeec9fc8dd38f707551e16e25ca33687184dd4c73a4b3a09a487408a5fc953685cd708d5aba6ccbee0af5e8e57c4b37e35738ce8faf12d0ec496c0f676ab';

export const DEFAULT_SETTINGS: SiteSettings = {
  agencyName: 'ZARVIX STUDIO',
  tagline: 'Design. Market. Grow.',
  heroBadge: 'ZARVIX STUDIO — CREATIVE DIGITAL AGENCY',
  heroHeading: 'Design. Develop. Grow.',
  heroSubtitle:
    'We build powerful digital experiences, stunning websites, and creative solutions that help ambitious brands stand out and grow online.',
  heroServicesLine: 'WEBSITE DESIGN • BRANDING • DIGITAL MARKETING • CREATIVE SOLUTIONS',
  heroPrimaryCtaText: 'Start a Project',
  heroPrimaryCtaLink: '/contact',
  heroSecondaryCtaText: 'Explore Our Work',
  heroSecondaryCtaLink: '/gallery',
  heroImageUrl: '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
  coverImageUrl: '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
  logoUrl: '/assets/aistudio/logo_7e87c921.png',
  footerLogoUrl: '/assets/aistudio/logo_7e87c921.png',
  faviconUrl: '/assets/aistudio/logo_7e87c921.png',
  aboutHeading: 'More Than Just a Digital Agency.',
  aboutDescription:
    'At ZARVIX STUDIO, we combine creativity, technology, and strategy to transform ideas into meaningful digital experiences. We help businesses build a strong digital presence through modern design, powerful development, and creative solutions.',
  aboutImageUrl: '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
  aboutApproachTitle: 'Our Approach',
  aboutApproachText: 'Creative thinking, strategic planning, and attention to detail.',
  aboutMissionTitle: 'Our Mission',
  aboutMissionText: 'Helping businesses grow through meaningful digital experiences.',
  aboutFocusTitle: 'Our Focus',
  aboutFocusText: 'Modern design, performance, usability, and innovation.',
  aboutWhyHeading: 'Why Brands Choose ZARVIX STUDIO',
  aboutWhyDescription:
    'Every pixel, interaction, and line of production code is engineered with conversion clarity, clean aesthetics, and measurable performance in mind.',
  servicesHeading: 'What We Create',
  servicesSubtitle: 'Digital solutions designed to make your brand impossible to ignore.',
  projectsHeading: 'Gallery Showcase',
  projectsSubtitle: 'Explore our creative work, digital experiences, and projects built with purpose.',
  blogsHeading: 'Insights & Ideas',
  blogsSubtitle: 'Explore thoughts, trends, guides, and creative insights from the digital world.',
  processHeading: 'How We Work',
  processSubtitle: 'A disciplined four-phase studio workflow from discovery to launch.',
  contactHeading: "Let's Build Something Great Together.",
  contactSubtitle:
    'Have an idea or a project in mind? Tell us about it. Let’s turn your vision into something extraordinary.',
  phone: '+92 303 4676708',
  whatsappNumber: '+92 303 4676708',
  whatsappLink: 'https://wa.me/923034676708',
  whatsappWebhookUrl: '',
  email: 'zarvixstudio1@gmail.com',
  instagramUrl: 'https://www.instagram.com/_zavrix_studio',
  portfolioUrl: 'https://ahmedsudo.netlify.app/',
  linkedinUrl: '',
  githubUrl: '',
  physicalAddress: '',
  workingDays: '7 Days a Week',
  openingTime: '10:00 AM',
  closingTime: '2:00 AM',
  timezoneLabel: 'Pakistan Standard Time (PKT)',
  seoTitle: 'ZARVIX STUDIO — Design. Market. Grow.',
  seoDescription:
    'ZARVIX STUDIO is a creative digital agency specializing in Website Design & Development, UI/UX Design, Shopify Store Development, Branding, and Digital Marketing.',
  socialShareImageUrl: '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
  announcementNotice: '',
  footerDescription:
    'A creative digital agency crafting futuristic web experiences, high-converting Shopify stores, and enduring visual identities.',
  copyrightText: '© 2026 ZARVIX STUDIO. All rights reserved.',
  contactFormEnabled: true,
  liveViewersEnabled: true,
};

function seedInitialData(): void {
  const now = new Date().toISOString();

  // Ensure configured studio admin 'ahmed' exists
  db.prepare(
    'INSERT OR IGNORE INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)'
  ).run('ahmed', DEFAULT_ADMIN_SCRYPT_HASH, now);

  const existingSettings = db.prepare('SELECT id FROM site_settings WHERE id = 1').get();
  if (!existingSettings) {
    db.prepare('INSERT INTO site_settings (id, data_json, updated_at) VALUES (1, ?, ?)').run(
      JSON.stringify(DEFAULT_SETTINGS),
      now
    );
  }

  const serviceCount = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  if (serviceCount === 0) {
    const seedServices = [
      {
        title: 'Website Design & Development',
        description:
          'Custom, fast-loading, responsive websites engineered with modern frontend architecture, clean motion, and SEO structure.',
        deliverables: ['Custom Responsive Architecture', 'Performance & SEO Optimization', 'CMS & Backend Integration'],
        iconName: 'Globe',
      },
      {
        title: 'UI/UX Design',
        description:
          'Human-centered interfaces, wireframes, and interactive design systems built for clarity, retention, and effortless navigation.',
        deliverables: ['User Journey Mapping', 'Interactive Prototypes', 'Component Design Systems'],
        iconName: 'Layers',
      },
      {
        title: 'Shopify Store Development',
        description:
          'High-converting Shopify storefronts with tailored themes, streamlined checkout flows, and mobile-first product merchandising.',
        deliverables: ['Custom Liquid & Theme Setup', 'Conversion-Focused PDP Layout', 'App & Payment Integration'],
        iconName: 'ShoppingBag',
      },
      {
        title: 'E-commerce Solutions',
        description:
          'End-to-end digital commerce platforms with catalog architecture, inventory management, and scalable storefront performance.',
        deliverables: ['Scalable Store Architecture', 'Cart & Checkout Optimization', 'Analytics & Funnel Tracking'],
        iconName: 'CreditCard',
      },
      {
        title: 'Branding & Visual Identity',
        description:
          'Cohesive visual systems including logos, typography hierarchies, color palettes, and brand guidelines that command authority.',
        deliverables: ['Logo & Mark Systems', 'Brand Guidelines', 'Digital & Print Collateral'],
        iconName: 'Compass',
      },
      {
        title: 'Digital Marketing',
        description:
          'Targeted growth campaigns, content positioning, and performance creative designed to convert attention into loyal customers.',
        deliverables: ['Campaign Creative Direction', 'Social Growth Strategy', 'Conversion Funnel Audits'],
        iconName: 'TrendingUp',
      },
      {
        title: 'Creative Digital Solutions',
        description:
          'Bespoke interactive experiences, custom web applications, and tailored digital products engineered around unique business goals.',
        deliverables: ['Interactive Web Experiences', 'Custom Web Tools & Portals', 'Ongoing Technical Support'],
        iconName: 'Cpu',
      },
    ];

    const insertSvc = db.prepare(
      `INSERT INTO services (title, slug, description, deliverables_json, icon_name, display_order, published, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
    );
    seedServices.forEach((s, idx) => {
      insertSvc.run(
        s.title,
        slugify(s.title),
        s.description,
        JSON.stringify(s.deliverables),
        s.iconName,
        idx + 1,
        now,
        now
      );
    });
  }

  const packageCount = (db.prepare('SELECT COUNT(*) as c FROM packages').get() as { c: number }).c;
  if (packageCount === 0) {
    const seedPackages = [
      {
        name: 'Starter Presence',
        subtitle: 'Ideal for founders and local businesses launching a clean web identity.',
        priceLabel: '$499',
        billingNote: 'One-time project',
        features: [
          'Custom 5-Page Responsive Website',
          'Mobile-First Layout & Speed Optimization',
          'Contact Form + WhatsApp Integration',
          'Basic On-Page SEO Setup',
        ],
        ctaText: 'Start Starter Package',
        popular: 0,
      },
      {
        name: 'Business Growth & UI/UX',
        subtitle: 'Designed for scaling brands needing custom design systems and CMS control.',
        priceLabel: '$1,299',
        billingNote: 'One-time project',
        features: [
          'Bespoke UI/UX Wireframes & High-Fidelity Design',
          'Up to 10 Pages + Admin CMS Dashboard',
          'Blog, Gallery & Lead Capture Pipelines',
          'Interactive Motion & Analytics Setup',
        ],
        ctaText: 'Book Growth Package',
        popular: 1,
      },
      {
        name: 'Shopify & E-Commerce Launch',
        subtitle: 'High-converting online store engineered for seamless mobile checkout.',
        priceLabel: '$999',
        billingNote: 'One-time project',
        features: [
          'Custom Shopify Theme Setup & Branding',
          'Up to 30 Products & Collections Structured',
          'Payment, Shipping & App Configuration',
          'Conversion-Focused Product Detail Layout',
        ],
        ctaText: 'Launch Shopify Store',
        popular: 0,
      },
      {
        name: 'Brand Identity & Digital Scale',
        subtitle: 'Complete visual identity, web platform, and digital marketing foundation.',
        priceLabel: '$1,899',
        billingNote: 'Full studio suite',
        features: [
          'Logo System, Palette & Brand Guidelines',
          'Custom Full-Stack Website or Storefront',
          'Social Media Launch Creatives & Ad Assets',
          '30 Days Priority Post-Launch Support',
        ],
        ctaText: 'Book Full Studio Suite',
        popular: 0,
      },
    ];

    const insertPkg = db.prepare(
      `INSERT INTO packages (name, slug, subtitle, price_label, billing_note, features_json, cta_text, popular, published, display_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
    );
    seedPackages.forEach((p, idx) => {
      insertPkg.run(
        p.name,
        slugify(p.name),
        p.subtitle,
        p.priceLabel,
        p.billingNote,
        JSON.stringify(p.features),
        p.ctaText,
        p.popular,
        idx + 1,
        now,
        now
      );
    });
  }

  const uiKitCount = (db.prepare('SELECT COUNT(*) as c FROM ui_kits').get() as { c: number }).c;
  if (uiKitCount === 0) {
    const seedKits = [
      {
        title: 'Zarvix Matrix Design System',
        category: 'Agency & SaaS',
        description:
          'Complete dark and light dual-tone component library with LED matrix cards, navigation bars, and conversion sections.',
        previewImageUrl: '/src/assets/images/project_saas_dashboard_1796215170059.jpg',
        componentsCount: 96,
        formatLabel: 'Figma + React',
        priceLabel: '$69',
        demoUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Design System', 'Dual Theme', 'Tailwind'],
        featured: 1,
      },
      {
        title: 'Obsidian Commerce UI Kit',
        category: 'E-Commerce',
        description:
          'High-contrast product grids, slide-over cart drawers, variant selectors, and minimal editorial lookbooks.',
        previewImageUrl: '/src/assets/images/project_luxury_ecommerce_1796215169692.jpg',
        componentsCount: 64,
        formatLabel: 'Figma + Shopify',
        priceLabel: '$59',
        demoUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Shopify', 'Storefront', 'Minimal'],
        featured: 1,
      },
      {
        title: 'Flux Fintech & Analytics Kit',
        category: 'Dashboard UI',
        description:
          'Modular KPI strips, tabular financial grids, portfolio charts, and crisp form validation states.',
        previewImageUrl: '/src/assets/images/project_fintech_platform_1796215168661.jpg',
        componentsCount: 112,
        formatLabel: 'Figma + TypeScript',
        priceLabel: '$79',
        demoUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Fintech', 'Analytics', 'SaaS'],
        featured: 1,
      },
      {
        title: 'ARX Brand Guidelines Template',
        category: 'Branding',
        description:
          'Editable visual identity deck covering logo spacing, typographic scales, packaging grids, and social templates.',
        previewImageUrl: '/src/assets/images/project_brand_identity_1796215168668.jpg',
        componentsCount: 48,
        formatLabel: 'Figma Deck',
        priceLabel: '$45',
        demoUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Brand Deck', 'Identity', 'Typography'],
        featured: 0,
      },
    ];

    const insertKit = db.prepare(
      `INSERT INTO ui_kits (
        title, slug, category, description, preview_image_url, components_count,
        format_label, price_label, demo_url, tags_json, featured, is_demo,
        published, display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?)`
    );
    seedKits.forEach((k, idx) => {
      insertKit.run(
        k.title,
        slugify(k.title),
        k.category,
        k.description,
        k.previewImageUrl,
        k.componentsCount,
        k.formatLabel,
        k.priceLabel,
        k.demoUrl,
        JSON.stringify(k.tags),
        k.featured,
        idx + 1,
        now,
        now
      );
    });
  }

  const processCount = (db.prepare('SELECT COUNT(*) as c FROM process_steps').get() as { c: number }).c;
  if (processCount === 0) {
    const steps = [
      {
        stepNumber: '01',
        title: 'Discovery',
        description: 'We understand your business, goals, audience, and project requirements.',
      },
      {
        stepNumber: '02',
        title: 'Strategy & Design',
        description: 'We plan the experience and create a modern design direction.',
      },
      {
        stepNumber: '03',
        title: 'Development',
        description: 'We turn the approved design into a functional, responsive digital product.',
      },
      {
        stepNumber: '04',
        title: 'Launch & Support',
        description: 'We launch the project and help ensure everything works smoothly.',
      },
    ];
    const insertStep = db.prepare(
      `INSERT INTO process_steps (step_number, title, description, display_order) VALUES (?, ?, ?, ?)`
    );
    steps.forEach((st, idx) => {
      insertStep.run(st.stepNumber, st.title, st.description, idx + 1);
    });
  }

  const projectCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  if (projectCount === 0) {
    const demoProjects = [
      {
        title: 'Flux Capital — Fintech Web Platform',
        slug: 'flux-capital-fintech-platform',
        category: 'Website Development',
        shortDescription:
          'Concept web platform and executive analytics interface engineered for high-clarity financial workflows.',
        fullDescription:
          'A demonstration showcase illustrating how ZARVIX STUDIO architects dark-mode fintech web platforms. Built with clean modular data cards, responsive grid layouts, and crisp typographic hierarchy for real-time portfolio visibility.',
        coverImageUrl: '/src/assets/images/project_fintech_platform_1796215168661.jpg',
        galleryImages: [
          '/src/assets/images/project_fintech_platform_1796215168661.jpg',
          '/src/assets/images/project_saas_dashboard_1796215170059.jpg',
        ],
        projectUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Web Platform', 'Dark UI', 'Responsive Grid'],
        featured: 1,
        displayOrder: 1,
      },
      {
        title: 'Obsidian Objects — Luxury Shopify Storefront',
        slug: 'obsidian-objects-shopify-storefront',
        category: 'Shopify & E-commerce',
        shortDescription:
          'Minimalist e-commerce concept designed for architectural homeware with distraction-free merchandising.',
        fullDescription:
          'An editorial Shopify storefront concept focusing on monochrome product framing, streamlined variant selection, and mobile-first checkout ergonomics to maximize buyer confidence.',
        coverImageUrl: '/src/assets/images/project_luxury_ecommerce_1796215169692.jpg',
        galleryImages: [
          '/src/assets/images/project_luxury_ecommerce_1796215169692.jpg',
          '/src/assets/images/project_brand_identity_1796215168668.jpg',
        ],
        projectUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Shopify', 'E-commerce', 'Merchandising'],
        featured: 1,
        displayOrder: 2,
      },
      {
        title: 'ARX — Precision Brand Identity System',
        slug: 'arx-precision-brand-identity',
        category: 'Branding',
        shortDescription:
          'Complete visual identity, packaging grid, and metallic stationery direction for a modern hardware studio.',
        fullDescription:
          'A visual identity demonstration featuring structured typographic rules, packaging proportions, monochrome basalt textures, and subtle electric-blue accents built to scale across print and web.',
        coverImageUrl: '/src/assets/images/project_brand_identity_1796215168668.jpg',
        galleryImages: [
          '/src/assets/images/project_brand_identity_1796215168668.jpg',
          '/src/assets/images/blog_ui_architecture_1796215170483.jpg',
        ],
        projectUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Visual Identity', 'Packaging', 'Typography'],
        featured: 1,
        displayOrder: 3,
      },
      {
        title: 'Nexus Analytics — SaaS Control Workspace',
        slug: 'nexus-analytics-saas-workspace',
        category: 'UI/UX Design',
        shortDescription:
          'Data-dense SaaS operations console designed with tabular precision and clear visual hierarchy.',
        fullDescription:
          'A UI/UX system concept focused on turning complex operational metrics into calm, scannable views with disciplined contrast, keyboard-friendly navigation, and consistent component elevation.',
        coverImageUrl: '/src/assets/images/project_saas_dashboard_1796215170059.jpg',
        galleryImages: [
          '/src/assets/images/project_saas_dashboard_1796215170059.jpg',
          '/src/assets/images/project_fintech_platform_1796215168661.jpg',
        ],
        projectUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['UI/UX', 'SaaS Design', 'Design System'],
        featured: 1,
        displayOrder: 4,
      },
      {
        title: 'ZARVIX Studio — LED Matrix Visual System',
        slug: 'zarvix-studio-led-visual-system',
        category: 'Creative Design',
        shortDescription:
          'Bespoke brand motion language combining pixel-art portraiture, LED dot-matrix waves, and interactive canvas.',
        fullDescription:
          'Our signature studio visual direction: translating physical LED matrix lighting into a responsive, interactive browser experience with electric-blue light sweeps and custom geometric typography.',
        coverImageUrl: '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
        galleryImages: [
          '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
          '/assets/aistudio/logo_7e87c921.png',
        ],
        projectUrl: 'https://ahmedsudo.netlify.app/',
        tags: ['Creative Direction', 'Interactive Canvas', 'Motion'],
        featured: 0,
        displayOrder: 5,
      },
    ];

    const insertProject = db.prepare(
      `INSERT INTO projects (
        title, slug, category, short_description, full_description,
        cover_image_url, gallery_images_json, project_url, tags_json,
        featured, is_demo, published, display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?)`
    );

    demoProjects.forEach((p) => {
      insertProject.run(
        p.title,
        p.slug,
        p.category,
        p.shortDescription,
        p.fullDescription,
        p.coverImageUrl,
        JSON.stringify(p.galleryImages),
        p.projectUrl,
        JSON.stringify(p.tags),
        p.featured,
        p.displayOrder,
        now,
        now
      );
    });
  }

  const blogCount = (db.prepare('SELECT COUNT(*) as c FROM blog_posts').get() as { c: number }).c;
  if (blogCount === 0) {
    const demoBlogs = [
      {
        title: 'Why Every Business Needs a Professional Website',
        slug: 'why-every-business-needs-a-professional-website',
        excerpt:
          'Your website is often the first conversation a prospective client has with your brand. Here is why intentional design and speed matter.',
        category: 'Website Development',
        tags: ['Web Strategy', 'Credibility', 'Growth'],
        coverImageUrl: '/src/assets/images/blog_ui_architecture_1796215170483.jpg',
        publishedAt: '2026-11-18',
        featured: 1,
        content: [
          '## First Impressions Happen in Seconds',
          'Before a customer books a call or visits your store, they inspect your digital presence. A slow, outdated, or disorganized site quietly signals operational neglect—even when your actual service is exceptional.',
          '## What Separates a Professional Website from a Template',
          '- **Clear positioning above the fold**: Visitors immediately understand what you offer and who it serves.',
          '- **Consistent typography and spacing**: Deliberate visual hierarchy guides attention directly toward action.',
          '- **Mobile-first responsiveness**: Over half of commercial inquiries begin on a smartphone.',
          '- **Technical reliability**: Clean semantic markup, fast asset loading, and accessible controls.',
          '> A high-performing website works as your hardest-working salesperson—7 days a week.',
        ].join('\n\n'),
      },
      {
        title: 'The Importance of Modern UI/UX Design',
        slug: 'importance-of-modern-ui-ux-design',
        excerpt:
          'Good design is not decoration—it is clarity. Learn how thoughtful interface architecture reduces friction and elevates conversion.',
        category: 'UI/UX Design',
        tags: ['UI/UX', 'Usability', 'Conversion'],
        coverImageUrl: '/src/assets/images/project_saas_dashboard_1796215170059.jpg',
        publishedAt: '2026-11-21',
        featured: 1,
        content: [
          '## Clarity Beats Visual Noise',
          'Modern UI/UX design prioritizes effortless comprehension. When navigation feels predictable and every interactive element responds crisply, users trust the product underneath.',
          '## Core Pillars of Effective Product Interfaces',
          '- **Intentional contrast**: Highlight primary actions without overwhelming the screen.',
          '- **Predictable spacing**: Structured whitespace lets complex information breathe.',
          '- **Accessible controls**: Proper labels, keyboard focus states, and comfortable touch targets.',
        ].join('\n\n'),
      },
      {
        title: 'Shopify Development: Building Better Online Stores',
        slug: 'shopify-development-building-better-online-stores',
        excerpt:
          'From product discovery to checkout speed, discover the structural choices that turn Shopify storefronts into reliable revenue engines.',
        category: 'Shopify & E-commerce',
        tags: ['Shopify', 'E-commerce', 'Storefront'],
        coverImageUrl: '/src/assets/images/project_luxury_ecommerce_1796215169692.jpg',
        publishedAt: '2026-11-24',
        featured: 0,
        content: [
          '## Beyond Default Storefront Themes',
          'Launching on Shopify is straightforward, yet standing out requires tailored merchandising, sharp product photography framing, and fast page transitions.',
          '## Practical Storefront Improvements',
          '- **Focused product pages**: Surface pricing, key specs, shipping clarity, and the primary add-to-cart action cleanly.',
          '- **Lean app architecture**: Avoid bloated third-party scripts that slow down mobile browsing.',
          '- **Cohesive brand styling**: Match your store’s typography and palette to your wider visual identity.',
        ].join('\n\n'),
      },
      {
        title: 'How Strong Branding Builds Customer Trust',
        slug: 'how-strong-branding-builds-customer-trust',
        excerpt:
          'Consistent visual identity across your website, social channels, and packaging makes your business memorable and credible.',
        category: 'Branding',
        tags: ['Branding', 'Identity', 'Trust'],
        coverImageUrl: '/src/assets/images/project_brand_identity_1796215168668.jpg',
        publishedAt: '2026-11-27',
        featured: 0,
        content: [
          '## Consistency Signals Reliability',
          'Branding extends far beyond a logo file. It encompasses the tone of your copy, the precision of your layouts, and how cohesive your customer touchpoints feel.',
          '## Building a Cohesive System',
          '- **A distinct color discipline**: Stick to a focused palette rather than chasing passing trends.',
          '- **Recognizable typography**: Pair expressive headings with highly legible body copy.',
        ].join('\n\n'),
      },
      {
        title: 'Website Design Trends for Modern Businesses',
        slug: 'website-design-trends-for-modern-businesses',
        excerpt:
          'Dual light-and-dark architectural interfaces, purposeful micro-motion, and clean editorial typography are defining modern digital brands.',
        category: 'Creative Design',
        tags: ['Trends', 'Motion', 'Web Design'],
        coverImageUrl: '/src/assets/images/blog_digital_growth_1796215170773.jpg',
        publishedAt: '2026-11-30',
        featured: 0,
        content: [
          '## Restraint as a Competitive Advantage',
          'Modern digital brands are moving away from cluttered widgets toward focused, architectural layouts with deliberate motion and strong contrast.',
          '## What Works Right Now',
          '- **Balanced light and dark contrast**: Clean editorial surfaces paired with atmospheric obsidian showcases.',
          '- **Compositor-friendly motion**: Smooth scroll reveals and tactile hover transitions that stay responsive on mobile.',
        ].join('\n\n'),
      },
    ];

    const insertBlog = db.prepare(
      `INSERT INTO blog_posts (
        title, slug, excerpt, content, cover_image_url, category, tags_json,
        reading_time_minutes, published_at, seo_title, seo_description, status,
        featured, is_demo, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, 1, ?, ?)`
    );

    demoBlogs.forEach((b) => {
      insertBlog.run(
        b.title,
        b.slug,
        b.excerpt,
        b.content,
        b.coverImageUrl,
        b.category,
        JSON.stringify(b.tags),
        estimateReadingTime(b.content),
        b.publishedAt,
        `${b.title} | ZARVIX STUDIO`,
        b.excerpt,
        b.featured,
        now,
        now
      );
    });
  }

  const mediaCount = (db.prepare('SELECT COUNT(*) as c FROM media_assets').get() as { c: number }).c;
  if (mediaCount === 0) {
    const initialMedia = [
      {
        filename: 'logo_7e87c921.png',
        url: '/assets/aistudio/logo_7e87c921.png',
        altText: 'ZARVIX STUDIO Official Logo',
        mimeType: 'image/png',
        isSystemAsset: 1,
      },
      {
        filename: 'Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
        url: '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png',
        altText: 'ZARVIX STUDIO Futuristic Banner',
        mimeType: 'image/png',
        isSystemAsset: 1,
      },
      {
        filename: 'project_fintech_platform_1796215168661.jpg',
        url: '/src/assets/images/project_fintech_platform_1796215168661.jpg',
        altText: 'Flux Capital Fintech Platform Showcase',
        mimeType: 'image/jpeg',
        isSystemAsset: 1,
      },
      {
        filename: 'project_luxury_ecommerce_1796215169692.jpg',
        url: '/src/assets/images/project_luxury_ecommerce_1796215169692.jpg',
        altText: 'Obsidian Objects Shopify Storefront Showcase',
        mimeType: 'image/jpeg',
        isSystemAsset: 1,
      },
      {
        filename: 'project_brand_identity_1796215168668.jpg',
        url: '/src/assets/images/project_brand_identity_1796215168668.jpg',
        altText: 'ARX Brand Identity System Showcase',
        mimeType: 'image/jpeg',
        isSystemAsset: 1,
      },
      {
        filename: 'project_saas_dashboard_1796215170059.jpg',
        url: '/src/assets/images/project_saas_dashboard_1796215170059.jpg',
        altText: 'Nexus Analytics SaaS Workspace Showcase',
        mimeType: 'image/jpeg',
        isSystemAsset: 1,
      },
      {
        filename: 'blog_ui_architecture_1796215170483.jpg',
        url: '/src/assets/images/blog_ui_architecture_1796215170483.jpg',
        altText: 'Architectural UI Grid Light Lines',
        mimeType: 'image/jpeg',
        isSystemAsset: 1,
      },
      {
        filename: 'blog_digital_growth_1796215170773.jpg',
        url: '/src/assets/images/blog_digital_growth_1796215170773.jpg',
        altText: 'Frosted Glass & Electric Blue Refraction',
        mimeType: 'image/jpeg',
        isSystemAsset: 1,
      },
    ];
    const insertMedia = db.prepare(
      `INSERT OR IGNORE INTO media_assets (filename, url, alt_text, mime_type, size_bytes, is_system_asset, created_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`
    );
    initialMedia.forEach((m) => {
      insertMedia.run(m.filename, m.url, m.altText, m.mimeType, m.isSystemAsset, now);
    });
  }
}

seedInitialData();

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function getSiteSettings(): SiteSettings {
  const row = db.prepare('SELECT data_json FROM site_settings WHERE id = 1').get() as
    | { data_json: string }
    | undefined;
  if (!row) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(row.data_json) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function updateSiteSettings(partial: Partial<SiteSettings>): SiteSettings {
  const current = getSiteSettings();
  const next: SiteSettings = { ...current, ...partial };
  const now = new Date().toISOString();
  db.prepare('UPDATE site_settings SET data_json = ?, updated_at = ? WHERE id = 1').run(
    JSON.stringify(next),
    now
  );
  return next;
}

export function listServices(includeUnpublished = false): ServiceItem[] {
  const sql = includeUnpublished
    ? 'SELECT * FROM services ORDER BY display_order ASC, id ASC'
    : 'SELECT * FROM services WHERE published = 1 ORDER BY display_order ASC, id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    description: String(r.description),
    deliverables: parseJsonArray(String(r.deliverables_json)),
    iconName: String(r.icon_name),
    displayOrder: Number(r.display_order),
    published: Boolean(r.published),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function listPackages(includeUnpublished = false): PackageItem[] {
  const sql = includeUnpublished
    ? 'SELECT * FROM packages ORDER BY display_order ASC, id ASC'
    : 'SELECT * FROM packages WHERE published = 1 ORDER BY display_order ASC, id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    subtitle: String(r.subtitle),
    priceLabel: String(r.price_label),
    billingNote: String(r.billing_note || ''),
    features: parseJsonArray(String(r.features_json)),
    ctaText: String(r.cta_text || 'Select Package'),
    popular: Boolean(r.popular),
    published: Boolean(r.published),
    displayOrder: Number(r.display_order),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function listUiKits(includeUnpublished = false): UiKitItem[] {
  const sql = includeUnpublished
    ? 'SELECT * FROM ui_kits ORDER BY display_order ASC, id DESC'
    : 'SELECT * FROM ui_kits WHERE published = 1 ORDER BY display_order ASC, id DESC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    category: String(r.category),
    description: String(r.description),
    previewImageUrl: String(r.preview_image_url),
    componentsCount: Number(r.components_count),
    formatLabel: String(r.format_label),
    priceLabel: String(r.price_label),
    demoUrl: String(r.demo_url || ''),
    tags: parseJsonArray(String(r.tags_json)),
    featured: Boolean(r.featured),
    isDemo: Boolean(r.is_demo),
    published: Boolean(r.published),
    displayOrder: Number(r.display_order),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function listProjects(includeUnpublished = false): ProjectItem[] {
  const sql = includeUnpublished
    ? 'SELECT * FROM projects ORDER BY display_order ASC, id DESC'
    : 'SELECT * FROM projects WHERE published = 1 ORDER BY display_order ASC, id DESC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    category: String(r.category),
    shortDescription: String(r.short_description),
    fullDescription: String(r.full_description),
    coverImageUrl: String(r.cover_image_url),
    galleryImages: parseJsonArray(String(r.gallery_images_json)),
    projectUrl: String(r.project_url || ''),
    tags: parseJsonArray(String(r.tags_json)),
    featured: Boolean(r.featured),
    isDemo: Boolean(r.is_demo),
    published: Boolean(r.published),
    displayOrder: Number(r.display_order),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function getProjectBySlug(slug: string, includeUnpublished = false): ProjectItem | null {
  const sql = includeUnpublished
    ? 'SELECT * FROM projects WHERE slug = ?'
    : 'SELECT * FROM projects WHERE slug = ? AND published = 1';
  const r = db.prepare(sql).get(slug) as Record<string, unknown> | undefined;
  if (!r) return null;
  return {
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    category: String(r.category),
    shortDescription: String(r.short_description),
    fullDescription: String(r.full_description),
    coverImageUrl: String(r.cover_image_url),
    galleryImages: parseJsonArray(String(r.gallery_images_json)),
    projectUrl: String(r.project_url || ''),
    tags: parseJsonArray(String(r.tags_json)),
    featured: Boolean(r.featured),
    isDemo: Boolean(r.is_demo),
    published: Boolean(r.published),
    displayOrder: Number(r.display_order),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export function listBlogs(includeDrafts = false): BlogPost[] {
  const sql = includeDrafts
    ? 'SELECT * FROM blog_posts ORDER BY published_at DESC, id DESC'
    : "SELECT * FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC, id DESC";
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt),
    content: String(r.content),
    coverImageUrl: String(r.cover_image_url),
    category: String(r.category),
    tags: parseJsonArray(String(r.tags_json)),
    readingTimeMinutes: Number(r.reading_time_minutes),
    publishedAt: String(r.published_at),
    seoTitle: String(r.seo_title || ''),
    seoDescription: String(r.seo_description || ''),
    status: r.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(r.featured),
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function getBlogBySlug(slug: string, includeDrafts = false): BlogPost | null {
  const sql = includeDrafts
    ? 'SELECT * FROM blog_posts WHERE slug = ?'
    : "SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'";
  const r = db.prepare(sql).get(slug) as Record<string, unknown> | undefined;
  if (!r) return null;
  return {
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt),
    content: String(r.content),
    coverImageUrl: String(r.cover_image_url),
    category: String(r.category),
    tags: parseJsonArray(String(r.tags_json)),
    readingTimeMinutes: Number(r.reading_time_minutes),
    publishedAt: String(r.published_at),
    seoTitle: String(r.seo_title || ''),
    seoDescription: String(r.seo_description || ''),
    status: r.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(r.featured),
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export function listProcessSteps(): ProcessStep[] {
  const rows = db
    .prepare('SELECT * FROM process_steps ORDER BY display_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    stepNumber: String(r.step_number),
    title: String(r.title),
    description: String(r.description),
    displayOrder: Number(r.display_order),
  }));
}

export function listInquiries(): InquiryItem[] {
  const rows = db
    .prepare('SELECT * FROM inquiries ORDER BY created_at DESC, id DESC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    fullName: String(r.full_name),
    email: String(r.email),
    phone: String(r.phone),
    serviceRequired: String(r.service_required),
    estimatedBudget: String(r.estimated_budget),
    startTimeline: String(r.start_timeline),
    description: String(r.description),
    status: (r.status as InquiryStatus) || 'New',
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function listMediaAssets(): MediaAsset[] {
  const rows = db
    .prepare('SELECT * FROM media_assets ORDER BY is_system_asset ASC, created_at DESC, id DESC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    filename: String(r.filename),
    url: String(r.url),
    altText: String(r.alt_text),
    mimeType: String(r.mime_type),
    sizeBytes: Number(r.size_bytes),
    isSystemAsset: Boolean(r.is_system_asset),
    createdAt: String(r.created_at),
  }));
}

export function getAdminStats(): AdminDashboardStats {
  const totalProjects = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  const publishedProjects = (
    db.prepare('SELECT COUNT(*) as c FROM projects WHERE published = 1').get() as { c: number }
  ).c;
  const totalBlogs = (db.prepare('SELECT COUNT(*) as c FROM blog_posts').get() as { c: number }).c;
  const publishedBlogs = (
    db.prepare("SELECT COUNT(*) as c FROM blog_posts WHERE status = 'published'").get() as { c: number }
  ).c;
  const totalServices = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  const totalPackages = (db.prepare('SELECT COUNT(*) as c FROM packages').get() as { c: number }).c;
  const totalUiKits = (db.prepare('SELECT COUNT(*) as c FROM ui_kits').get() as { c: number }).c;
  const totalInquiries = (db.prepare('SELECT COUNT(*) as c FROM inquiries').get() as { c: number }).c;
  const newInquiries = (
    db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'New'").get() as { c: number }
  ).c;

  return {
    totalProjects,
    publishedProjects,
    totalBlogs,
    publishedBlogs,
    totalServices,
    totalPackages,
    totalUiKits,
    totalInquiries,
    newInquiries,
  };
}
