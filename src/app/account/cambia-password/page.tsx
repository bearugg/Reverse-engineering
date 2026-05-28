"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

type PasswordFormState = {
  passwordAttuale: string;
  nuovaPassword: string;
  confermaPassword: string;
};

const tabItems = [
  { label: "Ricette salvate", href: "/account/ricette-salvate" },
  { label: "Taccuino", href: "/account/taccuino" },
  { label: "Account", href: "/account" },
  { label: "Cambia password", href: "/account/cambia-password" },
  { label: "Elimina account", href: "/account/elimina" }
];

export default function ChangePasswordPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [formState, setFormState] = useState<PasswordFormState>({
    passwordAttuale: "",
    nuovaPassword: "",
    confermaPassword: ""
  });
  const [feedback, setFeedback] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleChange = (field: keyof PasswordFormState) => (event: ChangeEvent<HTMLInputElement>) => {
    setFormState((prev) => ({ ...prev, [field]: event.target.value }));
    setError(""); // Pulisci errori quando l'utente inizia a digitare
  };
  //funzione chiama api per cambiare password
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user) {
      setError("Devi essere loggato per cambiare la password.");
      return;
    }

    // Validazione: le due nuove password devono corrispondere
    if (formState.nuovaPassword !== formState.confermaPassword) {
      setError("Le due password non corrispondono!");
      return;
    }

    // Validazione: password non vuota
    if (formState.nuovaPassword.length < 6) {
      setError("La nuova password deve essere almeno 6 caratteri!");
      return;
    }

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          currentPassword: formState.passwordAttuale,
          newPassword: formState.nuovaPassword
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Errore durante il cambio password");
        return;
      }

      setFeedback(result.message || "Password aggiornata con successo");
      setFormState({
        passwordAttuale: "",
        nuovaPassword: "",
        confermaPassword: ""
      });
      setTimeout(() => setFeedback(""), 2500);
    } catch (err) {
      setError("Errore di rete. Riprova.");
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };
 // Layout della pagina cambia password
  return (
    <div className="min-h-screen bg-white -mx-3 md:-mx-6 lg:-mx-8 px-3 md:px-6 lg:px-8">
      <div className="px-4 md:px-8 py-6 md:py-8 border-b border-slate-200">
        <h1 className="text-4xl md:text-5xl font-bold text-[#d2332e]">Account</h1>

        {/* Tabs per le 5 sotto-pagine */}
        <div className="mt-6 flex flex-wrap gap-6 text-base md:text-lg font-semibold text-slate-900">
          {tabItems.map((tab) => {
            const isActive = tab.href === "/account/cambia-password";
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
        {/* Form per cambio password */}
        <div className="space-y-6 max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900">Cambia password</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Campo Password Attuale */}
            <div className="space-y-2">
              <label className="text-base font-bold text-slate-700">
                Password attuale <span className="text-[#d2332e]">*</span>
              </label>
              <input
                type="password"
                value={formState.passwordAttuale}
                onChange={handleChange("passwordAttuale")}
                className="w-full rounded border border-slate-300 bg-white text-slate-800 px-4 py-3 text-base outline-none focus:border-[#d2332e] transition"
                required
              />
            </div>

            {/* Campo Nuova Password */}
            <div className="space-y-2">
              <label className="text-base font-bold text-slate-700">
                Nuovo Password <span className="text-[#d2332e]">*</span>
              </label>
              <input
                type="password"
                value={formState.nuovaPassword}
                onChange={handleChange("nuovaPassword")}
                className="w-full rounded border border-slate-300 bg-white text-slate-800 px-4 py-3 text-base outline-none focus:border-[#d2332e] transition"
                required
              />
            </div>

            {/* Campo Conferma Password */}
            <div className="space-y-2">
              <label className="text-base font-bold text-slate-700">
                Conferma la Password <span className="text-[#d2332e]">*</span>
              </label>
              <input
                type="password"
                value={formState.confermaPassword}
                onChange={handleChange("confermaPassword")}
                placeholder="Conferma la Password"
                className="w-full rounded border border-slate-300 bg-white text-slate-800 px-4 py-3 text-base outline-none focus:border-[#d2332e] transition"
                required
              />
            </div>

            {/* Messaggi di errore e successo */}
            <div className="space-y-2">
              {error && <span className="text-sm text-red-600 font-semibold">{error}</span>}
              {feedback && <span className="text-sm text-emerald-600 font-semibold">{feedback}</span>}
            </div>

            {/* Pulsante Aggiorna */}
            <div className="pt-4">
              <button
                type="submit"
                className="bg-[#d2332e] text-white font-bold text-base px-6 py-3 rounded shadow-md hover:bg-[#b92c28] transition"
              >
                Aggiorna password
              </button>
            </div>
          </form>
        </div>

        {/* Sezione link rapidi */}
        <div className="border-t border-slate-200 pt-8 md:pt-10 space-y-5 max-w-2xl">
          <div className="space-y-3 text-base text-slate-800 leading-relaxed">
            <p>
              <Link href="/account/ricette-salvate" className="text-[#d2332e] font-bold hover:underline">Clicca qui</Link>{" "}
              per vedere le tue ricette salvate 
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
