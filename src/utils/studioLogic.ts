import type {
  BlogPost,
  ContentBlock,
  InlineRun,
  InquiryItem,
  InquiryStatus,
  ProjectItem,
  UiKitItem,
} from '../types/studio';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function safeUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return '#';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (trimmed.startsWith('#')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
    if (allowedProtocols.includes(parsed.protocol.toLowerCase())) {
      return trimmed;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function isPublicWebhookUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host === '169.254.169.254' ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function estimateReadingTime(content: string): number {
  const words = content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[#>*_`[\]()-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export interface InquiryFormPayload {
  fullName: string;
  email: string;
  phone: string;
  serviceRequired: string;
  estimatedBudget: string;
  startTimeline: string;
  description: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormPayload, string>>;
}

export function validateInquiryPayload(payload: InquiryFormPayload): ValidationResult {
  const errors: Partial<Record<keyof InquiryFormPayload, string>> = {};

  if (!payload.fullName || payload.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!payload.email || !emailRegex.test(payload.email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }
  const cleanPhone = (payload.phone || '').replace(/[^0-9+]/g, '');
  if (!cleanPhone || cleanPhone.length < 7) {
    errors.phone = 'Please provide a valid phone or WhatsApp number.';
  }
  if (!payload.serviceRequired || !payload.serviceRequired.trim()) {
    errors.serviceRequired = 'Please select a service or package.';
  }
  if (!payload.estimatedBudget || !payload.estimatedBudget.trim()) {
    errors.estimatedBudget = 'Please select an estimated budget.';
  }
  if (!payload.startTimeline || !payload.startTimeline.trim()) {
    errors.startTimeline = 'Please select a target start timeline.';
  }
  if (!payload.description || payload.description.trim().length < 15) {
    errors.description = 'Please describe your project in at least 15 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsappInquiryUrl(
  whatsappNumberOrLink: string,
  payload: InquiryFormPayload
): string {
  const digits = whatsappNumberOrLink.replace(/[^0-9]/g, '') || '923034676708';
  const text = [
    '*New Project Inquiry — ZARVIX STUDIO*',
    `Name: ${payload.fullName}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Service / Package: ${payload.serviceRequired}`,
    `Budget: ${payload.estimatedBudget}`,
    `Timeline: ${payload.startTimeline}`,
    `Details: ${payload.description}`,
  ].join('\n');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function filterProjects(
  projects: ProjectItem[],
  category: string,
  searchQuery = ''
): ProjectItem[] {
  const q = searchQuery.trim().toLowerCase();
  return projects
    .filter((p) => p.published)
    .filter((p) => (category === 'All' ? true : p.category === category))
    .filter((p) => {
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || b.id - a.id);
}

export function filterUiKits(
  kits: UiKitItem[],
  category: string,
  searchQuery = ''
): UiKitItem[] {
  const q = searchQuery.trim().toLowerCase();
  return kits
    .filter((k) => k.published)
    .filter((k) => (category === 'All' ? true : k.category === category))
    .filter((k) => {
      if (!q) return true;
      return (
        k.title.toLowerCase().includes(q) ||
        k.description.toLowerCase().includes(q) ||
        k.category.toLowerCase().includes(q) ||
        k.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || b.id - a.id);
}

export function filterBlogs(
  blogs: BlogPost[],
  category: string,
  searchQuery = ''
): BlogPost[] {
  const q = searchQuery.trim().toLowerCase();
  return blogs
    .filter((b) => b.status === 'published')
    .filter((b) => (category === 'All' ? true : b.category === category))
    .filter((b) => {
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function filterInquiries(
  inquiries: InquiryItem[],
  statusFilter: InquiryStatus | 'All',
  searchQuery = '',
  dateFilter = ''
): InquiryItem[] {
  const q = searchQuery.trim().toLowerCase();
  return inquiries
    .filter((inq) => (statusFilter === 'All' ? true : inq.status === statusFilter))
    .filter((inq) => (dateFilter ? inq.createdAt.slice(0, 10) === dateFilter : true))
    .filter((inq) => {
      if (!q) return true;
      return (
        inq.fullName.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.serviceRequired.toLowerCase().includes(q) ||
        inq.description.toLowerCase().includes(q)
      );
    });
}

export function parseInlineRuns(text: string): InlineRun[] {
  const runs: InlineRun[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push({ type: 'text', text: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      runs.push({ type: 'bold', text: token.slice(2, -2) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      runs.push({ type: 'italic', text: token.slice(1, -1) });
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        runs.push({
          type: 'link',
          text: linkMatch[1],
          href: safeUrl(linkMatch[2]),
        });
      } else {
        runs.push({ type: 'text', text: token });
      }
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    runs.push({ type: 'text', text: text.slice(lastIndex) });
  }

  return runs.length > 0 ? runs : [{ type: 'text', text }];
}

export function parseArticleBlocks(markdown: string): ContentBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ContentBlock[] = [];
  let listBuffer: InlineRun[][] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: 'ul', items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    const imageMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line);
    if (imageMatch) {
      flushList();
      blocks.push({
        type: 'image',
        alt: imageMatch[1] || 'Article visual',
        url: safeUrl(imageMatch[2]),
      });
      continue;
    }

    if (line.startsWith('### ')) {
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
      continue;
    }

    if (line.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
      continue;
    }

    if (line.startsWith('> ')) {
      flushList();
      blocks.push({ type: 'quote', text: line.slice(2).trim() });
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(parseInlineRuns(line.slice(2).trim()));
      continue;
    }

    flushList();
    blocks.push({ type: 'p', runs: parseInlineRuns(line) });
  }

  flushList();
  return blocks;
}
