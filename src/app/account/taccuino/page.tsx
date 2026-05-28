"use client";

import Link from "next/link";
import Image from "next/image";
import { FiDownload } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const tabItems = [
  { label: "Ricette salvate", href: "/account/ricette-salvate" },
  { label: "Taccuino", href: "/account/taccuino" },
  { label: "Account", href: "/account" },
  { label: "Cambia password", href: "/account/cambia-password" },
  { label: "Elimina account", href: "/account/elimina" }
];

export default function NotebookPage() {
  const { logout } = useAuth();
  const router = useRouter();

  // Funzione per gestire il download del PDF del taccuino
  const handleDownload = () => {
    // Crea un link temporaneo per scaricare il PDF
    const link = document.createElement("a");
    link.href = "/bannerPromozionali/Benedetta_Taccuino_Media.pdf";
    link.download = "Benedetta_Taccuino.pdf";
    // Simula un click sul link per avviare il download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            const isActive = tab.href === "/account/taccuino";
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

      <div className="px-4 md:px-8 py-8 md:py-10">
        {/* Taccuino delle ricette base */}
        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-slate-900">Taccuino delle ricette base online</h2>
          {/* Layout: Immagine a sinistra, Testo a destra */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-4xl">
          {/* Colonna Sinistra: Immagine del taccuino */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-full max-w-xs bg-slate-100 rounded-lg overflow-hidden shadow-lg">
              <Image
                src="/bannerPromozionali/cover-taccuino-ricette-base.png"
                alt="Il Taccuino delle Ricette Base"
                width={320}
                height={400}
                className="w-full h-auto object-cover"
              />
            </div>
            <button
              onClick={handleDownload}
              className="mt-4 bg-slate-800 text-white font-bold text-sm px-5 py-2 rounded shadow-md hover:bg-slate-700 transition"
            >
              Sfoglia
            </button>
          </div>

          {/* Colonna Destra: Descrizione e CTA */}
          <div className="flex flex-col justify-center space-y-4">
            <div className="space-y-3 text-sm md:text-base text-slate-800 leading-relaxed">
              <p>
                In questa pagina potete sfogliare e scaricare la mia raccolta di ricette base per realizzare qualsiasi preparazione. È un taccuino utile da consultare all'istante per avere i dosi esatte per le preparazioni base. Un piccollo regalo da tenere sempre a portata di mano!
              </p>
            </div>

            {/* Pulsante di Download */}
            <div className="pt-2">
              <button
                onClick={handleDownload}
                className="bg-[#d2332e] text-white font-bold text-sm md:text-base px-5 py-2 md:py-3 rounded shadow-md hover:bg-[#b92c28] transition flex items-center gap-2"
              >
                <FiDownload className="h-5 w-5" aria-hidden="true" />
                <span>Scarica il taccuino</span>
              </button>
            </div>
          </div>
          </div>
        </div>

        {/* Sezione link rapidi */}
        <div className="border-t border-slate-200 pt-8 md:pt-10 mt-8 space-y-5 max-w-2xl">
          <div className="space-y-2 text-sm md:text-base text-slate-800 leading-relaxed">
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
