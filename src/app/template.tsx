'use client';

import { usePathname } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { ToastProvider } from '@/components/ui/Toast';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Auth routes don't use AppLayout - they have their own layout
  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/register');
  
  if (isAuthRoute) {
    // Auth pages are handled by (auth)/layout.tsx
    return <>{children}</>;
  }
  
  // All other routes get the main app layout
  return (
    <ToastProvider>
      <AppLayout>{children}</AppLayout>
    </ToastProvider>
  );
}
