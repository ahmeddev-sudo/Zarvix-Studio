import React, { useCallback, useEffect, useState } from 'react';
import {
  BellRing,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Palette,
  Settings,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import type {
  AdminDashboardStats,
  BlogPost,
  InquiryItem,
  MediaAsset,
  PackageItem,
  ProcessStep,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  UiKitItem,
} from '../types/studio';
import { SafeImage } from '../components/SafeImage';
import { AdminBlogsTab } from '../components/admin/AdminBlogsTab';
import { AdminInquiriesTab } from '../components/admin/AdminInquiriesTab';
import { AdminMediaTab } from '../components/admin/AdminMediaTab';
import { AdminPackagesTab } from '../components/admin/AdminPackagesTab';
import { AdminProjectsTab } from '../components/admin/AdminProjectsTab';
import { AdminServicesTab } from '../components/admin/AdminServicesTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { AdminUiKitsTab } from '../components/admin/AdminUiKitsTab';
import { MediaPickerModal } from '../components/admin/MediaPickerModal';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'packages'
  | 'ui-kits'
  | 'blogs'
  | 'services'
  | 'media'
  | 'inquiries'
  | 'appearance'
  | 'contact';

interface OverviewPayload {
  stats: AdminDashboardStats;
  recentInquiries: InquiryItem[];
  recentProjects: ProjectItem[];
  recentBlogs: BlogPost[];
  settings: SiteSettings;
  services: ServiceItem[];
  packages: PackageItem[];
  uiKits: UiKitItem[];
  projects: ProjectItem[];
  blogs: BlogPost[];
  processSteps: ProcessStep[];
  inquiries: InquiryItem[];
  media: MediaAsset[];
}

export const AdminDashboardPage: React.FC = () => {
  const {
    authToken,
    adminUsername,
    clearAdminSession,
    navigate,
    refreshSiteData,
    latestNotification,
    unreadNotifications,
    clearUnreadNotifications,
    activeViewers,
  } = useStudio();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaCallback, setMediaCallback] = useState<((url: string, alt?: string) => void) | null>(
    null
  );

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        clearAdminSession();
        navigate('/admin/login');
        return;
      }
      const payload = (await res.json()) as OverviewPayload;
      setData(payload);
    } finally {
      setLoading(false);
    }
  }, [authToken, clearAdminSession, navigate]);

  useEffect(() => {
    document.title = 'Admin Dashboard | ZARVIX STUDIO';
    if (!authToken) {
      navigate('/admin/login');
      return;
    }
    void loadDashboard();
  }, [authToken, loadDashboard, navigate]);

  // Append real-time inquiry notifications immediately into dashboard state
  useEffect(() => {
    if (!latestNotification) return;
    setData((prev) => {
      if (!prev) return prev;
      if (prev.inquiries.some((i) => i.id === latestNotification.id)) return prev;
      return {
        ...prev,
        inquiries: [latestNotification, ...prev.inquiries],
      };
    });
    notify(`New Website Inquiry from ${latestNotification.fullName} (${latestNotification.serviceRequired})`);
  }, [latestNotification, notify]);

  const openMediaPicker = (cb: (url: string, alt?: string) => void) => {
    setMediaCallback(() => cb);
    setMediaModalOpen(true);
  };

  if (!authToken) return null;

  if (loading || !data) {
    return (
      <main className="relative z-10 flex min-h-screen items-center justify-center bg-[#020305]">
        <div className="flex items-center gap-3 text-sm text-[#DCE5EF]">
          <Loader2 className="h-5 w-5 animate-spin text-[#008CFF]" />
          <span>Loading ZARVIX Studio Workspace...</span>
        </div>
      </main>
    );
  }

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'projects', label: 'Gallery / Projects', icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'packages', label: 'Packages', icon: <Package className="h-4 w-4" /> },
    { id: 'ui-kits', label: 'UI Kits', icon: <Layers className="h-4 w-4" /> },
    { id: 'blogs', label: 'Blog Posts', icon: <FileText className="h-4 w-4" /> },
    { id: 'services', label: 'Services & Process', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'media', label: 'Media Library', icon: <ImageIcon className="h-4 w-4" /> },
    {
      id: 'inquiries',
      label: 'Inquiries',
      icon: <Inbox className="h-4 w-4" />,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
    { id: 'appearance', label: 'Appearance & Copy', icon: <Palette className="h-4 w-4" /> },
    { id: 'contact', label: 'Contact & Security', icon: <Settings className="h-4 w-4" /> },
  ];

  const computedStats = {
    totalProjects: data.projects.length,
    totalPackages: data.packages.length,
    totalUiKits: data.uiKits.length,
    totalBlogs: data.blogs.length,
    totalServices: data.services.length,
    totalInquiries: data.inquiries.length,
    newInquiries: data.inquiries.filter((i) => i.status === 'New').length,
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col bg-[#020305]/95 lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-white/10 bg-[#05080D] lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 overflow-hidden rounded-lg border border-[#008CFF]/40">
              <SafeImage
                src={data.settings.logoUrl}
                alt="ZARVIX STUDIO"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <span className="block font-display text-sm font-semibold text-white">
                ZARVIX CMS
              </span>
              <span className="block max-w-[140px] truncate text-[11px] text-[#DCE5EF]/60">
                @{adminUsername || 'ahmed'}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col" aria-label="Admin Navigation">
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'inquiries') clearUnreadNotifications();
                }}
                className={`flex min-h-[40px] shrink-0 items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#008CFF] text-white shadow-[0_0_18px_rgba(0,140,255,0.3)]'
                    : 'text-[#DCE5EF]/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {tab.icon}
                  <span>{tab.label}</span>
                </span>
                {tab.badge && (
                  <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-black tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#05080D]/80 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3 text-sm text-[#DCE5EF]/75">
            <span>Admin</span>
            <span className="text-white/30">/</span>
            <span className="font-medium text-white">
              {navTabs.find((t) => t.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#020305] px-3 py-1.5 text-xs text-[#BFEAFF] sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="tabular-nums">{activeViewers} Live</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveTab('inquiries');
                clearUnreadNotifications();
              }}
              aria-label="Inquiry notifications"
              className="relative inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#020305] px-3 py-1.5 text-xs font-medium text-[#DCE5EF] hover:border-[#008CFF]"
            >
              <BellRing className="h-3.5 w-3.5 text-[#009DFF]" />
              <span className="tabular-nums">{computedStats.newInquiries} New</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#020305] px-3.5 py-1.5 text-xs font-medium text-[#DCE5EF] hover:border-[#008CFF] hover:text-white"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#008CFF]" />
            </button>
            <button
              type="button"
              onClick={() => {
                clearAdminSession();
                navigate('/admin/login');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#020305] px-3.5 py-1.5 text-xs font-medium text-[#DCE5EF] hover:border-red-500/60 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {toast && (
          <div
            role="status"
            className="mx-6 mt-4 rounded-xl border border-[#008CFF]/45 bg-[#071426] px-4 py-2.5 text-sm text-[#BFEAFF]"
          >
            {toast}
          </div>
        )}

        <div className="flex-1 p-6 lg:p-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-semibold text-white">Studio Overview</h1>
                <p className="text-sm text-[#DCE5EF]/75">
                  Live database metrics, active visitors, and recent inquiry notifications.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  {
                    label: 'Gallery Projects',
                    value: computedStats.totalProjects,
                    tab: 'projects' as AdminTab,
                  },
                  {
                    label: 'Packages',
                    value: computedStats.totalPackages,
                    tab: 'packages' as AdminTab,
                  },
                  {
                    label: 'UI Kits',
                    value: computedStats.totalUiKits,
                    tab: 'ui-kits' as AdminTab,
                  },
                  {
                    label: 'Inquiries',
                    value: computedStats.totalInquiries,
                    sub: `${computedStats.newInquiries} New`,
                    tab: 'inquiries' as AdminTab,
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="rounded-xl border border-white/10 bg-[#05080D] p-5 text-left transition-colors hover:border-[#008CFF]/60"
                  >
                    <span className="text-xs font-medium text-[#DCE5EF]/70">{stat.label}</span>
                    <div className="mt-2 flex items-baseline gap-3">
                      <span className="font-display text-3xl font-semibold text-white tabular-nums">
                        {stat.value}
                      </span>
                      {stat.sub && (
                        <span className="text-xs text-[#009DFF] tabular-nums">{stat.sub}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className="font-display text-lg font-semibold text-white">
                      Recent Inquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-medium text-[#009DFF] hover:underline"
                    >
                      Manage All
                    </button>
                  </div>
                  {data.inquiries.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#DCE5EF]/60">
                      No client inquiries yet.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-white/10">
                      {data.inquiries.slice(0, 5).map((inq) => (
                        <div key={inq.id} className="flex items-center justify-between py-3">
                          <div>
                            <p className="text-sm font-medium text-white">{inq.fullName}</p>
                            <p className="text-xs text-[#DCE5EF]/65">{inq.serviceRequired}</p>
                          </div>
                          <span className="text-xs text-[#BFEAFF]">{inq.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className="font-display text-lg font-semibold text-white">
                      Published Content
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('blogs')}
                      className="text-xs font-medium text-[#009DFF] hover:underline"
                    >
                      Edit Blogs
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-white/10">
                    {data.blogs.slice(0, 3).map((post) => (
                      <div key={post.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="text-sm font-medium text-white">{post.title}</p>
                          <p className="text-xs text-[#DCE5EF]/65">
                            Article · {post.category} {post.isDemo ? '· Demo' : ''}
                          </p>
                        </div>
                        <span className="text-xs text-[#DCE5EF]/60 tabular-nums">
                          {post.publishedAt}
                        </span>
                      </div>
                    ))}
                    {data.uiKits.slice(0, 2).map((kit) => (
                      <div key={kit.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="text-sm font-medium text-white">{kit.title}</p>
                          <p className="text-xs text-[#DCE5EF]/65">
                            UI Kit · {kit.componentsCount} components
                          </p>
                        </div>
                        <span className="text-xs text-emerald-400">{kit.priceLabel}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <AdminProjectsTab
              projects={data.projects}
              authToken={authToken}
              openMediaPicker={openMediaPicker}
              notify={notify}
              onUpdated={(projects) => {
                setData({ ...data, projects });
                void refreshSiteData();
              }}
            />
          )}

          {activeTab === 'packages' && (
            <AdminPackagesTab
              packages={data.packages}
              authToken={authToken}
              notify={notify}
              onUpdated={(packages) => {
                setData({ ...data, packages });
                void refreshSiteData();
              }}
            />
          )}

          {activeTab === 'ui-kits' && (
            <AdminUiKitsTab
              uiKits={data.uiKits}
              authToken={authToken}
              openMediaPicker={openMediaPicker}
              notify={notify}
              onUpdated={(uiKits) => {
                setData({ ...data, uiKits });
                void refreshSiteData();
              }}
            />
          )}

          {activeTab === 'blogs' && (
            <AdminBlogsTab
              blogs={data.blogs}
              authToken={authToken}
              openMediaPicker={openMediaPicker}
              notify={notify}
              onUpdated={(blogs) => {
                setData({ ...data, blogs });
                void refreshSiteData();
              }}
            />
          )}

          {activeTab === 'services' && (
            <AdminServicesTab
              services={data.services}
              processSteps={data.processSteps}
              authToken={authToken}
              notify={notify}
              onServicesUpdated={(services) => {
                setData({ ...data, services });
                void refreshSiteData();
              }}
              onProcessUpdated={(processSteps) => {
                setData({ ...data, processSteps });
                void refreshSiteData();
              }}
            />
          )}

          {activeTab === 'media' && (
            <AdminMediaTab
              media={data.media}
              authToken={authToken}
              notify={notify}
              onUpdated={(media) => setData({ ...data, media })}
            />
          )}

          {activeTab === 'inquiries' && (
            <AdminInquiriesTab
              inquiries={data.inquiries}
              authToken={authToken}
              notify={notify}
              onUpdated={(inquiries) => setData({ ...data, inquiries })}
            />
          )}

          {(activeTab === 'appearance' || activeTab === 'contact') && (
            <AdminSettingsTab
              mode={activeTab}
              settings={data.settings}
              authToken={authToken}
              openMediaPicker={openMediaPicker}
              notify={notify}
              onUpdated={(settings) => {
                setData({ ...data, settings });
                void refreshSiteData();
              }}
            />
          )}
        </div>
      </div>

      <MediaPickerModal
        open={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        media={data.media}
        authToken={authToken}
        onSelect={(url, alt) => mediaCallback?.(url, alt)}
        onMediaUpdated={(media) => setData({ ...data, media })}
      />
    </div>
  );
};
