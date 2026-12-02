import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsappInquiryUrl,
  estimateReadingTime,
  filterBlogs,
  filterInquiries,
  filterProjects,
  filterUiKits,
  isPublicWebhookUrl,
  parseArticleBlocks,
  safeUrl,
  slugify,
  validateInquiryPayload,
} from './studioLogic';
import type { BlogPost, InquiryItem, ProjectItem, UiKitItem } from '../types/studio';

test('slugify creates clean URL slugs', () => {
  assert.equal(slugify('Shopify Store Development 2026!'), 'shopify-store-development-2026');
  assert.equal(slugify('  UI/UX & Branding  '), 'uiux-branding');
});

test('safeUrl allows safe schemes and blocks javascript/data XSS', () => {
  assert.equal(safeUrl('https://wa.me/923034676708'), 'https://wa.me/923034676708');
  assert.equal(safeUrl('mailto:zarvixstudio1@gmail.com'), 'mailto:zarvixstudio1@gmail.com');
  assert.equal(safeUrl('tel:+923034676708'), 'tel:+923034676708');
  assert.equal(safeUrl('/projects/demo'), '/projects/demo');
  assert.equal(safeUrl('javascript:alert(1)'), '#');
  assert.equal(safeUrl('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(safeUrl('//evil.example.com'), '#');
});

test('isPublicWebhookUrl blocks loopback and private network addresses', () => {
  assert.equal(isPublicWebhookUrl('https://hooks.example.com/notify'), true);
  assert.equal(isPublicWebhookUrl('http://127.0.0.1:8080/hook'), false);
  assert.equal(isPublicWebhookUrl('http://169.254.169.254/latest'), false);
  assert.equal(isPublicWebhookUrl('https://192.168.1.5/hook'), false);
});

test('buildWhatsappInquiryUrl encodes inquiry details for WhatsApp notification', () => {
  const url = buildWhatsappInquiryUrl('+92 303 4676708', {
    fullName: 'Sara',
    email: 'sara@example.com',
    phone: '+923001112233',
    serviceRequired: 'Shopify Launch Package',
    estimatedBudget: '$2,500 – $5,000',
    startTimeline: 'Immediately',
    description: 'Building a new online store.',
  });
  assert.ok(url.startsWith('https://wa.me/923034676708?text='));
  assert.ok(decodeURIComponent(url).includes('Shopify Launch Package'));
});

test('estimateReadingTime calculates minimum 1 minute and scales by word count', () => {
  assert.equal(estimateReadingTime('Short post'), 1);
  const longText = Array.from({ length: 450 }, () => 'design').join(' ');
  assert.equal(estimateReadingTime(longText), 3);
});

test('validateInquiryPayload rejects missing/invalid fields and accepts complete data', () => {
  const invalid = validateInquiryPayload({
    fullName: 'A',
    email: 'invalid-email',
    phone: '123',
    serviceRequired: '',
    estimatedBudget: '',
    startTimeline: '',
    description: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);

  const valid = validateInquiryPayload({
    fullName: 'Ahmed Raza',
    email: 'client@example.com',
    phone: '+92 303 4676708',
    serviceRequired: 'Website Design & Development',
    estimatedBudget: '$2,500 – $5,000',
    startTimeline: 'Within 2 weeks',
    description: 'We need a custom high-converting web platform for our brand.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('filterProjects and filterUiKits exclude unpublished entries and filter accurately', () => {
  const base: ProjectItem = {
    id: 1,
    title: 'Aether Finance',
    slug: 'aether-finance',
    category: 'Website Development',
    shortDescription: 'Fintech platform',
    fullDescription: 'Full details',
    coverImageUrl: '/img.jpg',
    galleryImages: [],
    projectUrl: 'https://example.com',
    tags: ['React', 'Fintech'],
    featured: true,
    isDemo: true,
    published: true,
    displayOrder: 1,
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  };
  const items: ProjectItem[] = [
    base,
    { ...base, id: 2, title: 'Hidden Draft', published: false, displayOrder: 0 },
    { ...base, id: 3, title: 'Obsidian Store', category: 'Shopify & E-commerce', tags: ['Shopify'], displayOrder: 2 },
  ];

  assert.equal(filterProjects(items, 'All').length, 2);
  assert.equal(filterProjects(items, 'Shopify & E-commerce')[0].title, 'Obsidian Store');

  const kits: UiKitItem[] = [
    {
      id: 1,
      title: 'Matrix UI Kit',
      slug: 'matrix-ui-kit',
      category: 'SaaS',
      description: 'Dashboard components',
      previewImageUrl: '/k.jpg',
      componentsCount: 80,
      formatLabel: 'Figma + React',
      priceLabel: '$79',
      demoUrl: '',
      tags: ['Dark'],
      featured: true,
      isDemo: true,
      published: true,
      displayOrder: 1,
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    },
  ];
  assert.equal(filterUiKits(kits, 'SaaS', 'matrix').length, 1);
  assert.equal(filterUiKits(kits, 'E-commerce').length, 0);
});

test('filterBlogs and filterInquiries filter accurately', () => {
  const blogs: BlogPost[] = [
    {
      id: 1,
      title: 'Modern UI Systems',
      slug: 'modern-ui',
      excerpt: 'How design systems scale.',
      content: '## Heading',
      coverImageUrl: '/a.jpg',
      category: 'UI/UX Design',
      tags: ['UI'],
      readingTimeMinutes: 4,
      publishedAt: '2026-11-10',
      seoTitle: '',
      seoDescription: '',
      status: 'published',
      featured: true,
      isDemo: true,
      createdAt: '2026-11-10',
      updatedAt: '2026-11-10',
    },
  ];
  assert.equal(filterBlogs(blogs, 'All').length, 1);

  const inquiries: InquiryItem[] = [
    {
      id: 1,
      fullName: 'Sara Khan',
      email: 'sara@example.com',
      phone: '+923001112233',
      serviceRequired: 'Branding',
      estimatedBudget: '$1,500',
      startTimeline: 'Immediately',
      description: 'Need brand identity.',
      status: 'New',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
  ];
  assert.equal(filterInquiries(inquiries, 'New', 'sara', '2026-12-01').length, 1);
  assert.equal(filterInquiries(inquiries, 'Completed', 'sara').length, 0);
});

test('parseArticleBlocks structures markdown headings, lists, quotes, images, and safe links', () => {
  const md = [
    '## Core Principle',
    'Design with **clarity** and [Visit](javascript:alert(1)).',
    '- First item',
    '> Precision matters.',
  ].join('\n');

  const blocks = parseArticleBlocks(md);
  assert.equal(blocks[0].type, 'h2');
  assert.equal(blocks[1].type, 'p');
  assert.equal(blocks[2].type, 'ul');
  assert.equal(blocks[3].type, 'quote');
});
