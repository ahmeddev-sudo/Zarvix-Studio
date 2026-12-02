import React from 'react';
import { MotionConfig } from 'motion/react';
import { StudioProvider, useSiteSettings, useStudio } from './context/StudioContext';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { IntroLoader } from './components/IntroLoader';
import { LedMatrixBackground } from './components/LedMatrixBackground';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogsPage } from './pages/BlogsPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { PackagesPage } from './pages/PackagesPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { UiKitsPage } from './pages/UiKitsPage';

const AppRouter: React.FC = () => {
  const { currentPath } = useStudio();
  const settings = useSiteSettings();
  const path = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  const isAdminRoute = path === '/admin' || path === '/admin/login';

  let page: React.ReactNode;
  if (path === '/admin/login') {
    page = <AdminLoginPage />;
  } else if (path === '/admin') {
    page = <AdminDashboardPage />;
  } else if (path === '/about') {
    page = <AboutPage />;
  } else if (path === '/packages') {
    page = <PackagesPage />;
  } else if (path === '/ui-kit' || path === '/ui-kits') {
    page = <UiKitsPage />;
  } else if (path === '/gallery' || path === '/projects') {
    page = <ProjectsPage />;
  } else if (path.startsWith('/projects/')) {
    const slug = decodeURIComponent(path.slice('/projects/'.length));
    page = <ProjectDetailPage slug={slug} />;
  } else if (path === '/blogs') {
    page = <BlogsPage />;
  } else if (path.startsWith('/blogs/')) {
    const slug = decodeURIComponent(path.slice('/blogs/'.length));
    page = <BlogDetailPage slug={slug} />;
  } else if (path === '/contact') {
    page = <ContactPage />;
  } else {
    page = <HomePage />;
  }

  return (
    <div className="relative min-h-screen bg-[#020305] text-white">
      <LedMatrixBackground />
      <CustomCursor />
      <IntroLoader logoUrl={settings?.logoUrl} />
      {!isAdminRoute && <Navbar />}
      {page}
      {!isAdminRoute && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StudioProvider>
        <AppRouter />
      </StudioProvider>
    </MotionConfig>
  );
}
