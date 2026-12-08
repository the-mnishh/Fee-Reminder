import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fee Reminder Register',
  description: 'Simple tuition fee tracker and WhatsApp reminder register for tutors in India.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <main className="register-shell">{children}</main>
      </body>
    </html>
  );
}
