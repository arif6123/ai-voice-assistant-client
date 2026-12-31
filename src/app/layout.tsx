import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ToastProvider } from '@/components/ui/ToastProvider';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Velotexa Voice: AI Voice and Chat Receptionist',
  description:
    'Answer calls, continue in chat, and book white-label discovery meetings with your company AI receptionist.',
};

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var path = window.location.pathname || '';
    var isDashboard = path === '/dashboard' || path.indexOf('/dashboard/') === 0 || path === '/admin' || path.indexOf('/admin/') === 0;
    var isWidget = path === '/widget' || path.indexOf('/widget/') === 0;
    var isHosted = path === '/a' || path.indexOf('/a/') === 0;
    var theme;
    if (isWidget || isHosted) {
      theme = 'light';
    } else {
      var key = isDashboard ? 'velotexa-dashboard-theme' : 'velotexa-theme';
      var fallback = isDashboard ? 'light' : 'dark';
      var saved = localStorage.getItem(key);
      theme = saved === 'light' || saved === 'dark' ? saved : fallback;
    }
    var root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full dark antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,401,500,600&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-[var(--surface-bg)] text-[var(--text-primary)] font-sans selection:bg-brand/25">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
