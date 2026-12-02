import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  requireAdmin,
  signSessionToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth';
import {
  db,
  getAdminStats,
  getBlogBySlug,
  getProjectBySlug,
  getSiteSettings,
  listBlogs,
  listInquiries,
  listMediaAssets,
  listPackages,
  listProcessSteps,
  listProjects,
  listServices,
  listUiKits,
  UPLOADS_DIR,
  updateSiteSettings,
} from './server/db';
import type { InquiryStatus } from './src/types/studio';
import {
  buildWhatsappInquiryUrl,
  estimateReadingTime,
  isPublicWebhookUrl,
  slugify,
  validateInquiryPayload,
} from './src/utils/studioLogic';

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_UPLOAD_MIMES: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

// Active live viewer presence map: sessionId -> lastSeenMs
const activeViewerSessions = new Map<string, number>();
const VIEWER_TTL_MS = 35_000;

function getActiveViewersCount(): number {
  const cutoff = Date.now() - VIEWER_TTL_MS;
  for (const [sid, ts] of activeViewerSessions.entries()) {
    if (ts < cutoff) activeViewerSessions.delete(sid);
  }
  return Math.max(1, activeViewerSessions.size);
}

// Connected admin SSE streams for instant website notifications
const adminNotificationStreams = new Set<Response>();

function broadcastAdminNotification(eventName: string, data: unknown): void {
  const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of adminNotificationStreams) {
    try {
      res.write(payload);
    } catch {
      adminNotificationStreams.delete(res);
    }
  }
}

