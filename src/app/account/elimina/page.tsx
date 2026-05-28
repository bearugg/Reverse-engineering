"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const tabItems = [
  { label: "Ricette salvate", href: "/account/ricette-salvate" },
  { label: "Taccuino", href: "/account/taccuino" },
  { label: "Account", href: "/account" },
  { label: "Cambia password", href: "/account/cambia-password" },
  { label: "Elimina account", href: "/account/elimina" }
];

export default function DeleteAccountPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [password, setPassword] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isConfirming, setIsConfirming] = useState<boolean>(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setError(""); // Pulisci errori quando l'utente inizia a digitare
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setFeedback("");

    if (!user) {
      setError("Devi essere loggato per eliminare l'account.");
      return;
    }

    // Validazione: password non vuota
    if (!password.trim()) {
      setError("Inserisci la password per confermare!");
      return;
    }

    try {
      setIsConfirming(true);
      const response = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, password })
      });

      const result = await response.json();

      if (!response.ok) {
        setIsConfirming(false);
        setError(result.error || "Errore durante l'eliminazione dell'account");
        return;
      }

      setFeedback(result.message || "Account eliminato con successo");

      // Dopo 2 secondi, esegui il logout e reindirizza
      setTimeout(() => {
        logout();
        window.location.href = "/";
      }, 2000);
    } catch (err) {
      setIsConfirming(false);
      setError("Errore di rete. Riprova.");
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-white -mx-3 md:-mx-6 lg:-mx-8 px-3 md:px-6 lg:px-8">
      <div className="px-4 md:px-8 py-6 md:py-8 border-b border-slate-200">
        <h1 className="text-4xl md:text-5xl font-bold text-[#d2332e]">Account</h1>

        {/* Tabs per le 5 sotto-pagine */}
        <div className="mt-6 flex flex-wrap gap-6 text-base md:text-lg font-semibold text-slate-900">
          {tabItems.map((tab) => {
            const isActive = tab.href === "/account/elimina";
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`pb-2 transition ${
                  isActive
                    ? "text-[#d2332e] border-b-3 border-[#d2332e]"
                    : "text-slate-900 hover:text-[#d2332e]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="px-4 md:px-8 py-8 md:py-10 space-y-8">
        {/* Sezione eliminazione account */}
        <div className="space-y-6 max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900">Elimina account</h2>

          {/* Testo descrittivo */}
          <div className="space-y-4 text-base text-slate-800 leading-relaxed">
            <p>
              Confermi di voler cancellare il tuo account? Confermando verranno cancellati tutti i tuoi dati del sito. Se hai fatto facebookcon un social network è sufficiente scollegare il tuo profilo dal tab "Account".
            </p>
            <p>
              Inserisci la password qui sotto per procedere con l'operazione.
            </p>
          </div>

          {/* Form per eliminazione account */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Campo Password */}
            <div className="space-y-2">
              <label className="text-base font-bold text-slate-700">
                Password <span className="text-[#d2332e]">*</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={handleChange}
                className="w-full rounded border border-slate-300 bg-white text-slate-800 px-4 py-3 text-base outline-none focus:border-[#d2332e] transition"
                required
                disabled={isConfirming}
              />
            </div>

            {/* Messaggi di errore e successo */}
            <div className="space-y-2">
              {error && <span className="text-sm text-red-600 font-semibold">{error}</span>}
              {feedback && <span className="text-sm text-emerald-600 font-semibold">{feedback}</span>}
            </div>

            {/* Pulsante Elimina Account */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isConfirming}
                className="bg-[#d2332e] text-white font-bold text-base px-6 py-3 rounded shadow-md hover:bg-[#b92c28] disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Elimina account
              </button>
            </div>
          </form>
        </div>

        {/* Sezione link rapidi */}
        <div className="border-t border-slate-200 pt-8 md:pt-10 space-y-5 max-w-2xl">
          <div className="space-y-3 text-base text-slate-800 leading-relaxed">
            <p>
              <Link href="/account/ricette-salvate" className="text-[#d2332e] font-bold hover:underline">Clicca qui</Link>{" "}
              per vedere le tue ricette salvate e il Taccuino delle Ricette Base.
            </p>
            <p>
              <Link href="#" className="text-[#d2332e] font-bold hover:underline">Iscritti</Link>{" "}
              alla nostra newsletter!
            </p>
            <p>
              <button
                type="button"
                onClick={handleLogout}
                className="text-[#d2332e] font-bold hover:underline"
              >
                Esci dal sito.
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
