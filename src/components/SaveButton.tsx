"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

type SaveButtonProps = {
  recipeId: number;
};

export default function SaveButton({ recipeId }: SaveButtonProps) {
  // Hook per ottenere l'utente loggato
  const { user, openLoginModal } = useAuth();
  
  // Stato per sapere se la ricetta è salvata
  const [isSaved, setIsSaved] = useState(false);
  
  // Stato per disabilitare il pulsante durante il caricamento
  const [isLoading, setIsLoading] = useState(false);

  // Se l'utente  è loggato, verifica se la ricetta è già salvata, 
  // altrimenti resetta lo stato
  useEffect(() => {
    if (user?.id) {
      checkIfSaved();
    } else {
      // Se non c'è utente, resetta lo stato
      setIsSaved(false);
    }
  }, [user?.id, recipeId]);

  // Funzione per verificare se la ricetta è già salvata dall'utente
  const checkIfSaved = async () => {
    if (!user?.id) return;
    
    try {
      const res = await fetch(`/api/ricette-salvate?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        // Controlla se all'interno dell'oggetto data c'è una 
        // ricetta con id uguale a recipeId
        const saved = data.some((r: any) => r.id === recipeId);
        setIsSaved(saved);
      }
    } catch (err) {
      console.error("Errore nel controllo ricette salvate:", err);
    }
  };

  // Gestisce il salvataggio/rimozione della ricetta
  const handleSaveToggle = async (e: React.MouseEvent) => {
    // Previene il comportamento di default del bottone
    e.preventDefault();
    
    // Se l'utente non è loggato, apri il modal di login
    if (!user?.id) {
      openLoginModal();
      return;
    }

    setIsLoading(true);
    
    try {
      if (isSaved) {
        // RIMUOVI la ricetta dalle salvate
        const res = await fetch(
          `/api/ricette-salvate?userId=${user.id}&recipeId=${recipeId}`,
          { method: "DELETE" }
        );
        
        if (res.ok) {
          setIsSaved(false);
        }
      } else {
        // SALVA la ricetta
        const res = await fetch("/api/ricette-salvate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            userId: user.id, 
            recipeId,
            // Aggiungiamo la data di salvataggio per le analisi
            data: new Date().toISOString().split('T')[0] // Data corrente in formato YYYY-MM-DD
          }),
        });
        
        // Considera la ricetta come salvata anche se è già presente
        if (res.ok || res.status === 409) {
          setIsSaved(true);
        }
      }
    } catch (err) {
      console.error("Errore nel salvataggio:", err);
      alert("Si è verificato un errore. Riprova.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Bottone con forma a cuore e testo verticale "SALVA"
    <button
      onClick={handleSaveToggle}
      disabled={isLoading}
      className={`
        relative flex flex-col items-center justify-center gap-1
        px-3 py-2
        shadow-md
        transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        ${isSaved 
          ? "bg-[#d2332e] text-white hover:bg-[#b82a26]" 
          : "bg-[#f6efc5] text-[#7a6b1c] hover:bg-[#ede9bc]"
        }
      `}
      style={{
        clipPath: "polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%6)"
      }}
      title={isSaved ? "Rimuovi dai salvati" : "Salva ricetta"}
      aria-label={isSaved ? "Rimuovi dai salvati" : "Salva ricetta"}
    >
      {/* Icona cuore */}
      <svg 
        className={`w-5 h-5 ${isSaved ? "fill-white" : "fill-[#7a6b1c]"}`}
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
      
      {/* Testo SALVA verticale */}
      <span 
        className="text-[10px] font-bold uppercase tracking-[0.15em]"
        style={{ writingMode: "vertical-rl", textOrientation: "upright" }}
      >
        SALVA
      </span>
    </button>
  );
}
