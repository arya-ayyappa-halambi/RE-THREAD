import React from 'react';
import { Outlet } from 'react-router-dom';
import { AnnouncementBar, Header, Footer, BottomTabBar, ScrollToTop } from '@/shared/layout';
import { ToastContainer } from '@/shared/ui';
import { DemoPanel } from '@/demo/DemoPanel';
import { CartDrawer } from '@/features/cart/components/CartDrawer';
import { SetPasswordPromptBanner } from '@/features/auth/components/SetPasswordPromptBanner';

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink font-sans antialiased">
      <ScrollToTop />
      <AnnouncementBar />
      <SetPasswordPromptBanner />
      <Header />
      <main id="content" className="flex-1 w-full scroll-mt-28">
        <Outlet />
      </main>
      <Footer />
      <BottomTabBar />
      <ToastContainer />
      <DemoPanel />
      <CartDrawer />
    </div>
  );
};
