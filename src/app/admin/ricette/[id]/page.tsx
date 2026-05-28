'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { FiArrowLeft, FiSave, FiPlus, FiTrash2 } from 'react-icons/fi';

// Tipi
interface Category {
  id: number;
  nome: string;
}

interface Raccolta {
  id: number;
  nome: string;
  descrizione?: string;
  id_raccolta_padre: number | null;
}

interface Strumento {
  id: number;
  nome: string;
  descrizione?: string;
}

interface Step {
  numero_passaggio: number;
  descrizione: string;
  tempo_minuti: number;
  immagine?: string;
  imageType?: 'url' | 'asset';
}

interface Recipe {
  id: number;
  titolo: string;
  descrizione: string;
  presentazione?: string;
  id_categoria: number;
  difficolta: string;
  porzioni: number;
  tempo_preparazione: number;
  tempo_cottura: number;
  tempo_riposo: number;
  autore: string;
  immagine: string;
  numero_ingredienti: number;
}

/**
 * Form Ricetta - Aggiungi/Modifica
 * Permette di creare o modificare una ricetta
 */
export default function RecipeForm() {
  const router = useRouter();
  const params = useParams();
  const { admin } = useAdmin();
  
  const idParam = params.id as string;
  
  // Se l'id è "new", siamo in modalità creazione, altrimenti in modalità modifica
  const recipeId = idParam !== 'new' ? parseInt(idParam) : null;

  // Se recipeId è un numero valido, siamo in modalità edit
  const isEditing = recipeId !== null && !isNaN(recipeId);

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [steps, setSteps] = useState<Step[]>([]);
  const [ingredients, setIngredients] = useState<{ nome: string; quantita?: number; unita_misura?: string }[]>([]);
  const [imageRecipeType, setImageRecipeType] = useState<'url' | 'asset'>('url');
  const [raccolte, setRaccolte] = useState<Raccolta[]>([]);
  const [selectedRaccolte, setSelectedRaccolte] = useState<number[]>([]);
  const [strumenti, setStrumenti] = useState<Strumento[]>([]);
  const [selectedStrumenti, setSelectedStrumenti] = useState<number[]>([]);

  const [formData, setFormData] = useState({
    titolo: '',
    descrizione: '',
    presentazione: '',
    id_categoria: 1,
    difficolta: 'media',
    porzioni: 4,
    tempo_preparazione: 0,
    tempo_cottura: 0,
    tempo_riposo: 0,
    autore: '',
    immagine: '',
    numero_ingredienti: 0
  });

  // Calcola il tempo totale dei passaggi per verificare eventuali discrepanze con il tempo di preparazione
  const stepsTotal = useMemo(
    // Somma i tempi di tutti i passaggi, trattando eventuali valori null o undefined come 0
    () => steps.reduce((sum, step) => sum + (step.tempo_minuti || 0), 0),
    [steps]
  );

  const hasStepsTimeMismatch = steps.length > 0 && stepsTotal !== formData.tempo_preparazione;
  
  const hasAtLeastOneIngredient = useMemo(
    () => ingredients.some(ing => ing.nome.trim() !== ''),
    [ingredients]
  );

  const invalidIngredientNames = useMemo(() => {
    // Permette lettere (anche accentate), spazi, apostrofi semplici o tipografici e trattini
    const pattern = /^[A-Za-zÀ-ÖØ-öø-ÿ''\- ]+$/;
    return ingredients
      .map((ing) => ing.nome.trim())
      .filter((name) => name.length > 0 && (!pattern.test(name) || name.length < 2));
  }, [ingredients]);
  const hasTempoPreparazioneError = formData.tempo_preparazione <= 0;
  const hasTitleError = !formData.titolo.trim();
  const hasDifficultyError = !formData.difficolta;

  // Verifica autenticazione
  useEffect(() => {
    if (!admin) router.push('/');
  }, [admin, router]);

  // Mantiene sincronizzato il tempo di preparazione totale con la somma dei passaggi
  useEffect(() => {
    if (steps.length === 0) return;
    setFormData(prev => {
      if (prev.tempo_preparazione === stepsTotal) return prev;
      return { ...prev, tempo_preparazione: stepsTotal };
    });
  }, [steps.length, stepsTotal]);

  // Carica categorie e raccolte
  useEffect(() => {
    fetchCategories();
    fetchRaccolte();
    fetchStrumenti();
  }, []);

  // Carica ricetta se in modalità edit
  useEffect(() => {
    if (isEditing && recipeId) {
      fetchRecipe(recipeId);
    }
  }, [isEditing, recipeId]);

  /**
   * Carica tutte le categorie
   */
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
      if (data.length > 0 && !isEditing) {
        setFormData(prev => ({ ...prev, id_categoria: data[0].id }));
      }
    } catch {
      setError('Errore nel caricamento categorie');
    }
  };

  /**
   * Carica tutte le raccolte disponibili
   */
  const fetchRaccolte = async () => {
    try {
      const response = await fetch('/api/raccolte');
      const data = await response.json();
      setRaccolte(data);
    } catch {
      console.error('Errore nel caricamento raccolte');
    }
  };

  /**
   * Carica tutti gli strumenti
   */
  const fetchStrumenti = async () => {
    try {
      const response = await fetch('/api/strumenti');
      const data = await response.json();
      setStrumenti(data);
    } catch {
      console.error('Errore nel caricamento strumenti');
    }
  };

  /**
   * Carica i dati della ricetta
   */
  const fetchRecipe = async (id: number) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/recipes/${id}`);
      const data = await response.json();
      
      setFormData({
        titolo: data.recipe.titolo,
        descrizione: data.recipe.descrizione || '',
        presentazione: data.recipe.presentazione || '',
        id_categoria: data.recipe.id_categoria,
        difficolta: data.recipe.difficolta || 'media',
        porzioni: data.recipe.porzioni || 4,
        tempo_preparazione: data.recipe.tempo_preparazione || 0,
        tempo_cottura: data.recipe.tempo_cottura || 0,
        tempo_riposo: data.recipe.tempo_riposo || 0,
        autore: data.recipe.autore || '',
        immagine: data.recipe.immagine || '',
        numero_ingredienti: data.recipe.numero_ingredienti || (data.ingredients?.length ?? 0)
      });

      // Carica gli step
      if (data.steps && data.steps.length > 0) {
        setSteps(data.steps);
      }

      if (data.ingredients && Array.isArray(data.ingredients)) {
        setIngredients(
          data.ingredients.map((ing: any) => ({
            nome: ing.nome || '',
            quantita: ing.quantita ?? undefined,
            unita_misura: ing.unita_misura || ''
          }))
        );
      }

      // Determina il tipo di immagine
      if (data.recipe.immagine && data.recipe.immagine.startsWith('http')) {
        setImageRecipeType('url');
      } else if (data.recipe.immagine) {
        setImageRecipeType('asset');
      }

      // Carica le raccolte della ricetta
      try {
        const raccolteRes = await fetch(`/api/recipes/${id}/raccolte`);
        const raccolteData = await raccolteRes.json();
        const raccolteIds = raccolteData.map((r: Raccolta) => r.id);
        setSelectedRaccolte(raccolteIds);
      } catch {
        console.error('Errore nel caricamento raccolte ricetta');
      }

      // Carica gli strumenti della ricetta
      try {
        const strumentiRes = await fetch(`/api/recipes/${id}/strumenti`);
        const strumentiData = await strumentiRes.json();
        const strumentiIds = strumentiData.map((s: Strumento) => s.id);
        setSelectedStrumenti(strumentiIds);
      } catch {
        console.error('Errore nel caricamento strumenti ricetta');
      }
    } catch {
      setError('Errore nel caricamento ricetta');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Gestisce il cambio dei campi del form
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      // Per i campi che rappresentano numeri, convertiamo il valore in numero, altrimenti lo lasciamo come stringa
      [name]: name.startsWith('tempo') || name === 'porzioni' ? parseInt(value) || 0 : value
    }));
  };

  const syncIngredientCount = (nextIngredients: typeof ingredients) => {
    setFormData(prev => ({ ...prev, numero_ingredienti: nextIngredients.length }));
  };

  
  const addIngredient = () => {
    // Aggiunge un nuovo ingrediente vuoto alla lista e aggiorna il numero_ingredienti di conseguenza
    const updated = [...ingredients, { nome: '', quantita: undefined, unita_misura: '' }];
    // Aggiorna lo stato degli ingredienti 
    setIngredients(updated);
    // Aggiorna il numero_ingredienti nel formData in base alla nuova lunghezza degli ingredienti
    syncIngredientCount(updated);
  };

  const removeIngredient = (index: number) => {
    // Rimuove l'ingrediente all'indice specificato e aggiorna il numero_ingredienti di conseguenza
    const updated = ingredients.filter((_, i) => i !== index);
    setIngredients(updated);
    syncIngredientCount(updated);
  };

  const updateIngredient = (index: number, field: 'nome' | 'quantita' | 'unita_misura', value: any) => {
    const updated = [...ingredients];
    updated[index] = {
      ...updated[index],
      // Per il campo quantita, se il valore è una stringa vuota, lo trattiamo come undefined, altrimenti lo convertiamo in numero
      [field]: field === 'quantita' ? (value === '' ? undefined : parseFloat(value)) : value
    };
    setIngredients(updated);
    syncIngredientCount(updated);
  };

  /**
   * Aggiungi un nuovo step
   */
  const addStep = () => {
    setSteps([...steps, { numero_passaggio: steps.length + 1, descrizione: '', tempo_minuti: 0, immagine: '', imageType: 'url' }]);
  };

  /**
   * Rimuovi uno step
   */
  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  /**
   * Aggiorna uno step
   */
  const updateStep = (index: number, field: keyof Step, value: any) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setSteps(newSteps);
  };

  /**
   * Salva la ricetta e tutti i dati correlati (ingredienti, steps, raccolte, strumenti)
   * Prima crea la ricetta (se nuova), poi aggiorna tutto in una singola richiesta PUT unificata
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validazioni lato client
    const issues: string[] = [];
    if (hasTitleError) issues.push('Titolo mancante');
    if (hasDifficultyError) issues.push('Seleziona una difficoltà');
    if (hasTempoPreparazioneError) issues.push('Tempo di preparazione deve essere maggiore di zero');
    if (!hasAtLeastOneIngredient) issues.push('Aggiungi almeno un ingrediente con un nome');
    if (invalidIngredientNames.length > 0) issues.push('Verifica i nomi degli ingredienti: consentite solo parole di uso culinario senza numeri o simboli');
    if (hasStepsTimeMismatch) issues.push('La somma dei tempi dei passaggi deve coincidere con il tempo di preparazione totale');

    if (issues.length > 0) {
      setError(`Impossibile salvare: ${issues.join(' • ')}.`);
      return;
    }

    setIsSaving(true);

    try {
      // Se stiamo creando una nuova ricetta, prima creiamo la ricetta base
      let finalRecipeId = recipeId;

      if (!isEditing) {
        const createResponse = await fetch('/api/recipes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            numero_ingredienti: ingredients.length
          })
        });

        if (!createResponse.ok) {
          const errorData = await createResponse.json();
          throw new Error(errorData.error || 'Errore nella creazione ricetta');
        }

        const recipeData = await createResponse.json();
        finalRecipeId = recipeData.id;
      }

      // Adesso salviamo tutto (ricetta + ingredienti + steps + raccolte + strumenti) in una singola richiesta PUT unificata
      const fullPayload = {
        ...formData,
        ingredients: ingredients.map((ing) => ({
          nome: ing.nome,
          quantita: typeof ing.quantita === 'number' ? ing.quantita : null,
          unita_misura: ing.unita_misura || null
        })),
        steps: steps.map((step, index) => ({
          numero_passaggio: index + 1,
          descrizione: step.descrizione,
          tempo_minuti: step.tempo_minuti,
          immagine: step.immagine || null
        })),
        raccolte: selectedRaccolte,
        strumenti: selectedStrumenti
      };

      const updateResponse = await fetch(`/api/recipes/${finalRecipeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullPayload)
      });

      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        throw new Error(errorData.error || 'Errore nel salvataggio ricetta');
      }

      // Redirect alla dashboard delle ricette dopo il salvataggio
      router.push('/admin/ricette');
    } catch (err: any) {
      setError(err.message || 'Errore nel salvataggio ricetta');
    } finally {
      setIsSaving(false);
    }
  };

  // Se l'admin non è autenticato, non mostra nulla
  if (!admin) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-[#d2332e] text-white py-6 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold">
            {isEditing ? 'Modifica Ricetta' : 'Nuova Ricetta'}
          </h1>
          <p className="text-red-100 text-sm mt-1">
            {isEditing ? 'Modifica i dettagli della ricetta' : 'Crea una nuova ricetta'}
          </p>
        </div>
      </div>

      {/* Contenuto */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        {/* Pulsante Indietro */}
        <Link
          href="/admin/ricette"
          className="inline-flex items-center gap-2 text-[#d2332e] hover:text-[#b91f1a] font-semibold mb-6 transition"
        >
          <FiArrowLeft className="h-5 w-5" />
          <span>Torna alla Lista Ricette</span>
        </Link>

        {/* Messaggio di errore */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Form */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-[#d2332e]"></div>
            <p className="mt-3 text-slate-600">Caricamento ricetta...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-6">
            {/* Campo Titolo */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Titolo <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="titolo"
                value={formData.titolo}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                placeholder="Es. Pasta alla carbonara"
                required
              />
              {hasTitleError && (
                <p className="mt-1 text-sm text-red-600">Inserisci un titolo per la ricetta.</p>
              )}
            </div>

            {/* Campo Descrizione */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Descrizione
              </label>
              <textarea
                name="descrizione"
                value={formData.descrizione}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                placeholder="Descrizione della ricetta..."
              />
            </div>

            {/* Campo Presentazione */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Presentazione
              </label>
              <textarea
                name="presentazione"
                value={formData.presentazione}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                placeholder="Un breve testo di presentazione per introdurre la ricetta..."
              />
            </div>

            {/* Griglia 2 colonne */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Categoria */}
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">
                  Categoria <span className="text-red-500">*</span>
                </label>
                <select
                  name="id_categoria"
                  value={formData.id_categoria}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>

              {/* Difficoltà */}
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">
                  Difficoltà <span className="text-red-500">*</span>
                </label>
                <select
                  name="difficolta"
                  value={formData.difficolta}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                  required
                >
                  <option value="facile">Facile</option>
                  <option value="media">Media</option>
                  <option value="difficile">Difficile</option>
                </select>
                {hasDifficultyError && (
                  <p className="mt-1 text-sm text-red-600">Seleziona il livello di difficoltà.</p>
                )}
              </div>

              {/* Porzioni */}
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">
                  Porzioni
                </label>
                <input
                  type="number"
                  name="porzioni"
                  value={formData.porzioni}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                />
              </div>

              {/* Autore */}
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">
                  Autore
                </label>
                <input
                  type="text"
                  name="autore"
                  value={formData.autore}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                  placeholder="Es. Benedetta Rossi"
                />
              </div>
            </div>

            {/* Tempi di Preparazione */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Tempi di Preparazione</h3>
                <p className={`text-sm font-semibold ${hasStepsTimeMismatch ? 'text-amber-600' : 'text-slate-600'}`}>
                  Somma passaggi: <span className="font-bold">{stepsTotal} min</span>{hasStepsTimeMismatch ? ' (non coincide)' : ''}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">
                    Tempo Preparazione (minuti) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="tempo_preparazione"
                    value={formData.tempo_preparazione}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                    required
                  />
                  {(hasTempoPreparazioneError || hasStepsTimeMismatch) && (
                    <p className="mt-1 text-sm text-red-600">
                      {hasTempoPreparazioneError
                        ? 'Il tempo di preparazione deve essere maggiore di zero.'
                        : 'La somma dei tempi dei passaggi deve coincidere con il tempo di preparazione totale.'}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">
                    Tempo Cottura (minuti)
                  </label>
                  <input
                    type="number"
                    name="tempo_cottura"
                    value={formData.tempo_cottura}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">
                    Tempo Riposo (minuti)
                  </label>
                  <input
                    type="number"
                    name="tempo_riposo"
                    value={formData.tempo_riposo}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                  />
                </div>
              </div>
            </div>

            {/* Ingredienti */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Ingredienti <span className="text-red-500">*</span></h3>
                  <p className="text-sm text-slate-600">Numero ingredienti: <span className="font-semibold">{ingredients.length}</span> (minimo 1)</p>
                </div>
                <button
                  type="button"
                  onClick={addIngredient}
                  className="flex items-center gap-2 bg-[#d2332e] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#b91f1a] transition text-sm"
                >
                  <FiPlus className="h-4 w-4" />
                  <span>Aggiungi Ingrediente</span>
                </button>
              </div>

              {ingredients.length === 0 ? (
                <p className="text-slate-500 text-center py-6">Nessun ingrediente. Aggiungine uno per iniziare.</p>
              ) : (
                <div className="space-y-3">
                  {ingredients.map((ing, index) => (
                    <div key={index} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-slate-900">Ingrediente {index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeIngredient(index)}
                          className="text-red-500 hover:text-red-700 transition"
                          title="Rimuovi ingrediente"
                        >
                          <FiTrash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Nome</label>
                          <input
                            type="text"
                            value={ing.nome}
                            onChange={(e) => updateIngredient(index, 'nome', e.target.value)}
                            placeholder="Es. Farina 00"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Quantità</label>
                            <input
                              type="number"
                              value={ing.quantita ?? ''}
                              onChange={(e) => updateIngredient(index, 'quantita', e.target.value)}
                              min="0"
                              step="0.1"
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Unità</label>
                            <input
                              type="text"
                              value={ing.unita_misura || ''}
                              onChange={(e) => updateIngredient(index, 'unita_misura', e.target.value)}
                              placeholder="Es. g, ml, cucchiai"
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {!hasAtLeastOneIngredient && (
                <p className="mt-3 text-sm text-red-600">Aggiungi almeno un ingrediente con un nome valido.</p>
              )}
              {invalidIngredientNames.length > 0 && (
                <p className="mt-2 text-sm text-red-600">
                  Sono ammessi solo nomi di ingredienti (lettere, spazi, apostrofi). Rivedi: {invalidIngredientNames.join(', ')}.
                </p>
              )}
            </div>

            {/* Passaggi/Steps */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Passaggi di Preparazione</h3>
                <button
                  type="button"
                  onClick={addStep}
                  className="flex items-center gap-2 bg-[#d2332e] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#b91f1a] transition text-sm"
                >
                  <FiPlus className="h-4 w-4" />
                  <span>Aggiungi Passaggio</span>
                </button>
              </div>

              {steps.length === 0 ? (
                <p className="text-slate-500 text-center py-8">Nessun passaggio aggiunto. Clicca su "Aggiungi Passaggio" per iniziare.</p>
              ) : (
                <div className="space-y-4">
                  {steps.map((step, index) => (
                    <div key={index} className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <label className="block text-sm font-bold text-slate-900">
                          Passaggio {step.numero_passaggio}
                        </label>
                        <button
                          type="button"
                          onClick={() => removeStep(index)}
                          className="text-red-500 hover:text-red-700 transition"
                          title="Rimuovi passaggio"
                        >
                          <FiTrash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Descrizione
                          </label>
                          <textarea
                            value={step.descrizione}
                            onChange={(e) => updateStep(index, 'descrizione', e.target.value)}
                            placeholder="Descrivi il passaggio di preparazione..."
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition text-sm"
                            rows={3}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Tempo (minuti)
                          </label>
                          <input
                            type="number"
                            value={step.tempo_minuti}
                            onChange={(e) => updateStep(index, 'tempo_minuti', parseInt(e.target.value) || 0)}
                            min="0"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition text-sm"
                          />
                        </div>

                        {/* Immagine Step (Opzionale) */}
                        <div className="border-t border-slate-200 pt-3 mt-3">
                          <label className="block text-xs font-semibold text-slate-700 mb-2">
                            Immagine (Opzionale)
                          </label>
                          
                          {/* Scelta tra URL e Asset */}
                          <div className="flex gap-2 mb-2">
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="radio"
                                name={`imageType-${index}`}
                                value="url"
                                checked={step.imageType === 'url' || !step.imageType}
                                onChange={() => updateStep(index, 'imageType', 'url' as any)}
                                className="w-4 h-4"
                              />
                              <span className="text-xs text-slate-600">URL</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="radio"
                                name={`imageType-${index}`}
                                value="asset"
                                checked={step.imageType === 'asset'}
                                onChange={() => updateStep(index, 'imageType', 'asset' as any)}
                                className="w-4 h-4"
                              />
                              <span className="text-xs text-slate-600">Asset (public)</span>
                            </label>
                          </div>

                          {/* Input in base al tipo selezionato */}
                          {step.imageType === 'asset' ? (
                            <input
                              type="text"
                              value={step.immagine || ''}
                              onChange={(e) => updateStep(index, 'immagine', e.target.value)}
                              placeholder="Es. step1.jpg o hero/step1.jpg"
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition text-xs"
                            />
                          ) : (
                            <input
                              type="url"
                              value={step.immagine || ''}
                              onChange={(e) => updateStep(index, 'immagine', e.target.value)}
                              placeholder="https://example.com/immagine.jpg"
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition text-xs"
                            />
                          )}
                          
                          {/* Preview immagine */}
                          {step.immagine && (
                            <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 h-20 bg-slate-100 flex items-center justify-center">
                              <img
                                src={step.imageType === 'asset' ? `/public/${step.immagine}` : step.immagine}
                                alt={`Passaggio ${step.numero_passaggio}`}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23e2e8f0" width="100" height="100"/%3E%3Ctext x="50" y="50" font-size="12" text-anchor="middle" dy=".3em" fill="%2364748b"%3EImmagine non trovata%3C/text%3E%3C/svg%3E';
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {hasStepsTimeMismatch && (
                <p className="mt-3 text-sm text-amber-700">La somma dei tempi dei passaggi deve coincidere con il tempo di preparazione totale.</p>
              )}
            </div>

            {/* Immagine Ricetta */}
            <div className="border-t border-slate-200 pt-6">
              <label className="block text-sm font-bold text-slate-900 mb-3">
                Immagine Ricetta (Opzionale)
              </label>
              
              {/* Scelta tra URL e Asset */}
              <div className="flex gap-4 mb-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="imageRecipeType"
                    value="url"
                    checked={imageRecipeType === 'url'}
                    onChange={() => setImageRecipeType('url')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-700">URL Esterno</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="imageRecipeType"
                    value="asset"
                    checked={imageRecipeType === 'asset'}
                    onChange={() => setImageRecipeType('asset')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-700">Asset (public)</span>
                </label>
              </div>

              {/* Input in base al tipo selezionato */}
              {imageRecipeType === 'asset' ? (
                <input
                  type="text"
                  name="immagine"
                  value={formData.immagine}
                  onChange={handleChange}
                  placeholder="Es. ricetta.jpg o hero/ricetta.jpg"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                />
              ) : (
                <input
                  type="url"
                  name="immagine"
                  value={formData.immagine}
                  onChange={handleChange}
                  placeholder="https://example.com/immagine.jpg"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                />
              )}

              {/* Preview immagine ricetta */}
              {formData.immagine && (
                <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 h-40 bg-slate-100 flex items-center justify-center">
                  <img
                    src={imageRecipeType === 'asset' ? `/${formData.immagine}` : formData.immagine}
                    alt="Anteprima ricetta"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23e2e8f0" width="100" height="100"/%3E%3Ctext x="50" y="50" font-size="12" text-anchor="middle" dy=".3em" fill="%2364748b"%3EImmagine non trovata%3C/text%3E%3C/svg%3E';
                    }}
                  />
                </div>
              )}
            </div>

            {/* Raccolte */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Raccolte</h3>
                <Link
                  href="/admin/raccolte"
                  target="_blank"
                  className="text-xs bg-[#d2332e] hover:bg-[#b42b26] text-white px-3 py-1 rounded transition"
                >
                  ➕ Gestisci Raccolte
                </Link>
              </div>

              {/* Raggruppa per raccolta principale */}
              {raccolte
                .filter(r => r.id_raccolta_padre === null)
                .map(raccoltaPrincipale => {
                  // Trova le sottoraccolte di questa raccolta principale
                  const sottoraccolte = raccolte.filter(r => r.id_raccolta_padre === raccoltaPrincipale.id);
                  
                  // Se non ci sono sottoraccolte, non mostrare questa sezione
                  if (sottoraccolte.length === 0) return null;

                  return (
                    <div key={raccoltaPrincipale.id} className="mb-4">
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">{raccoltaPrincipale.nome}</h4>
                      <div className="flex flex-wrap gap-2">
                        {sottoraccolte.map(sottoraccolta => (
                          <label
                            key={sottoraccolta.id}
                            className="flex items-center gap-2 cursor-pointer px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                          >
                            <input
                              type="checkbox"
                              checked={selectedRaccolte.includes(sottoraccolta.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedRaccolte([...selectedRaccolte, sottoraccolta.id]);
                                } else {
                                  setSelectedRaccolte(selectedRaccolte.filter(id => id !== sottoraccolta.id));
                                }
                              }}
                              className="w-4 h-4 cursor-pointer"
                            />
                            <span className="text-sm text-slate-900">{sottoraccolta.nome}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })
              }
            </div>

            {/* Strumenti */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Strumenti Consigliati</h3>
                <Link
                  href="/admin/strumenti"
                  target="_blank"
                  className="text-xs bg-[#d2332e] hover:bg-[#b42b26] text-white px-3 py-1 rounded transition"
                >
                  ➕ Gestisci Strumenti
                </Link>
              </div>

              {strumenti.length === 0 ? (
                <p className="text-sm text-slate-500">Nessuno strumento disponibile. Creane uno prima.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {strumenti.map(strumento => (
                    <label
                      key={strumento.id}
                      className="flex items-center gap-2 cursor-pointer px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                    >
                      <input
                      //se la checkbox è spuntata, aggiunge l’id dello strumento a selectedStrumenti
                        type="checkbox"
                        checked={selectedStrumenti.includes(strumento.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStrumenti([...selectedStrumenti, strumento.id]);
                          } 
                          //se è deselezionata, rimuove quell’id dall’array.
                           else {
                            setSelectedStrumenti(selectedStrumenti.filter(id => id !== strumento.id));
                          }
                        }}
                        className="w-4 h-4 cursor-pointer"
                      />
                      <span className="text-sm text-slate-900">{strumento.nome}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Pulsanti Azione */}
            <div className="flex items-center gap-4 pt-6 border-t border-slate-200">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b91f1a] disabled:opacity-50 transition"
              >
                <FiSave className="h-5 w-5" />
                <span>{isSaving ? 'Salvataggio...' : 'Salva Ricetta'}</span>
              </button>
              <Link
                href="/admin/ricette"
                className="px-6 py-3 border border-slate-300 rounded-lg font-semibold text-slate-900 hover:bg-slate-50 transition"
              >
                Annulla
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
