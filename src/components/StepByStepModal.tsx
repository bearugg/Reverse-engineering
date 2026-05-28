"use client";

/// Modal passo passo per visualizzare ingredienti e passaggi di una ricetta in modo chiaro e guidato.

import { useState } from "react";
import { X, ChevronLeft, ChevronRight, Monitor } from "lucide-react";

type Ingredient = {
  id: number;
  nome: string;
  quantita?: number;
  unita_misura?: string;
};

type Step = {
  id: number;
  numero_passaggio: number;
  descrizione: string;
  tempo_minuti?: number;
  immagine?: string;
};

type Props = {
  ingredients: Ingredient[];
  steps: Step[];
  recipeTitle: string;
  baseServings?: number;
};

// Normalizza il percorso dell'immagine, gestendo casi di path errati o dati URI
function normalizeImagePath(img?: string): string {
  if (!img || img.trim() === '') return '';
  const cleaned = img.trim().replace(/\\/g, '/').replace(/^public\//, '');
  if (cleaned.startsWith('data:')) return cleaned;
  if (cleaned.startsWith('http')) return cleaned;
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export default function StepByStepModal({ ingredients, steps, recipeTitle, baseServings }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  // currentIndex: 0 = ingredienti, 1+ = passaggi (1 = passo 1, ecc.)
  const [currentIndex, setCurrentIndex] = useState(0);

  const totalSteps = steps.length;
  const isIngredientsPage = currentIndex === 0; //pagina ingredienti
  const currentStep = !isIngredientsPage ? steps[currentIndex - 1] : null; //passaggio corrente (se non siamo nella pagina ingredienti)

  const handleNext = () => {
    if (currentIndex < totalSteps) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setCurrentIndex(0);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 border-2 border-slate-900 rounded-md text-slate-900 font-semibold hover:bg-slate-50 transition"
      >
        <Monitor className="w-5 h-5" />
        Modalità Passo passo
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide text-[#d2332e] font-semibold">{recipeTitle}</p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {isIngredientsPage ? "Preparazione" : `Passo ${currentIndex}`}
            </h2>
            {isIngredientsPage && (
              <p className="text-sm text-slate-600 mt-1">Come fare: {recipeTitle}</p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 flex items-center justify-center bg-[#d2332e] text-white rounded-md hover:bg-[#b42b26] transition"
            aria-label="Chiudi"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isIngredientsPage ? (
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Ingredienti per {baseServings || 4} persone</h3>
              <div className="space-y-4">
                {ingredients.map((ing) => (
                  <div key={ing.id} className="flex gap-4 items-start">
                    <div className="w-32 flex-shrink-0">
                      <span className="text-lg font-bold text-slate-900">
                         {/* Se quantità presente, mostra quantità + unità di misura (se presente), altrimenti mostra "q.b."*/}
                        {ing.quantita ? `${ing.quantita}${ing.unita_misura ? ` ${ing.unita_misura}` : ''}` : ing.unita_misura || 'q.b.'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-lg text-slate-900">{ing.nome}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : currentStep ? (
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Passo {currentStep.numero_passaggio}</h3>
              {currentStep.immagine && (
                <div className="relative w-full h-80 bg-slate-100 rounded-lg overflow-hidden mb-6">
                  <img
                    src={normalizeImagePath(currentStep.immagine)}
                    alt={`Passo ${currentStep.numero_passaggio}`}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
              )}
              <p className="text-lg text-slate-800 leading-relaxed">{currentStep.descrizione}</p>
            </div>
          ) : null}
        </div>

        {/* Footer Navigation */}
        <div className="border-t border-slate-200 p-4 flex items-center justify-center gap-6">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-4 py-2 text-slate-700 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-900 transition"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="font-semibold uppercase text-sm">Precedente</span>
          </button>

          <div className="px-6 py-2 bg-slate-100 rounded-full">
            <span className="font-bold text-slate-900">
              {isIngredientsPage ? "Ingredienti" : `${currentIndex} di ${totalSteps}`}
            </span>
          </div>

          <button
            onClick={handleNext}
            disabled={currentIndex === totalSteps}
            className="flex items-center gap-2 px-4 py-2 text-slate-700 disabled:text-slate-300 disabled:cursor-not-allowed hover:text-slate-900 transition"
          >
            <span className="font-semibold uppercase text-sm">Successivo</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
