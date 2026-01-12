import ThemeRegistry from '@/components/ThemeRegistry';
import FloatingSidebar from '@/components/FloatingSidebar';
import './globals.css';

export const metadata = {
  title: 'Flow - AI-Powered Workflow Automation',
  description: 'Build powerful automation workflows with AI, email, notifications, and more.',
  keywords: 'workflow, automation, AI, Groq, email, notifications',
  icons: {
    icon: '/icon.svg',
    apple: '/apple-icon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: '"Nunito", sans-serif' }}>
        <ThemeRegistry>
          <FloatingSidebar />
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}