function ensureUniqueSlug(
  table: 'projects' | 'blog_posts' | 'services' | 'packages' | 'ui_kits',
  baseSlug: string,
  excludeId?: number
): string {
  const clean = slugify(baseSlug) || `item-${Date.now()}`;
  let candidate = clean;
  let counter = 2;
  while (true) {
    const row = excludeId
      ? db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(candidate, excludeId)
      : db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(candidate);
    if (!row) return candidate;
    candidate = `${clean}-${counter}`;
    counter += 1;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Live viewer presence heartbeat
  app.post('/api/presence/ping', (req, res) => {
    const sid = String(req.body?.sessionId ?? '').trim().slice(0, 64);
    if (sid) {
      activeViewerSessions.set(sid, Date.now());
    }
    res.json({ activeViewers: getActiveViewersCount() });
  });

  app.get('/api/presence', (_req, res) => {
    res.json({ activeViewers: getActiveViewersCount() });
  });

  // Public site bundle
  app.get('/api/site', (_req, res) => {
    res.json({
      settings: getSiteSettings(),
      services: listServices(false),
      packages: listPackages(false),
      uiKits: listUiKits(false),
      projects: listProjects(false),
      blogs: listBlogs(false),
      processSteps: listProcessSteps(),
      activeViewers: getActiveViewersCount(),
    });
  });

  app.get('/api/projects', (_req, res) => {
    res.json({ projects: listProjects(false) });
  });

  app.get('/api/projects/:slug', (req, res) => {
    const project = getProjectBySlug(req.params.slug, false);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project });
  });

  app.get('/api/blogs', (_req, res) => {
    res.json({ blogs: listBlogs(false) });
  });

  app.get('/api/blogs/:slug', (req, res) => {
    const post = getBlogBySlug(req.params.slug, false);
    if (!post) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ post });
  });

  // Public contact inquiry submission -> stores in SQLite, broadcasts real-time website notification, builds WhatsApp notification
  app.post('/api/inquiries', (req, res) => {
    const body = req.body ?? {};
    const payload = {
      fullName: String(body.fullName ?? '').trim(),
      email: String(body.email ?? '').trim(),
      phone: String(body.phone ?? '').trim(),
      serviceRequired: String(body.serviceRequired ?? '').trim(),
      estimatedBudget: String(body.estimatedBudget ?? '').trim(),
      startTimeline: String(body.startTimeline ?? '').trim(),
      description: String(body.description ?? '').trim(),
    };

    const validation = validateInquiryPayload(payload);
    if (!validation.valid) {
      res.status(400).json({ error: 'Please correct the highlighted fields.', errors: validation.errors });
      return;
    }

    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO inquiries (
          full_name, email, phone, service_required, estimated_budget,
          start_timeline, description, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)`
      )
      .run(
        payload.fullName,
        payload.email,
        payload.phone,
        payload.serviceRequired,
        payload.estimatedBudget,
        payload.startTimeline,
        payload.description,
        now,
        now
      );

    const newId = Number(result.lastInsertRowid);
    const settings = getSiteSettings();
    const whatsappDispatchUrl = buildWhatsappInquiryUrl(
      settings.whatsappLink || settings.whatsappNumber,
      payload
    );

    // Real-time website admin notification broadcast
    broadcastAdminNotification('new_inquiry', {
      id: newId,
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      serviceRequired: payload.serviceRequired,
      estimatedBudget: payload.estimatedBudget,
      startTimeline: payload.startTimeline,
      description: payload.description,
      status: 'New',
      createdAt: now,
    });

    // Optional server-side WhatsApp webhook relay (if configured and public HTTPS/HTTP)
    const webhookUrl = settings.whatsappWebhookUrl?.trim() || process.env.WHATSAPP_WEBHOOK_URL?.trim();
    if (webhookUrl && isPublicWebhookUrl(webhookUrl)) {
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'zarvix_new_inquiry',
          inquiryId: newId,
          whatsappTarget: settings.whatsappNumber,
          ...payload,
          createdAt: now,
        }),
      }).catch(() => {
        // Non-blocking background webhook dispatch
      });
    }

    res.status(201).json({
      id: newId,
      message: 'Inquiry saved! Website notification sent & WhatsApp dispatch ready.',
      whatsappDispatchUrl,
    });
  });

  // Username + Password Admin Login (checks admin_users table with scrypt, plus optional ADMIN_PASSCODE override)
  app.post('/api/auth/login', (req, res) => {
    const username = String(req.body?.username ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const user = db
      .prepare('SELECT username, password_hash FROM admin_users WHERE username = ?')
      .get(username) as { username: string; password_hash: string } | undefined;

    if (user && verifyPassword(password, user.password_hash)) {
      const token = signSessionToken(user.username);
      res.json({ token, username: user.username });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envUsername = (process.env.ADMIN_USERNAME?.trim() || 'ahmed').toLowerCase();
    if (envPasscode && username === envUsername) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPasscode);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        const token = signSessionToken(username);
        res.json({ token, username });
        return;
      }
    }

    res.status(401).json({ error: 'Invalid username or password.' });
  });

  app.get('/api/auth/me', requireAdmin, (req: AuthenticatedRequest, res) => {
    res.json({ username: req.adminUser?.username });
  });

  // Update admin password inside protected CMS
  app.put('/api/admin/account', requireAdmin, (req: AuthenticatedRequest, res) => {
    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');
    const username = req.adminUser?.username || 'ahmed';

    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }

    const user = db
      .prepare('SELECT username, password_hash FROM admin_users WHERE username = ?')
      .get(username) as { username: string; password_hash: string } | undefined;

    if (!user || !verifyPassword(currentPassword, user.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    db.prepare('UPDATE admin_users SET password_hash = ? WHERE username = ?').run(
      hashPassword(newPassword),
      username
    );
    res.json({ message: 'Admin password updated successfully.' });
  });

  // Admin real-time SSE notifications stream
  app.get('/api/admin/notifications/stream', requireAdmin, (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    res.write('event: connected\ndata: {"ok":true}\n\n');
    adminNotificationStreams.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        adminNotificationStreams.delete(res);
      }
    }, 20_000);

    req.on('close', () => {
      clearInterval(heartbeat);
      adminNotificationStreams.delete(res);
    });
  });

  // Protected Admin Dashboard Overview
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      stats: getAdminStats(),
      recentInquiries: listInquiries().slice(0, 6),
      recentProjects: listProjects(true).slice(0, 5),
      recentBlogs: listBlogs(true).slice(0, 5),
      settings: getSiteSettings(),
      services: listServices(true),
      packages: listPackages(true),
      uiKits: listUiKits(true),
      projects: listProjects(true),
      blogs: listBlogs(true),
      processSteps: listProcessSteps(),
      inquiries: listInquiries(),
      media: listMediaAssets(),
    });
  });

  // Admin Settings
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const updated = updateSiteSettings(req.body ?? {});
    res.json({ settings: updated });
  });

  // Admin Process Steps
  app.put('/api/admin/process/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { stepNumber, title, description } = req.body ?? {};
    if (!title || !description) {
      res.status(400).json({ error: 'Step title and description are required.' });
      return;
    }
    db.prepare('UPDATE process_steps SET step_number = ?, title = ?, description = ? WHERE id = ?').run(
      String(stepNumber || '01').trim(),
      String(title).trim(),
      String(description).trim(),
      id
    );
    res.json({ processSteps: listProcessSteps() });
  });

  // Admin Services CRUD
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const { title, description, deliverables, iconName, displayOrder, published } = req.body ?? {};
    if (!title || !description) {
      res.status(400).json({ error: 'Service title and description are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('services', String(title));
    const list = Array.isArray(deliverables) ? deliverables.map(String).filter(Boolean) : [];
    const result = db
      .prepare(
        `INSERT INTO services (title, slug, description, deliverables_json, icon_name, display_order, published, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(title).trim(),
        slug,
        String(description).trim(),
        JSON.stringify(list),
        String(iconName || 'Globe'),
        Number(displayOrder ?? 10),
        published === false ? 0 : 1,
        now,
        now
      );
    res.status(201).json({ id: Number(result.lastInsertRowid), services: listServices(true) });
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { title, description, deliverables, iconName, displayOrder, published } = req.body ?? {};
    if (!title || !description) {
      res.status(400).json({ error: 'Service title and description are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('services', String(title), id);
    const list = Array.isArray(deliverables) ? deliverables.map(String).filter(Boolean) : [];
    db.prepare(
      `UPDATE services SET title = ?, slug = ?, description = ?, deliverables_json = ?, icon_name = ?, display_order = ?, published = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      String(title).trim(),
      slug,
      String(description).trim(),
      JSON.stringify(list),
      String(iconName || 'Globe'),
      Number(displayOrder ?? 0),
      published ? 1 : 0,
      now,
      id
    );
    res.json({ services: listServices(true) });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
    res.json({ services: listServices(true) });
  });

  // Admin Packages CRUD
  app.post('/api/admin/packages', requireAdmin, (req, res) => {
    const b = req.body ?? {};
    if (!b.name || !b.priceLabel) {
      res.status(400).json({ error: 'Package name and price label are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('packages', String(b.slug || b.name));
    const features = Array.isArray(b.features) ? b.features.map(String).filter(Boolean) : [];
    const result = db
      .prepare(
        `INSERT INTO packages (name, slug, subtitle, price_label, billing_note, features_json, cta_text, popular, published, display_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(b.name).trim(),
        slug,
        String(b.subtitle || '').trim(),
        String(b.priceLabel).trim(),
        String(b.billingNote || '').trim(),
        JSON.stringify(features),
        String(b.ctaText || 'Select Package').trim(),
        b.popular ? 1 : 0,
        b.published === false ? 0 : 1,
        Number(b.displayOrder ?? 10),
        now,
        now
      );
    res.status(201).json({ id: Number(result.lastInsertRowid), packages: listPackages(true) });
  });

  app.put('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const b = req.body ?? {};
    if (!b.name || !b.priceLabel) {
      res.status(400).json({ error: 'Package name and price label are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('packages', String(b.slug || b.name), id);
    const features = Array.isArray(b.features) ? b.features.map(String).filter(Boolean) : [];
    db.prepare(
      `UPDATE packages SET name = ?, slug = ?, subtitle = ?, price_label = ?, billing_note = ?, features_json = ?, cta_text = ?, popular = ?, published = ?, display_order = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      String(b.name).trim(),
      slug,
      String(b.subtitle || '').trim(),
      String(b.priceLabel).trim(),
      String(b.billingNote || '').trim(),
      JSON.stringify(features),
      String(b.ctaText || 'Select Package').trim(),
      b.popular ? 1 : 0,
      b.published ? 1 : 0,
      Number(b.displayOrder ?? 0),
      now,
      id
    );
    res.json({ packages: listPackages(true) });
  });

  app.delete('/api/admin/packages/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM packages WHERE id = ?').run(Number(req.params.id));
    res.json({ packages: listPackages(true) });
  });

  // Admin UI Kits CRUD
  app.post('/api/admin/ui-kits', requireAdmin, (req, res) => {
    const b = req.body ?? {};
    if (!b.title || !b.description) {
      res.status(400).json({ error: 'UI Kit title and description are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('ui_kits', String(b.slug || b.title));
    const tags = Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean) : [];
    const result = db
      .prepare(
        `INSERT INTO ui_kits (
          title, slug, category, description, preview_image_url, components_count,
          format_label, price_label, demo_url, tags_json, featured, is_demo,
          published, display_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(b.title).trim(),
        slug,
        String(b.category || 'SaaS').trim(),
        String(b.description).trim(),
        String(b.previewImageUrl || '/src/assets/images/project_saas_dashboard_1796215170059.jpg').trim(),
        Number(b.componentsCount ?? 40),
        String(b.formatLabel || 'Figma + React').trim(),
        String(b.priceLabel || '$49').trim(),
        String(b.demoUrl || '').trim(),
        JSON.stringify(tags),
        b.featured ? 1 : 0,
        b.isDemo ? 1 : 0,
        b.published === false ? 0 : 1,
        Number(b.displayOrder ?? 10),
        now,
        now
      );
    res.status(201).json({ id: Number(result.lastInsertRowid), uiKits: listUiKits(true) });
  });

  app.put('/api/admin/ui-kits/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const b = req.body ?? {};
    if (!b.title || !b.description) {
      res.status(400).json({ error: 'UI Kit title and description are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('ui_kits', String(b.slug || b.title), id);
    const tags = Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean) : [];
    db.prepare(
      `UPDATE ui_kits SET
        title = ?, slug = ?, category = ?, description = ?, preview_image_url = ?,
        components_count = ?, format_label = ?, price_label = ?, demo_url = ?,
        tags_json = ?, featured = ?, is_demo = ?, published = ?, display_order = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      String(b.title).trim(),
      slug,
      String(b.category || 'SaaS').trim(),
      String(b.description).trim(),
      String(b.previewImageUrl || '/src/assets/images/project_saas_dashboard_1796215170059.jpg').trim(),
      Number(b.componentsCount ?? 40),
      String(b.formatLabel || 'Figma + React').trim(),
      String(b.priceLabel || '$49').trim(),
      String(b.demoUrl || '').trim(),
      JSON.stringify(tags),
      b.featured ? 1 : 0,
      b.isDemo ? 1 : 0,
      b.published ? 1 : 0,
      Number(b.displayOrder ?? 0),
      now,
      id
    );
    res.json({ uiKits: listUiKits(true) });
  });

  app.delete('/api/admin/ui-kits/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM ui_kits WHERE id = ?').run(Number(req.params.id));
    res.json({ uiKits: listUiKits(true) });
  });

  // Admin Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const b = req.body ?? {};
    if (!b.title || !b.shortDescription) {
      res.status(400).json({ error: 'Project title and short description are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('projects', String(b.slug || b.title));
    const gallery = Array.isArray(b.galleryImages) ? b.galleryImages.map(String).filter(Boolean) : [];
    const tags = Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean) : [];
    const result = db
      .prepare(
        `INSERT INTO projects (
          title, slug, category, short_description, full_description, cover_image_url,
          gallery_images_json, project_url, tags_json, featured, is_demo, published,
          display_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(b.title).trim(),
        slug,
        String(b.category || 'Website Development').trim(),
        String(b.shortDescription).trim(),
        String(b.fullDescription || b.shortDescription).trim(),
        String(b.coverImageUrl || '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png').trim(),
        JSON.stringify(gallery),
        String(b.projectUrl || '').trim(),
        JSON.stringify(tags),
        b.featured ? 1 : 0,
        b.isDemo ? 1 : 0,
        b.published === false ? 0 : 1,
        Number(b.displayOrder ?? 10),
        now,
        now
      );
    res.status(201).json({ id: Number(result.lastInsertRowid), projects: listProjects(true) });
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const b = req.body ?? {};
    if (!b.title || !b.shortDescription) {
      res.status(400).json({ error: 'Project title and short description are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('projects', String(b.slug || b.title), id);
    const gallery = Array.isArray(b.galleryImages) ? b.galleryImages.map(String).filter(Boolean) : [];
    const tags = Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean) : [];
    db.prepare(
      `UPDATE projects SET
        title = ?, slug = ?, category = ?, short_description = ?, full_description = ?,
        cover_image_url = ?, gallery_images_json = ?, project_url = ?, tags_json = ?,
        featured = ?, is_demo = ?, published = ?, display_order = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      String(b.title).trim(),
      slug,
      String(b.category || 'Website Development').trim(),
      String(b.shortDescription).trim(),
      String(b.fullDescription || b.shortDescription).trim(),
      String(b.coverImageUrl || '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png').trim(),
      JSON.stringify(gallery),
      String(b.projectUrl || '').trim(),
      JSON.stringify(tags),
      b.featured ? 1 : 0,
      b.isDemo ? 1 : 0,
      b.published ? 1 : 0,
      Number(b.displayOrder ?? 0),
      now,
      id
    );
    res.json({ projects: listProjects(true) });
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM projects WHERE id = ?').run(Number(req.params.id));
    res.json({ projects: listProjects(true) });
  });

  // Admin Blog Posts CRUD
  app.post('/api/admin/blogs', requireAdmin, (req, res) => {
    const b = req.body ?? {};
    if (!b.title || !b.content) {
      res.status(400).json({ error: 'Article title and content are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('blog_posts', String(b.slug || b.title));
    const tags = Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean) : [];
    const content = String(b.content);
    const readingTime = estimateReadingTime(content);
    const status = b.status === 'draft' ? 'draft' : 'published';
    const result = db
      .prepare(
        `INSERT INTO blog_posts (
          title, slug, excerpt, content, cover_image_url, category, tags_json,
          reading_time_minutes, published_at, seo_title, seo_description, status,
          featured, is_demo, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(b.title).trim(),
        slug,
        String(b.excerpt || content.slice(0, 140)).trim(),
        content,
        String(b.coverImageUrl || '/src/assets/images/blog_ui_architecture_1796215170483.jpg').trim(),
        String(b.category || 'Website Development').trim(),
        JSON.stringify(tags),
        readingTime,
        String(b.publishedAt || now.slice(0, 10)),
        String(b.seoTitle || b.title).trim(),
        String(b.seoDescription || b.excerpt || '').trim(),
        status,
        b.featured ? 1 : 0,
        b.isDemo ? 1 : 0,
        now,
        now
      );
    res.status(201).json({ id: Number(result.lastInsertRowid), blogs: listBlogs(true) });
  });

  app.put('/api/admin/blogs/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const b = req.body ?? {};
    if (!b.title || !b.content) {
      res.status(400).json({ error: 'Article title and content are required.' });
      return;
    }
    const now = new Date().toISOString();
    const slug = ensureUniqueSlug('blog_posts', String(b.slug || b.title), id);
    const tags = Array.isArray(b.tags) ? b.tags.map(String).filter(Boolean) : [];
    const content = String(b.content);
    const readingTime = estimateReadingTime(content);
    const status = b.status === 'draft' ? 'draft' : 'published';
    db.prepare(
      `UPDATE blog_posts SET
        title = ?, slug = ?, excerpt = ?, content = ?, cover_image_url = ?, category = ?,
        tags_json = ?, reading_time_minutes = ?, published_at = ?, seo_title = ?,
        seo_description = ?, status = ?, featured = ?, is_demo = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      String(b.title).trim(),
      slug,
      String(b.excerpt || content.slice(0, 140)).trim(),
      content,
      String(b.coverImageUrl || '/src/assets/images/blog_ui_architecture_1796215170483.jpg').trim(),
      String(b.category || 'Website Development').trim(),
      JSON.stringify(tags),
      readingTime,
      String(b.publishedAt || now.slice(0, 10)),
      String(b.seoTitle || b.title).trim(),
      String(b.seoDescription || b.excerpt || '').trim(),
      status,
      b.featured ? 1 : 0,
      b.isDemo ? 1 : 0,
      now,
      id
    );
    res.json({ blogs: listBlogs(true) });
  });

  app.delete('/api/admin/blogs/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM blog_posts WHERE id = ?').run(Number(req.params.id));
    res.json({ blogs: listBlogs(true) });
  });

  // Admin Inquiries
  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status ?? '') as InquiryStatus;
    if (!['New', 'In Progress', 'Completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    const now = new Date().toISOString();
    db.prepare('UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
    res.json({ inquiries: listInquiries() });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM inquiries WHERE id = ?').run(Number(req.params.id));
    res.json({ inquiries: listInquiries() });
  });

  // Admin Media Upload / Update / Delete
  app.post('/api/admin/media/upload', requireAdmin, (req, res) => {
    const { dataUrl, originalName, altText, replaceId } = req.body ?? {};
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
      res.status(400).json({ error: 'Invalid image payload.' });
      return;
    }

    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Unsupported data URL format.' });
      return;
    }

    const mimeType = match[1].toLowerCase();
    const ext = ALLOWED_UPLOAD_MIMES[mimeType];
    if (!ext) {
      res.status(400).json({ error: 'Only PNG, JPG, WEBP, and GIF images are allowed.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be 5MB or smaller.' });
      return;
    }

    const safeBase = slugify(String(originalName || 'upload').replace(/\.[^.]+$/, '')) || 'asset';
    const filename = `${safeBase}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(resolvedTarget, buffer);
    const url = `/uploads/${filename}`;
    const now = new Date().toISOString();

    if (replaceId) {
      const existing = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(Number(replaceId)) as
        | { url: string; is_system_asset: number }
        | undefined;
      if (existing && !existing.is_system_asset && existing.url.startsWith('/uploads/')) {
        const oldFile = path.resolve(UPLOADS_DIR, path.basename(existing.url));
        if (oldFile.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(oldFile)) {
          fs.unlinkSync(oldFile);
        }
      }
      db.prepare(
        'UPDATE media_assets SET filename = ?, url = ?, alt_text = ?, mime_type = ?, size_bytes = ?, is_system_asset = 0 WHERE id = ?'
      ).run(filename, url, String(altText || safeBase), mimeType, buffer.length, Number(replaceId));
    } else {
      db.prepare(
        `INSERT INTO media_assets (filename, url, alt_text, mime_type, size_bytes, is_system_asset, created_at)
         VALUES (?, ?, ?, ?, ?, 0, ?)`
      ).run(filename, url, String(altText || safeBase), mimeType, buffer.length, now);
    }

    res.status(201).json({ url, media: listMediaAssets() });
  });

  app.patch('/api/admin/media/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const altText = String(req.body?.altText ?? '').trim();
    db.prepare('UPDATE media_assets SET alt_text = ? WHERE id = ?').run(altText, id);
    res.json({ media: listMediaAssets() });
  });

  app.delete('/api/admin/media/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id) as
      | { url: string; is_system_asset: number }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Asset not found.' });
      return;
    }
    if (existing.is_system_asset) {
      res.status(400).json({ error: 'Core studio assets cannot be deleted.' });
      return;
    }
    if (existing.url.startsWith('/uploads/')) {
      const target = path.resolve(UPLOADS_DIR, path.basename(existing.url));
      if (target.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
    db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
    res.json({ media: listMediaAssets() });
  });

  app.get('/robots.txt', (req, res) => {
    const base = `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${base}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = `${req.protocol}://${req.get('host')}`;
    const projects = listProjects(false);
    const blogs = listBlogs(false);
    const urls = [
      `${base}/`,
      `${base}/about`,
      `${base}/packages`,
      `${base}/ui-kit`,
      `${base}/gallery`,
      `${base}/blogs`,
      `${base}/contact`,
      ...projects.map((p) => `${base}/projects/${p.slug}`),
      ...blogs.map((b) => `${base}/blogs/${b.slug}`),
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((loc) => `  <url><loc>${loc}</loc></url>`),
      '</urlset>',
    ].join('\n');
    res.type('application/xml').send(xml);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZARVIX STUDIO server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ZARVIX STUDIO server:', err);
  process.exit(1);
});
