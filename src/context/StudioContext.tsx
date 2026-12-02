import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  BlogPost,
  InquiryItem,
  PackageItem,
  ProcessStep,
  ProjectItem,
  PublicSitePayload,
  ServiceItem,
  SiteSettings,
  UiKitItem,
} from '../types/studio';

interface StudioContextValue {
  currentPath: string;
  currentSearch: string;
  navigate: (to: string) => void;
  siteData: PublicSitePayload | null;
  loading: boolean;
  error: string | null;
  refreshSiteData: () => Promise<void>;
  activeViewers: number;
  authToken: string | null;
  adminUsername: string | null;
  setAdminSession: (token: string, username: string) => void;
  clearAdminSession: () => void;
  latestNotification: InquiryItem | null;
  unreadNotifications: number;
  clearUnreadNotifications: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [currentSearch, setCurrentSearch] = useState<string>(() => window.location.search || '');
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeViewers, setActiveViewers] = useState<number>(1);
  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('zarvix_admin_token');
    } catch {
      return null;
    }
  });
  const [adminUsername, setAdminUsername] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('zarvix_admin_user');
    } catch {
      return null;
    }
  });
  const [latestNotification, setLatestNotification] = useState<InquiryItem | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);

  const sessionIdRef = useRef<string>('');
  if (!sessionIdRef.current) {
    try {
      const existing = sessionStorage.getItem('zarvix_viewer_sid');
      if (existing) {
        sessionIdRef.current = existing;
      } else {
        const created =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `v-${Math.random().toString(36).slice(2)}-${Date.now()}`;
        sessionStorage.setItem('zarvix_viewer_sid', created);
        sessionIdRef.current = created;
      }
    } catch {
      sessionIdRef.current = `v-${Date.now()}`;
    }
  }

  const refreshSiteData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/site');
      if (!res.ok) {
        throw new Error('Failed to load studio content.');
      }
      const data = (await res.json()) as PublicSitePayload;
      setSiteData(data);
      if (typeof data.activeViewers === 'number') {
        setActiveViewers(data.activeViewers);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach studio server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  // Live viewer heartbeat
  useEffect(() => {
    let active = true;
    const ping = async () => {
      try {
        const res = await fetch('/api/presence/ping', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: sessionIdRef.current }),
        });
        if (res.ok && active) {
          const data = (await res.json()) as { activeViewers?: number };
          if (typeof data.activeViewers === 'number') {
            setActiveViewers(data.activeViewers);
          }
        }
      } catch {
        // Silent heartbeat retry on next interval
      }
    };
    void ping();
    const timer = window.setInterval(ping, 15_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  // Real-time SSE admin inquiry notifications when logged in
  useEffect(() => {
    if (!authToken) return;
    const source = new EventSource(
      `/api/admin/notifications/stream?token=${encodeURIComponent(authToken)}`
    );
    const onNewInquiry = (ev: MessageEvent) => {
      try {
        const inquiry = JSON.parse(ev.data) as InquiryItem;
        setLatestNotification(inquiry);
        setUnreadNotifications((prev) => prev + 1);
      } catch {
        // Ignore malformed SSE payload
      }
    };
    source.addEventListener('new_inquiry', onNewInquiry as EventListener);
    return () => {
      source.removeEventListener('new_inquiry', onNewInquiry as EventListener);
      source.close();
    };
  }, [authToken]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setCurrentSearch(window.location.search || '');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (
      to.startsWith('http://') ||
      to.startsWith('https://') ||
      to.startsWith('mailto:') ||
      to.startsWith('tel:')
    ) {
      window.open(to, '_blank', 'noopener,noreferrer');
      return;
    }

    if (to.startsWith('#')) {
      const targetId = to.slice(1);
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        setCurrentSearch('');
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (to.includes('#')) {
      const [pathWithQuery, hashPart] = to.split('#');
      const [pathPart, queryPart] = pathWithQuery.split('?');
      const normalizedPath = pathPart || '/';
      const normalizedSearch = queryPart ? `?${queryPart}` : '';
      const fullUrl = `${normalizedPath}${normalizedSearch}`;
      if (window.location.pathname !== normalizedPath || window.location.search !== normalizedSearch) {
        window.history.pushState({}, '', fullUrl);
        setCurrentPath(normalizedPath);
        setCurrentSearch(normalizedSearch);
        setTimeout(() => {
          document.getElementById(hashPart)?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        document.getElementById(hashPart)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const [pathPart, queryPart] = to.split('?');
    const normalizedPath = pathPart || '/';
    const normalizedSearch = queryPart ? `?${queryPart}` : '';
    const fullUrl = `${normalizedPath}${normalizedSearch}`;

    if (window.location.pathname !== normalizedPath || window.location.search !== normalizedSearch) {
      window.history.pushState({}, '', fullUrl);
      setCurrentPath(normalizedPath);
      setCurrentSearch(normalizedSearch);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (siteData?.settings?.seoTitle && currentPath === '/') {
      document.title = siteData.settings.seoTitle;
    }
  }, [siteData?.settings?.seoTitle, currentPath]);

  const setAdminSession = useCallback((token: string, username: string) => {
    setAuthToken(token);
    setAdminUsername(username);
    try {
      sessionStorage.setItem('zarvix_admin_token', token);
      sessionStorage.setItem('zarvix_admin_user', username);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, []);

  const clearAdminSession = useCallback(() => {
    setAuthToken(null);
    setAdminUsername(null);
    setLatestNotification(null);
    setUnreadNotifications(0);
    try {
      sessionStorage.removeItem('zarvix_admin_token');
      sessionStorage.removeItem('zarvix_admin_user');
    } catch {
      // Ignore
    }
  }, []);

  const clearUnreadNotifications = useCallback(() => {
    setUnreadNotifications(0);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        currentPath,
        currentSearch,
        navigate,
        siteData,
        loading,
        error,
        refreshSiteData,
        activeViewers,
        authToken,
        adminUsername,
        setAdminSession,
        clearAdminSession,
        latestNotification,
        unreadNotifications,
        clearUnreadNotifications,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used inside StudioProvider');
  }
  return ctx;
}

export function useSiteSettings(): SiteSettings | undefined {
  return useStudio().siteData?.settings;
}

export function usePublicServices(): ServiceItem[] {
  return useStudio().siteData?.services ?? [];
}

export function usePublicPackages(): PackageItem[] {
  return useStudio().siteData?.packages ?? [];
}

export function usePublicUiKits(): UiKitItem[] {
  return useStudio().siteData?.uiKits ?? [];
}

export function usePublicProjects(): ProjectItem[] {
  return useStudio().siteData?.projects ?? [];
}

export function usePublicBlogs(): BlogPost[] {
  return useStudio().siteData?.blogs ?? [];
}

export function useProcessSteps(): ProcessStep[] {
  return useStudio().siteData?.processSteps ?? [];
}
