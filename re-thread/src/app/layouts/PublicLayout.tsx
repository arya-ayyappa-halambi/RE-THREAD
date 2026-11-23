import React from 'react';
import { Outlet } from 'react-router-dom';
import { AnnouncementBar, Header, Footer, BottomTabBar } from '@/shared/layout';
import { ToastContainer } from '@/shared/ui';
import { DemoPanel } from '@/demo/DemoPanel';
import { CartDrawer } from '@/features/cart/components/CartDrawer';

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink font-sans antialiased">
      <AnnouncementBar />
      <Header />
      <main className="flex-1 w-full">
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
