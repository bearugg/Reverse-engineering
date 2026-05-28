'use client';

import { useState, useEffect } from 'react';

interface FiltersSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  //Sezioni espanse all'apertura (es. ingredienti)
  initialExpandedSection?: string;
  // Callback per notificare i filtri selezionati al componente padre
  onFiltersChange?: (filters: {
    categorie: number[];
    ingredienti: string[];
    raccolte: number[];
    autori: string[];
  }) => void;
}

interface Categoria {
  id: number;
  nome: string;
  descrizione?: string;
}

interface Ingrediente {
  id: number;
  nome: string;
}

interface Raccolta {
  id: number;
  nome: string;
  descrizione?: string;
  id_raccolta_padre: number | null;
}

interface Autore {
  name: string;
  count: number;
}

// Mappa icone per categorie
const categoriaIcons: { [key: string]: string } = {
  'Antipasti': '🥟',
  'Antipasto': '🥟',
  'Primi piatti': '🍝',
  'Primi': '🍝',
  'Secondi piatti': '🍖',
  'Secondi': '🍖',
  'Contorni': '🥗',
  'Piatti unici': '🍲',
  'Lievitati': '🥖',
  'Dolci': '🍰',
  'Marmellate e conserve': '🍓',
  'Da bere': '🥤',
  'Bevande': '🥤'
};

