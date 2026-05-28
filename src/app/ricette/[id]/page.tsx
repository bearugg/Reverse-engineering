
import { notFound } from 'next/navigation';
import { ReactNode } from 'react';
import { Star, MessageCircle, Camera, Heart, Printer, Facebook, Clock4, X, Mail, RotateCcw } from 'lucide-react';
import IngredientsTable from '@/components/IngredientsTable';
import StepByStepModal from '@/components/StepByStepModal';
import SaveButton from '@/components/SaveButton';
import CommentsSection from '@/components/CommentsSection';
import RatingSection from '@/components/RatingSection';
import AnalyticsTracker from '@/components/AnalyticsTracker';
import ToolsGrid from '@/components/ToolsGrid';

// Tipi di dato derivati dalla API /api/recipes/[id]
type RecipeDetail = {
  id: number;
  titolo: string;
  descrizione?: string;
  presentazione?: string;
  categoria?: string;
  difficolta?: string;
  porzioni?: number;
  tempo_preparazione?: number;
  tempo_cottura?: number;
  tempo_riposo?: number;
  autore?: string;
  immagine?: string;
  numero_ingredienti?: number;
  valutazione?: number;
  voti?: number;
  commenti?: number;
  foto?: number;
};

type Step = {
  id: number;
  numero_passaggio: number;
  descrizione: string;
  tempo_minuti?: number;
  immagine?: string;
};

type Ingredient = {
  id: number;
  nome: string;
  quantita?: number;
  unita_misura?: string;
};

type Tool = {
  id: number;
  nome: string;
  descrizione?: string;
  immagine?: string;
  prezzo?: number;
};

type Raccolta = {
  id: number;
  nome: string;
  categoria?: string;
};

type RecipeApiResponse = {
  recipe: RecipeDetail;
  steps: Step[];
  ingredients: Ingredient[];
  tools: Tool[];
};

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80';

