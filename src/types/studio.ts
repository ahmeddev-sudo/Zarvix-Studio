export type InquiryStatus = 'New' | 'In Progress' | 'Completed';

export interface SiteSettings {
  agencyName: string;
  tagline: string;
  heroBadge: string;
  heroHeading: string;
  heroSubtitle: string;
  heroServicesLine: string;
  heroPrimaryCtaText: string;
  heroPrimaryCtaLink: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaLink: string;
  heroImageUrl: string;
  coverImageUrl: string;
  logoUrl: string;
  footerLogoUrl: string;
  faviconUrl: string;
  aboutHeading: string;
  aboutDescription: string;
  aboutImageUrl: string;
  aboutApproachTitle: string;
  aboutApproachText: string;
  aboutMissionTitle: string;
  aboutMissionText: string;
  aboutFocusTitle: string;
  aboutFocusText: string;
  aboutWhyHeading: string;
  aboutWhyDescription: string;
  servicesHeading: string;
  servicesSubtitle: string;
  projectsHeading: string;
  projectsSubtitle: string;
  blogsHeading: string;
  blogsSubtitle: string;
  processHeading: string;
  processSubtitle: string;
  contactHeading: string;
  contactSubtitle: string;
  phone: string;
  whatsappNumber: string;
  whatsappLink: string;
  whatsappWebhookUrl: string;
  email: string;
  instagramUrl: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  physicalAddress: string;
  workingDays: string;
  openingTime: string;
  closingTime: string;
  timezoneLabel: string;
  seoTitle: string;
  seoDescription: string;
  socialShareImageUrl: string;
  announcementNotice: string;
  footerDescription: string;
  copyrightText: string;
  contactFormEnabled: boolean;
  liveViewersEnabled: boolean;
}

export interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  deliverables: string[];
  iconName: string;
  displayOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PackageItem {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  priceLabel: string;
  billingNote: string;
  features: string[];
  ctaText: string;
  popular: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface UiKitItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  description: string;
  previewImageUrl: string;
  componentsCount: number;
  formatLabel: string;
  priceLabel: string;
  demoUrl: string;
  tags: string[];
  featured: boolean;
  isDemo: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  coverImageUrl: string;
  galleryImages: string[];
  projectUrl: string;
  tags: string[];
  featured: boolean;
  isDemo: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  category: string;
  tags: string[];
  readingTimeMinutes: number;
  publishedAt: string;
  seoTitle: string;
  seoDescription: string;
  status: 'draft' | 'published';
  featured: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessStep {
  id: number;
  stepNumber: string;
  title: string;
  description: string;
  displayOrder: number;
}

export interface InquiryItem {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  serviceRequired: string;
  estimatedBudget: string;
  startTimeline: string;
  description: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: number;
  filename: string;
  url: string;
  altText: string;
  mimeType: string;
  sizeBytes: number;
  isSystemAsset: boolean;
  createdAt: string;
}

export interface PublicSitePayload {
  settings: SiteSettings;
  services: ServiceItem[];
  packages: PackageItem[];
  uiKits: UiKitItem[];
  projects: ProjectItem[];
  blogs: BlogPost[];
  processSteps: ProcessStep[];
  activeViewers: number;
}

export interface AdminDashboardStats {
  totalProjects: number;
  publishedProjects: number;
  totalBlogs: number;
  publishedBlogs: number;
  totalServices: number;
  totalPackages: number;
  totalUiKits: number;
  totalInquiries: number;
  newInquiries: number;
}

export type ContentBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; runs: InlineRun[] }
  | { type: 'ul'; items: InlineRun[][] }
  | { type: 'quote'; text: string }
  | { type: 'image'; url: string; alt: string };

export type InlineRun =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'link'; text: string; href: string };