export default function FiltersSidebar({ isOpen, onClose, initialExpandedSection, onFiltersChange }: FiltersSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>(initialExpandedSection ? [initialExpandedSection] : []);
  const [categorie, setCategorie] = useState<Categoria[]>([]);
  const [ingredienti, setIngredienti] = useState<Ingrediente[]>([]);
  const [raccolte, setRaccolte] = useState<Raccolta[]>([]);
  const [autori, setAutori] = useState<Autore[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtri selezionati
  const [selectedCategorie, setSelectedCategorie] = useState<number[]>([]);
  const [selectedIngredienti, setSelectedIngredienti] = useState<string[]>([]);
  const [selectedRaccolte, setSelectedRaccolte] = useState<number[]>([]);
  const [selectedAutori, setSelectedAutori] = useState<string[]>([]);

  // Carica dati dal database
  useEffect(() => {
    if (isOpen) {
      fetchFiltersData();
      // Espandi la sezione iniziale se specificata
      if (initialExpandedSection && !expandedSections.includes(initialExpandedSection)) {
        setExpandedSections([initialExpandedSection]);
      }
    }
  }, [isOpen, initialExpandedSection]);

  const fetchFiltersData = async () => {
    setLoading(true);
    try {
      // Carica categorie (portate)
      const categorieRes = await fetch('/api/categories');
      const categorieData = await categorieRes.json();
      setCategorie(categorieData);

      // Carica ingredienti unici
      const ingredientiRes = await fetch('/api/recipes/ingredients');
      const ingredientiData = await ingredientiRes.json();
      setIngredienti(ingredientiData);

      // Carica raccolte
      const raccolteRes = await fetch('/api/raccolte');
      const raccolteData = await raccolteRes.json();
      setRaccolte(raccolteData);

      // Carica autori con conteggi reali
      const autoriRes = await fetch('/api/recipes/authors');
      const autoriData = await autoriRes.json();
     
      // Mappa i risultati al formato corretto
      const autoriFormatted: Autore[] = autoriData.map((a: { autore: string; count: number }) => ({
        name: a.autore,
        count: a.count
      }));
      setAutori(autoriFormatted);
    } catch (error) {
      console.error('Errore caricamento filtri:', error);
    } finally {
      setLoading(false);
    }
  };

  // Funzione per espandere o comprimere una sezione
  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      // Se la sezione è già espansa, la rimuove dall'array
      prev.includes(section)
        ? prev.filter(s => s !== section)
        // Se la sezione non è espansa, la aggiunge all'array
        : [...prev, section]
    );
  };

  // Raggruppa raccolte per raccolta principale
  const getRaccolteByPadre = (idPadre: number | null) => {
    return raccolte.filter(r => r.id_raccolta_padre === idPadre);
  };

  // Ottieni solo raccolte principali
  const raccoltePrincipali = raccolte.filter(r => r.id_raccolta_padre === null);

  // Handler per checkbox categorie
  const handleCategoriaChange = (categoriaId: number, checked: boolean) => {
    const newSelected = checked
    //Se checked è true, crea un nuovo array che contiene tutti 
    //gli id già selezionati più il nuovo categoriaId (aggiunge la categoria).
    ? [...selectedCategorie, categoriaId]
    //Se checked è false, crea un nuovo array che contiene solo gli
    //id già selezionati che sono diversi da categoriaId (rimuove la categoria).
      : selectedCategorie.filter(id => id !== categoriaId);
    
    setSelectedCategorie(newSelected);
    // Notifica il componente padre dei filtri aggiornati
    //componente padre è la pagina delle ricette, che riceve i filtri e aggiorna la query al database 
    // per mostrare solo le ricette che corrispondono ai filtri selezionati
    onFiltersChange?.({
      categorie: newSelected,
      ingredienti: selectedIngredienti,
      raccolte: selectedRaccolte,
      autori: selectedAutori
    });
  };

  // Handler per checkbox ingredienti
  const handleIngredienteChange = (ingredienteName: string, checked: boolean) => {
    const newSelected = checked
    // Se la checkbox è stata selezionata, aggiunge il nome dell'ingrediente all'array dei filtri selezionati, altrimenti lo rimuove
      ? [...selectedIngredienti, ingredienteName]
      : selectedIngredienti.filter(name => name !== ingredienteName);
    setSelectedIngredienti(newSelected);
    onFiltersChange?.({
      categorie: selectedCategorie,
      ingredienti: newSelected,
      raccolte: selectedRaccolte,
      autori: selectedAutori
    });
  };

  // Handler per checkbox raccolte
  const handleRaccoltaChange = (raccoltaId: number, checked: boolean) => {
    const newSelected = checked
      ? [...selectedRaccolte, raccoltaId]
      : selectedRaccolte.filter(id => id !== raccoltaId);
    setSelectedRaccolte(newSelected);
    onFiltersChange?.({
      categorie: selectedCategorie,
      ingredienti: selectedIngredienti,
      raccolte: newSelected,
      autori: selectedAutori
    });
  };

  // Handler per checkbox autori
  const handleAutoreChange = (autoreName: string, checked: boolean) => {
    const newSelected = checked
      ? [...selectedAutori, autoreName]
      : selectedAutori.filter(name => name !== autoreName);
    setSelectedAutori(newSelected);
    onFiltersChange?.({
      categorie: selectedCategorie,
      ingredienti: selectedIngredienti,
      raccolte: selectedRaccolte,
      autori: newSelected
    });
  };

  // Handler per cancellare tutti i filtri
  const handleClearFilters = () => {
    setSelectedCategorie([]);
    setSelectedIngredienti([]);
    setSelectedRaccolte([]);
    setSelectedAutori([]);
    onFiltersChange?.({
      categorie: [],
      ingredienti: [],
      raccolte: [],
      autori: []
    });
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-full sm:w-[550px] bg-white z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          // Se isOpen è true, la sidebar è visibile (translate-x-0), altrimenti è nascosta a sinistra (translate-x-full)
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-5 flex items-center justify-between">
          {/* Freccia indietro */}
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded transition">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h2 className="text-2xl font-bold">Filtri</h2>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleClearFilters}
              className="text-sm underline hover:no-underline text-slate-700 font-medium hover:text-[#d2332e] transition"
            >
              Cancella Filtri
            </button>
            {/* X */}
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded transition">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#d2332e] mx-auto"></div>
            </div>
          ) : (
            <>
              {/* Portate - Dinamiche dal database */}
              <div>
                <h3 className="text-lg font-semibold mb-5">Portate</h3>
                <div className="grid grid-cols-5 gap-4">
                  {categorie.map((categoria) => (
                    <button
                      key={categoria.id}
                      //se la categoria è già selezionata, il valore sarà false (quindi la deseleziona);
                      //se non è selezionata, sarà true (quindi la seleziona).
                      onClick={() => handleCategoriaChange(categoria.id, !selectedCategorie.includes(categoria.id))}
                      className={`flex flex-col items-center gap-2 p-3 rounded-lg transition hover:shadow-sm ${
                        selectedCategorie.includes(categoria.id)
                          ? 'bg-red-100 shadow-md'
                          : 'hover:bg-slate-50'
                      }`}
                      title={categoria.nome}
                    >
                      <div className="text-4xl">
                        {categoriaIcons[categoria.nome] || '🍴'}
                      </div>
                      <span className="text-xs text-center leading-tight font-medium text-slate-700">{categoria.nome}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ingredienti */}
              <div className="border-t border-slate-200 pt-4">
                <button
                  onClick={() => toggleSection('Ingredienti')}
                  className="w-full flex items-center justify-between text-lg font-semibold hover:text-[#d2332e] transition"
                >
                  <span>Ingredienti</span>
                  <svg
                    className={`w-5 h-5 transition-transform ${
                      // Se la sezione è già espansa, ruota l'icona di 90 gradi per indicare che è aperta
                      expandedSections.includes('Ingredienti') ? 'rotate-90' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                 {/* Se la sezione "Ingredienti" è espansa, mostra la lista degli ingredienti con checkbox */}
                {expandedSections.includes('Ingredienti') && (
                  <div className="mt-3 pl-4 space-y-2 max-h-80 overflow-y-auto">
                    {ingredienti.length > 0 ? (
                      ingredienti.map((ingrediente) => (
                        <label
                          key={ingrediente.id}
                          className="flex items-center gap-2 text-sm text-slate-600 hover:text-[#d2332e] py-1.5 cursor-pointer hover:bg-slate-50 px-2 rounded transition"
                        >
                          <input
                            type="checkbox"
                            // Se il nome dell'ingrediente è già presente nell'array dei filtri selezionati,
                            //  la checkbox sarà selezionata (checked), altrimenti sarà deselezionata
                            checked={selectedIngredienti.includes(ingrediente.nome)}
                            onChange={(e) => handleIngredienteChange(ingrediente.nome, e.target.checked)}
                            className="w-4 h-4 rounded border-slate-300 text-[#d2332e] cursor-pointer"
                          />
                          <span className="font-medium">{ingrediente.nome}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">Nessun ingrediente disponibile</p>
                    )}
                  </div>
                )}
              </div>

              {/* Raccolte dinamiche dall'admin */}
              {raccoltePrincipali.map((raccoltaPrincipale) => {
                const sottoraccolte = getRaccolteByPadre(raccoltaPrincipale.id);
                if (sottoraccolte.length === 0) return null;

                return (
                  <div key={raccoltaPrincipale.id} className="border-t border-slate-200 pt-4">
                    <button
                      onClick={() => toggleSection(raccoltaPrincipale.nome)}
                      className="w-full flex items-center justify-between text-lg font-semibold hover:text-[#d2332e] transition"
                    >
                      <span>{raccoltaPrincipale.nome}</span>
                      <svg
                        className={`w-5 h-5 transition-transform ${
                          expandedSections.includes(raccoltaPrincipale.nome) ? 'rotate-90' : ''
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    {expandedSections.includes(raccoltaPrincipale.nome) && (
                      <div className="mt-3 pl-4 space-y-2">
                        {sottoraccolte.map((sottoraccolta) => (
                          <label
                            key={sottoraccolta.id}
                            className="flex items-center gap-2 text-sm text-slate-600 hover:text-[#d2332e] py-1.5 cursor-pointer hover:bg-slate-50 px-2 rounded transition"
                          >
                            <input
                              type="checkbox"
                              checked={selectedRaccolte.includes(sottoraccolta.id)}
                              onChange={(e) => handleRaccoltaChange(sottoraccolta.id, e.target.checked)}
                              className="w-4 h-4 rounded border-slate-300 text-[#d2332e] cursor-pointer"
                            />
                            <span className="font-medium">{sottoraccolta.nome}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {/* Autore */}
          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-lg font-semibold mb-5">Autore</h3>
            {autori.length > 0 ? (
              <div className="flex items-center justify-around gap-4">
                {autori.map((author) => (
                  <button
                    key={author.name}
                    onClick={() => handleAutoreChange(author.name, !selectedAutori.includes(author.name))}
                    className={`flex flex-col items-center gap-3 hover:opacity-80 transition flex-1 p-2 rounded ${
                      selectedAutori.includes(author.name) ? 'bg-red-100' : ''
                    }`}
                  >
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center overflow-hidden text-3xl font-bold shadow-sm hover:shadow-md transition ${
                      selectedAutori.includes(author.name)
                        ? 'bg-gradient-to-br from-red-200 to-red-300 ring-2 ring-red-400'
                        : 'bg-gradient-to-br from-slate-200 to-slate-300'
                    }`}>
                      {author.name === 'Benedetta Rossi' && '👨‍🍳'}
                      {author.name === 'Buon\'Idea' && '📝'}
                      {author.name === 'Redazione' && '📰'}
                      {!['Benedetta Rossi', 'Buon\'Idea', 'Redazione'].includes(author.name) && '👤'}
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-semibold text-slate-900">{author.name}</div>
                      <div className="text-xs text-slate-500 mt-1">({author.count})</div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-sm text-slate-500">Caricamento autori...</div>
            )}
          </div>

          {/* Toggle options */}
          <div className="space-y-4 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-base">Le ricette viste in TV</span>
              <label className="relative inline-block w-12 h-6">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-full h-full bg-slate-300 rounded-full peer-checked:bg-[#d2332e] transition cursor-pointer"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition peer-checked:translate-x-6"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-base">Da fare con e per i bambini</span>
              <label className="relative inline-block w-12 h-6">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-full h-full bg-slate-300 rounded-full peer-checked:bg-[#d2332e] transition cursor-pointer"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition peer-checked:translate-x-6"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
