import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/toaster';
import { SupabaseProvider } from './supabase-provider';
import { AuthGuard } from '@/components/auth/auth-guard';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Resolyn | Automate Your Professional Journey',
  description: 'Capture work, organize it, and turn it into a CV automatically.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <SupabaseProvider>
          <AuthGuard>
            <SidebarProvider>
              <div className="flex min-h-screen w-full flex-col lg:flex-row">
                <AppSidebar />
                <div className="flex-1 flex flex-col min-w-0">
                  {/* Mobile Header */}
                  <header className="lg:hidden h-14 border-b bg-white flex items-center justify-between px-4 sticky top-0 z-30">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg brand-gradient flex items-center justify-center text-white">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <span className="font-headline font-black tracking-tight brand-text-gradient text-lg">Resolyn</span>
                    </div>
                    <SidebarTrigger />
                  </header>
                  <main className="flex-1 overflow-auto">
                    {children}
                  </main>
                </div>
              </div>
            </SidebarProvider>
          </AuthGuard>
          <Toaster />
        </SupabaseProvider>
      </body>
    </html>
  );
}
