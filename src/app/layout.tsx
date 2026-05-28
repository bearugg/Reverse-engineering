// Layout principale dell'applicazione, definisce la struttura globale e i provider di contesto

import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import LoginModal from '../components/LoginModal';
import { AuthProvider } from '../context/AuthContext';
import { AdminProvider } from '../context/AdminContext';

// Metadata per SEO
export const metadata: Metadata = {
  title: 'Fatto in Casa - Clone demo',
  description: 'Landing page in stile Fatto in Casa da Benedetta con Next.js e Tailwind.'
};

// Viewport separato (richiesto da Next.js 14+)
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="min-h-screen bg-white">
        {/* Provider per gestire autenticazione globale */}
        <AuthProvider>
          <AdminProvider>
            {/* Header persistente */}
            <Header />

            {/* Modal login (appare come popup) */}
            <LoginModal />

            {/* Contenuto principale: padding responsive */}
            <main className="max-w-7xl mx-auto px-3 md:px-6 lg:px-8 py-6 md:py-10 lg:py-12 space-y-8 md:space-y-12">
              {children}
            </main>

            {/* Footer persistente */}
            <Footer />
          </AdminProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
