"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

type FormState = {
  username: string;
  nome: string;
  cognome: string;
  email: string;
};

const tabItems = [
  { label: "Ricette salvate", href: "/account/ricette-salvate" },
  { label: "Taccuino", href: "/account/taccuino" },
  { label: "Account", href: "/account" },
  { label: "Cambia password", href: "/account/cambia-password" },
  { label: "Elimina account", href: "/account/elimina" }
];

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export default function AccountPage() {
  const { user, isLoading, updateUser, logout } = useAuth();
  const router = useRouter();

  const [formState, setFormState] = useState<FormState>({
    username: user?.username ?? "",
    nome: user?.nome ?? "",
    cognome: user?.cognome ?? "",
    email: user?.email ?? ""
  });
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isSaving, setIsSaving] = useState(false);

  // PROTEZIONE: Se l'utente non è loggato, reindirizza alla home
  useEffect(() => {
    // Aspetta che il loading sia completato per evitare redirect falsi
    if (!isLoading && !user) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      setFormState({
        username: user.username ?? "",
        nome: user.nome ?? "",
        cognome: user.cognome ?? "",
        email: user.email ?? ""
      });
    }
  }, [user]);

  // Se è in fase di loading, mostra un messaggio
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Caricamento...</div>;
  }

  // Se non c'è nessun utente loggato, non mostra nulla (il redirect avverrà da useEffect)
  if (!user) {
    return null;
  }

  // Aggiorna i campi se cambia l'utente loggato

  const handleChange = (field: keyof FormState) => (event: ChangeEvent<HTMLInputElement>) => {
    setFormState((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    try {
      // Invia i dati al server per aggiornare il profilo
      const response = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          nome: formState.nome,
          cognome: formState.cognome,
          email: formState.email
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setFeedback({
          type: "error",
          message: data.error || "Errore durante l'aggiornamento"
        });
        return;
      }

      updateUser(data.user);
      setFeedback({
        type: "success",
        message: data.message || "Account aggiornato con successo"
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Errore di connessione al server"
      });
    } finally {
      setIsSaving(false);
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
            const isActive = tab.href === "/account";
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
        {/* Form principale per i dati account */}
        <div className="space-y-6 max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900">Account</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-base font-bold text-slate-700">
              Nome utente <span className="text-[#d2332e]">*</span>
            </label>
            <input
              type="text"
              value={formState.username}
              onChange={handleChange("username")}
              className="w-full rounded border border-slate-300 bg-slate-100 text-slate-700 px-4 py-3 text-base outline-none"
              required
              readOnly
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-bold text-slate-700">Nome</label>
            <input
              type="text"
              value={formState.nome}
              onChange={handleChange("nome")}
              className="w-full rounded border border-slate-300 bg-white text-slate-800 px-4 py-3 text-base outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-bold text-slate-700">Cognome</label>
            <input
              type="text"
              value={formState.cognome}
              onChange={handleChange("cognome")}
              className="w-full rounded border border-slate-300 bg-white text-slate-800 px-4 py-3 text-base outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-bold text-slate-700">Email Address</label>
            <input
              type="email"
              value={formState.email}
              onChange={handleChange("email")}
              className="w-full rounded border border-slate-300 bg-white text-slate-800 px-4 py-3 text-base outline-none"
              required
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="bg-[#d2332e] text-white font-bold text-base px-6 py-3 rounded shadow-md hover:bg-[#b92c28] transition disabled:opacity-60"
              disabled={isSaving}
            >
              {isSaving ? "Salvataggio..." : "Aggiorna account"}
            </button>
            {feedback && (
              <span
                className={`ml-3 text-sm font-semibold ${
                  feedback.type === "success" ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {feedback.message}
              </span>
            )}
          </div>
          </form>
        </div>

        <div className="border-t border-slate-200 pt-8 md:pt-10 space-y-5 max-w-2xl">
          <h2 className="text-xl font-bold text-slate-900">Account social</h2>

          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className="bg-[#3b5998] text-white text-base font-bold px-5 py-3 rounded shadow-md hover:bg-[#334b82] transition"
            >
              Unisci il tuo account sul sito con quello di Facebook
            </button>
            <button
              type="button"
              className="bg-slate-100 text-slate-800 text-base font-bold px-5 py-3 rounded border border-slate-300 hover:bg-slate-200 transition"
            >
              Scollega account Google
            </button>
          </div>

          <div className="space-y-3 text-base text-slate-800 leading-relaxed">
            <p>
              <Link href="/account/ricette-salvate" className="text-[#d2332e] font-bold hover:underline">Clicca qui</Link>{" "}
              per vedere le tue ricette salvate e il Taccuino delle Ricette Base.
            </p>
            <p>
              <Link href="#" className="text-[#d2332e] font-bold hover:underline">Iscriviti</Link>{" "}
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
