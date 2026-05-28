"use client";
//questa componente fa: - mostrare la tabella degli ingredienti con le quantità scalate in base al numero di persone selezionato
// - permette di aumentare o diminuire il numero di persone e scalare le quantità di conseguenza
import { useEffect, useMemo, useState } from "react";

type Ingredient = {
  id: number;
  nome: string;
  quantita?: number;
  unita_misura?: string;
};

type Props = {
  ingredients: Ingredient[];
  baseServings?: number | null;
};

// Funzione per formattare quantità con al massimo 2 decimali, rimuovendo zeri superflui
function formatQuantity(value?: number | null): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  // Arrotonda a 2 decimali e rimuove zeri finali
  const rounded = Math.round(value * 100) / 100;
  // Se è un intero, mostra senza decimali
  if (Number.isInteger(rounded)) return rounded.toString();
  // Altrimenti, mostra fino a 2 decimali, rimuovendo eventuali zeri finali
  return rounded.toFixed(2).replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
}

// Componente per visualizzare la tabella degli ingredienti con dosi scalabili
export default function IngredientsTable({ ingredients, baseServings }: Props) {
  //Contiene il numero di porzioni di base da cui partire per scalare le quantità
  const safeBase = useMemo(() => {
    const n = Number(baseServings);
    // Se baseServings non è un numero valido, usa 1 come default
    return Number.isFinite(n) && n > 0 ? n : 1;
  }, [baseServings]); 

  const [servings, setServings] = useState(safeBase); 

  useEffect(() => {
    setServings(safeBase);
  }, [safeBase]);

  // Calcola il rapporto di scala tra le porzioni desiderate e quelle di base
  const ratio = servings / safeBase;


  const handleIncrement = () => setServings((prev) => prev + 1); // Incrementa il numero di porzioni
  const handleDecrement = () => setServings((prev) => Math.max(1, prev - 1)); // Decrementa il numero di porzioni, ma non sotto 1

  // Funzione per calcolare la quantità scalata e formattarla correttamente
  const renderQty = (ing: Ingredient): string => {
    if (ing.quantita === null || ing.quantita === undefined || !Number.isFinite(ing.quantita)) {
      return ing.unita_misura || "q.b.";
    }
    const scaled = ing.quantita * ratio;
    const qty = formatQuantity(scaled);
    const unit = ing.unita_misura ? ` ${ing.unita_misura}` : "";
    return `${qty}${unit}`;
  };

  return (
    <section className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-start justify-between mb-4">
        <h2 className="text-2xl font-bold text-slate-900">Ingredienti</h2>
        <p className="text-sm text-slate-500">Adatta le dosi alle persone</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 flex flex-col items-center justify-center border border-slate-200 rounded-xl py-5">
          <span className="text-slate-600 text-sm">Dosi per</span>
          <div className="flex items-center gap-3 mt-2">
            <button
              type="button"
              onClick={handleDecrement}
              className="w-9 h-9 rounded-full border border-slate-300 flex items-center justify-center text-lg text-slate-700 hover:border-[#d2332e] hover:text-[#d2332e] transition"
              aria-label="Diminuisci persone"
            >
              −
            </button>
            <span className="text-4xl font-bold text-slate-900 leading-none">{servings}</span>
            <button
              type="button"
              onClick={handleIncrement}
              className="w-9 h-9 rounded-full border border-slate-300 flex items-center justify-center text-lg text-slate-700 hover:border-[#d2332e] hover:text-[#d2332e] transition"
              aria-label="Aumenta persone"
            >
              +
            </button>
          </div>
          <span className="text-slate-600 text-sm mt-2">persone</span>
        </div>

        <div className="md:col-span-3 border border-slate-200 rounded-xl overflow-hidden">
          {ingredients.length === 0 ? (
            <p className="text-sm text-slate-500 p-4">Nessun ingrediente disponibile per questa ricetta.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {ingredients.map((ing) => (
                <div key={ing.id} className="grid grid-cols-3 gap-4 px-4 py-3">
                  <div className="col-span-1 text-base font-semibold text-slate-900">{renderQty(ing)}</div>
                  <div className="col-span-2">
                    <p className="text-base text-slate-900">{ing.nome}</p>
                    {(!ing.quantita || ing.quantita === 0) && ing.unita_misura ? (
                      <p className="text-sm text-slate-500">{ing.unita_misura}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
