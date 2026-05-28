/**
 * Pagina di Registrazione
 * Form completo per creare un nuovo account
 * Stile identico alla pasted image 2
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { FaFacebookF, FaGoogle } from 'react-icons/fa';

export default function RegisterPage() {

  // dichiarazione router per navigazione
  const router = useRouter();

  // Destrutturazione delle funzioni di login e apertura modal dal context auth
  const { login, openLoginModal } = useAuth();

  // Stati per il form
  const [formData, setFormData] = useState({
    username: '',
    nome: '',
    cognome: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  // Stati per i consensi obbligatori (consent1 e consent2) e opzionali (consent3, consent4)
  const [consent1, setConsent1] = useState<'yes' | 'no' | null>(null);
  const [consent2, setConsent2] = useState<'yes' | 'no' | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Aggiorna i campi del form
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Aggiorna il campo specifico del form
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Gestisce il submit del form
  const handleSubmit = async (e: React.FormEvent) => {
    // Previene il comportamento di default del form (ricarica pagina)
    e.preventDefault();
    setError('');

    // Validazione password
    if (formData.password !== formData.confirmPassword) {
      setError('Le password non corrispondono');
      return;
    }

    // Validazione consensi
    if (consent1 === null) {
      setError('Devi accettare o rifiutare il trattamento dei dati personali');
      return;
    }
     
    setIsLoading(true);

    // Invia i dati al server per la registrazione
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          nome: formData.nome,
          cognome: formData.cognome,
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Errore durante la registrazione');
        return;
      }

      // Registrazione riuscita - login automatico
      login({
        id: data.userId,
        username: formData.username,
        nome: formData.nome,
        cognome: formData.cognome,
        email: formData.email,
        role: 'user'
      });

      // Redirect alla home
      router.push('/');

    } catch {
      setError('Errore di connessione al server');
    } finally {
      setIsLoading(false);
    }
  };

  // Gestisce il click su "Accedi" per aprire il modal di login
  const handleLoginClick = (e: React.MouseEvent) => {
    // Previene il comportamento di default del link e apre il modal di login
    e.preventDefault();
    openLoginModal();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#f9f6f2] py-8 md:py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Titolo principale */}
        <h1 className="text-3xl md:text-4xl font-heading font-bold text-[#d2332e] mb-4">
          Crea un account
        </h1>

        {/* Descrizione */}
        <p className="text-slate-600 mb-2">
          Puoi <strong>salvare</strong> le ricette che ti piacciono e ritrovarle tutte insieme, commentare, caricare
          una foto con l&apos;account con cui ti registri.
        </p>
        <p className="text-slate-700 font-semibold mb-6">
          Hai già un account?{' '}
          <Link href="/" onClick={handleLoginClick} className="text-[#d2332e] hover:underline">
            Accedi
          </Link>
        </p>

        {/* Container form */}
        <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
          {/* Pulsanti social */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <button className="flex items-center justify-center gap-2 bg-[#1877f2] text-white py-2.5 px-4 rounded font-semibold hover:bg-[#166fe5] transition text-sm">
              <FaFacebookF />
              <span>Accedi con Facebook</span>
            </button>
            <button className="flex items-center justify-center gap-2 border border-slate-300 text-slate-700 py-2.5 px-4 rounded font-semibold hover:bg-slate-50 transition text-sm">
              <FaGoogle className="text-red-500" />
              <span>Accedi con Google</span>
            </button>
          </div>

          {/* Divider OR */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-slate-400 text-sm font-semibold">OR</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          {/* Form di registrazione */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Errore */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded text-sm">
                {error}
              </div>
            )}

            {/* Nome utente */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Nome utente <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-slate-300 rounded outline-none focus:border-[#d2332e] transition text-sm"
                required
              />
            </div>

            {/* Nome */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Nome
              </label>
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-slate-300 rounded outline-none focus:border-[#d2332e] transition text-sm"
              />
            </div>

            {/* Cognome */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Cognome
              </label>
              <input
                type="text"
                name="cognome"
                value={formData.cognome}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-slate-300 rounded outline-none focus:border-[#d2332e] transition text-sm"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                E-mail <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-slate-300 rounded outline-none focus:border-[#d2332e] transition text-sm"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-slate-300 rounded outline-none focus:border-[#d2332e] transition text-sm"
                required
                minLength={6}
              />
            </div>

            {/* Conferma Password */}
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Conferma Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Conferma Password"
                className="w-full px-3 py-2.5 border border-slate-300 rounded outline-none focus:border-[#d2332e] transition text-sm"
                required
              />
            </div>

            {/* Consenso 1 - Privacy */}
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500 mb-2">
                Acconsento al trattamento dei miei dati personali da parte di
                Fatto in Casa da Benedetta Srl per effettuare analisi statistiche e
                sondaggi d&apos;opinione, come indicato nell&apos;informativa sulla{' '}
                <Link href="#" className="text-[#d2332e] hover:underline">privacy</Link>
                {' '}e a ricevere la newsletter mediante posta elettronica. <span className="text-red-500">*</span>
              </p>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="consent1"
                    checked={consent1 === 'yes'}
                    onChange={() => setConsent1('yes')}
                    className="w-4 h-4 text-[#d2332e]"
                  />
                  <span className="text-sm">Si</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="consent1"
                    checked={consent1 === 'no'}
                    onChange={() => setConsent1('no')}
                    className="w-4 h-4 text-[#d2332e]"
                  />
                  <span className="text-sm">No</span>
                </label>
              </div>
            </div>

            {/* Consenso 2 - Profilazione */}
            <div className="pt-4">
              <p className="text-xs text-slate-500 mb-2">
                Acconsento al trattamento dei miei dati personali da parte di
                Fatto in Casa da Benedetta Srl per la profilazione anonima
                finalizzata a proporre contenuti commerciali utili per l&apos;utente,
                come indicato nell&apos;informativa{' '}
                <Link href="#" className="text-[#d2332e] hover:underline">privacy</Link>. <span className="text-red-500">*</span>
              </p>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="consent2"
                    checked={consent2 === 'yes'}
                    onChange={() => setConsent2('yes')}
                    className="w-4 h-4 text-[#d2332e]"
                  />
                  <span className="text-sm">Si</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="consent2"
                    checked={consent2 === 'no'}
                    onChange={() => setConsent2('no')}
                    className="w-4 h-4 text-[#d2332e]"
                  />
                  <span className="text-sm">No</span>
                </label>
              </div>
            </div>

            {/* Pulsante submit */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-[#d2332e] text-white px-8 py-3 rounded font-semibold hover:bg-[#b91f1a] transition disabled:opacity-50"
              >
                {isLoading ? 'Registrazione...' : 'Registrati'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
