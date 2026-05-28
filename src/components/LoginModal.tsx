/**
 * Modal Login - Popup per l'accesso utente e admin
 * Appare come overlay sulla landing page
 * Supporta login standard e login admin
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useAdmin } from '@/context/AdminContext';
import { FaFacebookF, FaGoogle } from 'react-icons/fa';

export default function LoginModal() {
  const router = useRouter();
  const { isLoginModalOpen, closeLoginModal, login } = useAuth();
  const { loginAdmin } = useAdmin();

  // Stati per il form
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Se il modal non è aperto, non renderizzare nulla
  if (!isLoginModalOpen) return null;

  // Gestisce il submit del form di login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Imposta loading a true per disabilitare il pulsante e mostrare feedback
    setIsLoading(true);

    try {
      // Prova prima il login admin
      const adminResponse = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameOrEmail, password })
      });

      if (adminResponse.ok) {
        const adminData = await adminResponse.json();
        // Salva l'admin in entrambi i context
        loginAdmin(adminData.admin); // Salva in AdminContext per gestire accesso a pagine admin
        login(adminData.admin); // Salva anche in AuthContext per far vedere il pulsante logout nell'header
        closeLoginModal();
        setUsernameOrEmail('');
        setPassword('');
        // Reindirizza alla dashboard admin
        router.push('/admin/statistiche');
        return;
      }

      // Se non è admin, prova login standard
      const userResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernameOrEmail, password })
      });

      const data = await userResponse.json();

      if (!userResponse.ok) {
        setError(data.error || 'Errore durante il login');
        return;
      }

      // Login riuscito
      login(data.user);
      setUsernameOrEmail('');
      setPassword('');
      closeLoginModal();

    } catch {
      setError('Errore di connessione al server');
    } finally {
      setIsLoading(false);
    }
  };

  // Chiudi modal cliccando sullo sfondo
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeLoginModal();
    }
  };

  return (
    // Overlay scuro semi-trasparente
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleBackdropClick}
    >
      {/* Container del modal */}
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto relative">
        {/* Pulsante chiudi */}
        <button
          onClick={closeLoginModal}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-2xl"
          aria-label="Chiudi"
        >
          ×
        </button>

        {/* Contenuto del modal */}
        <div className="p-6 md:p-8">
          {/* Titolo */}
          <h2 className="text-3xl font-heading font-bold text-slate-900 mb-4">
            Accedi
          </h2>

          {/* Descrizione */}
          <p className="text-slate-600 mb-6">
            Se hai già <em>nome utente</em> e <em>password</em> inserisci le tue credenziali per entrare
            nella tua area riservata, altrimenti{' '}
            <Link href="/register" className="text-[#d2332e] hover:underline" onClick={closeLoginModal}>
              registrati
            </Link>{' '}
            subito. Ci vuole un minuto!
          </p>

          {/* Pulsanti social login */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <button className="flex-1 flex items-center justify-center gap-2 bg-[#1877f2] text-white py-3 px-4 rounded-lg font-semibold hover:bg-[#166fe5] transition">
              <FaFacebookF />
              <span>Accedi con Facebook</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 border border-slate-300 text-slate-700 py-3 px-4 rounded-lg font-semibold hover:bg-slate-50 transition">
              <FaGoogle className="text-red-500" />
              <span>Accedi con Google</span>
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-slate-400 text-sm">Oppure inserisci la tua email e password</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          {/* Form di login */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Errore */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Campo username/email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nome utente o email <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                required
              />
            </div>

            {/* Campo password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                required
              />
            </div>

            {/* Checkbox ricordami */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 text-[#d2332e] border-slate-300 rounded focus:ring-[#d2332e]"
              />
              <label htmlFor="remember" className="text-sm text-slate-600">
                Ricordami
              </label>
            </div>

            {/* Pulsanti azione */}
            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b91f1a] transition disabled:opacity-50"
              >
                {isLoading ? 'Accesso...' : 'Accedi'}
              </button>
              <Link
                href="/register"
                onClick={closeLoginModal}
                className="text-slate-700 font-semibold hover:text-[#d2332e] transition"
              >
                Registrati
              </Link>
            </div>

            {/* Password dimenticata */}
            <div className="pt-2">
              <Link href="#" className="text-[#d2332e] text-sm hover:underline">
                Password dimenticata?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