function normalizeImagePath(img?: string): string {
  // Se l'immagine è mancante o vuota, restituisci un'immagine di fallback
  if (!img || img.trim() === '') return FALLBACK_IMG;
  // Normalizza il percorso dell'immagine rimuovendo "public/" e assicurandosi che inizi con "/"
  const cleaned = img.trim().replace(/\\/g, '/').replace(/^public\//, '');
  // Se è già un URL completo (es. in caso di immagini esterne), restituiscilo così com'è
  if (cleaned.startsWith('data:')) return cleaned;
  if (cleaned.startsWith('http')) return cleaned;
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}
// Funzione per formattare minuti in stringa leggibile
function formatMinutes(mins?: number): string {
  if (!mins || mins <= 0) return '0 min';
  const hours = Math.floor(mins / 60);
  // Se ci sono ore, mostra anche i minuti residui
  const rem = mins % 60;
  if (hours === 0) return `${rem} min`;
  if (rem === 0) return `${hours} h`;
  return `${hours} h ${rem} min`;
}
// Versione più verbosa per tempi lunghi (es. 1 ora e 30 minuti)
function formatMinutesVerbose(mins?: number): string {
  if (!mins || mins < 0) return 'N/D';
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'ora' : 'ore'}`);
  if (rem > 0) parts.push(`${rem} ${rem === 1 ? 'minuto' : 'minuti'}`);
  if (parts.length === 0) return '0 minuti';
  if (parts.length === 2) return `${parts[0]} e ${parts[1]}`;
  return parts[0];
}

async function getRecipeDetail(id: string): Promise<RecipeApiResponse | null> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/recipes/${id}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Errore nel recupero ricetta');
  return res.json();
}

async function getRecipeCollections(id: string): Promise<Raccolta[]> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const res = await fetch(`${baseUrl}/api/recipes/${id}/raccolte`, { cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [data, collections] = await Promise.all([
    getRecipeDetail(id),
    getRecipeCollections(id)
  ]);

  if (!data) {
    notFound();
  }

  const { recipe, steps, ingredients, tools } = data;
  const totalPrep = (recipe.tempo_preparazione || 0) + (recipe.tempo_cottura || 0) + (recipe.tempo_riposo || 0);
  const imageUrl = normalizeImagePath(recipe.immagine);

  const rating = Number(recipe.valutazione) || 0;
  const votes = Number(recipe.voti) || 0;
  const commentsCount = Number(recipe.commenti) || 0;
  const photosCount = Number(recipe.foto) || 0;
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating - fullStars >= 0.5;

  return (
    <div className="bg-white pb-16">
      <AnalyticsTracker type="recipe" id={recipe.id} />
      {/* Sezione titolo/intro sopra il video */}
      <div className="max-w-4xl mx-auto px-4 text-center space-y-4 mt-8">
        {recipe.categoria && (
          <p className="text-sm font-semibold tracking-wide uppercase text-[#d2332e]">{recipe.categoria}</p>
        )}
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 leading-tight">
          {recipe.titolo}
        </h1>
        {recipe.autore && (
          <p className="text-base md:text-lg text-slate-700 font-semibold">
            {recipe.autore}
          </p>
        )}
        {recipe.descrizione && (
          <p className="text-lg text-slate-700 leading-relaxed">
            {recipe.descrizione}
          </p>
        )}
        {/* Se la ricetta appartiene a raccolte, mostralo con badges*/}
        {collections && collections.length > 0 && (
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {collections.map((r) => (
              <span
                key={r.id}
                className="px-3 py-1 rounded-full bg-[#f6efc5] text-[#7a6b1c] text-xs font-semibold uppercase tracking-wide"
              >
                {r.nome}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 flex gap-6">
        {/* Toolbar verticale sinistra */}
        <aside className="hidden lg:flex flex-col items-center gap-4 relative pt-[700px] sticky top-28">
          <div className="absolute right-[-14px] top-0 bottom-0 border-l border-slate-200" aria-hidden />

          <SaveButton recipeId={recipe.id} />

          <IconButton icon={<Printer className="w-5 h-5" />} />
          <IconButton icon={<Facebook className="w-5 h-5" />} />
          <IconButton icon={<Clock4 className="w-5 h-5" />} />
          <IconButton icon={<X className="w-5 h-5" />} />
          <IconButton icon={<Mail className="w-5 h-5" />} />
        </aside>

        <div className="flex-1">
          {/* Hero immagine */}
          {/* Hero */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden mt-8">
            <div className="relative w-full h-80 md:h-[420px] bg-slate-100">
              <img src={imageUrl} alt={recipe.titolo} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 flex items-center justify-center">
                <button className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center text-[#d2332e] hover:scale-105 transition-transform" aria-label="Riproduci video ricetta">
                  ▶
                </button>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-4">
              {/* Blocco info: colonne a sinistra, rating/commenti/foto a destra */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-10 border-t border-b border-slate-200 py-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3 text-sm w-full">
                  {/* Utilizza i dati della ricetta per mostrare info come ingredienti, difficoltà, tempo totale*/}
                  <InfoRow label="Ingredienti" value={String(recipe.numero_ingredienti ?? ingredients.length ?? 0)} />
                  <InfoRow label="Facilità" value={recipe.difficolta || 'N/D'} />
                  <InfoRow label="Pronto in" value={formatMinutes(totalPrep)} />
                </div>

                <div className="flex flex-col items-start md:items-end gap-3 text-sm w-full md:w-auto">
                  <div className="flex items-center gap-2">
                    {/* Mostra valutazione media con stelle colorate, numero di voti e commenti */}
                    {[1,2,3,4,5].map((n) => {
                      const isFull = n <= fullStars;
                      const isHalf = !isFull && hasHalfStar && n === fullStars + 1;
                      const color = isFull ? 'text-[#d2332e] fill-[#d2332e]' : isHalf ? 'text-[#e9b3af] fill-[#e9b3af]' : 'text-slate-300';
                      return <Star key={n} className={`w-4 h-4 ${color}`} />;
                    })}
                    <span className="text-slate-400 font-medium">{votes} voti</span>
                    <span className="flex items-center gap-1 text-slate-800">
                      <MessageCircle className="w-4 h-4" /> {commentsCount}
                    </span>
                  </div>
                  

                </div>
              </div>
            </div>
          </div>

          
          {/* Se la ricetta ha una presentazione, mostralo in un blocco dedicato sotto l'immagine */}
          {recipe.presentazione && (
            <section className="mt-10 bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-3">Presentazione</h2>
              <p className="text-slate-700 leading-relaxed text-sm md:text-base whitespace-pre-line">
                {recipe.presentazione}
              </p>
            </section>
          )}

          {/* Sezione tempi */}
          <section className="mt-6 bg-white rounded-xl shadow-sm p-6 border border-slate-200">
          <div className="flex items-start gap-6">
            <div className="flex-shrink-0 w-12 h-12 rounded-full border border-slate-300 flex items-center justify-center text-slate-700">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              <div className="flex flex-col gap-1 py-2 md:py-0 md:pl-6">
                <span className="text-xs uppercase tracking-wide text-slate-500">Preparazione</span>
                <span className="text-base font-semibold text-slate-900">{formatMinutesVerbose(recipe.tempo_preparazione)}</span>
              </div>
              <div className="flex flex-col gap-1 py-2 md:py-0 md:pl-6">
                <span className="text-xs uppercase tracking-wide text-slate-500">Cottura</span>
                <span className="text-base font-semibold text-slate-900">{formatMinutesVerbose(recipe.tempo_cottura)}</span>
              </div>
              <div className="flex flex-col gap-1 py-2 md:py-0 md:pl-6">
                <span className="text-xs uppercase tracking-wide text-slate-500">Tempo totale</span>
                <span className="text-base font-semibold text-slate-900">{formatMinutesVerbose(totalPrep)}</span>
              </div>
            </div>
          </div>
        </section>

          {/* Promo libro */}
          <section className="mt-8 rounded-2xl overflow-hidden shadow-sm bg-[#b58ac0] text-white">
          <div className="flex flex-col md:flex-row md:items-center gap-6 p-6 md:p-8">
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <img
                src="/bannerPromozionali/copertina-libro-2025.jpg"
                alt="Copertina libro La mia cucina per tutti"
                className="w-44 md:w-52 h-auto rounded-lg shadow-lg object-cover"
                loading="lazy"
              />
            </div>
            <div className="flex-1 space-y-3">
              <p className="text-sm font-semibold uppercase tracking-wide text-white/80">Benedetta Rossi</p>
              <h3 className="text-3xl md:text-4xl font-bold leading-tight">La mia cucina per tutti</h3>
              <p className="text-lg text-white/90">Oltre 150 ricette facili e gustose per ogni esigenza</p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button className="px-5 py-3 bg-white text-[#8a5aa6] font-semibold rounded-md shadow hover:bg-white/90 transition">
                  Acquista qui
                </button>
                <button className="px-5 py-3 bg-white/10 text-white font-semibold rounded-md border border-white/30 hover:bg-white/15 transition flex items-center gap-2">
                  Guarda tutti i miei libri
                  <span aria-hidden>›</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Contenuto principale */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <IngredientsTable ingredients={ingredients} baseServings={recipe.porzioni} />
{/* Se ci sono strumenti associati alla ricetta, mostralo in una sezione dedicata sotto gli ingredienti */}
            {tools && tools.length > 0 && (
              <ToolsGrid tools={tools} />
            )}

            <section className="bg-white rounded-xl shadow-sm p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Procedimento</h2>
                <StepByStepModal
                  ingredients={ingredients}
                  steps={steps}
                  recipeTitle={recipe.titolo}
                  baseServings={recipe.porzioni}
                />
              </div>
              {steps.length === 0 && (
                <p className="text-sm text-slate-500">Non sono stati aggiunti passaggi per questa ricetta.</p>
              )}
              <div className="space-y-6">
                {steps.map((step) => (
                  <div key={step.id} className="flex gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#d2332e] text-white flex items-center justify-center font-semibold">
                      {step.numero_passaggio}
                    </div>
                    <div className="flex-1 space-y-2">
                      <p className="text-slate-800 leading-relaxed text-sm md:text-base">{step.descrizione}</p>
                      {step.tempo_minuti && (
                        <p className="text-xs text-slate-500">Tempo: {formatMinutes(step.tempo_minuti)}</p>
                      )}
                      {step.immagine && (
                        <div className="relative w-full h-56 bg-slate-100 rounded-lg overflow-hidden">
                          <img
                            src={normalizeImagePath(step.immagine)}
                            alt={`Passaggio ${step.numero_passaggio}`}
                            className="absolute inset-0 w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Note finali */}
            {recipe.descrizione && (
              <section className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Note</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{recipe.descrizione}</p>
              </section>
            )}

            {/* Sezione Commenti */}
            <CommentsSection recipeId={recipe.id} />

            {/* Sezione Valutazioni */}
            <RatingSection recipeId={recipe.id} />
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-slate-200 pb-2 w-10/12 sm:w-9/12 md:w-8/12">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="text-base text-slate-900 mt-0.5">{value}</p>
    </div>
  );
}

function IconButton({ icon }: { icon: ReactNode }) {
  return (
    <button className="w-10 h-10 flex items-center justify-center rounded-md border border-slate-200 text-slate-600 bg-white hover:border-[#d2332e] hover:text-[#d2332e] transition-colors shadow-sm">
      {icon}
    </button>
  );
}
