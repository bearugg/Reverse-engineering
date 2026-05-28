import Link from 'next/link';
import db from '@/lib/db';

//Ricetta del mese: seleziona la ricetta più visualizzata nell'ultimo mese, con fallback alla ricetta più recente se non ci sono visualizzazioni; mostra titolo, immagine, tempo totale e numero di ingredienti; mostra anche fino a 3 immagini dei passaggi se disponibili

type TopRecipe = {
  id: number;
  titolo: string;
  immagine?: string | null;
  tempo_totale?: number | null;
  numero_ingredienti?: number | null;
};

type StepPreview = {
  numero_passaggio: number;
  immagine?: string | null;
};

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80';

// Funzione per normalizzare i percorsi delle immagini
function normalizeImagePath(img?: string | null): string {
  if (!img || img.trim() === '') return FALLBACK_IMG;
  const cleaned = img.trim().replace(/\\/g, '/').replace(/^public\//, '');
  if (cleaned.startsWith('data:')) return cleaned;
  if (cleaned.startsWith('http')) return cleaned;
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

// Funzione per formattare i minuti in un formato più leggibile (es. "1h 30m" o "45 minuti")
function formatMinutes(mins?: number | null): string {
  if (!mins || mins <= 0) return '0 minuti';
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hours === 0) return `${rem} minuti`;
  return `${hours}h ${rem}m`;
}

// Funzione per ottenere la ricetta più visualizzata del mese, con fallback alla ricetta più recente se non ci sono visualizzazioni
async function getTopRecipeOfMonth() {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

  const topRecipe = db.prepare(`
    SELECT
      r.id,
      r.titolo,
      r.immagine,
      COALESCE(r.tempo_preparazione, 0) +
      COALESCE(r.tempo_cottura, 0) +
      COALESCE(r.tempo_riposo, 0) AS tempo_totale,
      COALESCE(r.numero_ingredienti, (
        SELECT COUNT(*) FROM ingredienti i WHERE i.id_ricetta = r.id
      ), 0) AS numero_ingredienti,
      COUNT(v.id) AS views
    FROM ricette r
    LEFT JOIN ricette_visualizzazioni v
      ON v.id_ricetta = r.id AND v.created_at >= ?
    GROUP BY r.id
    ORDER BY views DESC, r.created_at DESC
    LIMIT 1
  `).get(startOfMonth) as (TopRecipe & { views: number }) | undefined;  //Di che tipo è il risultato di questa query

  // Se non ci sono ricette con visualizzazioni, prende la ricetta più recente come fallback (utlima creata)
  const fallbackRecipe = db.prepare(`
    SELECT
      r.id,
      r.titolo,
      r.immagine,
      COALESCE(r.tempo_preparazione, 0) +
      COALESCE(r.tempo_cottura, 0) +
      COALESCE(r.tempo_riposo, 0) AS tempo_totale,
      COALESCE(r.numero_ingredienti, (
        SELECT COUNT(*) FROM ingredienti i WHERE i.id_ricetta = r.id
      ), 0) AS numero_ingredienti
    FROM ricette r
    ORDER BY r.created_at DESC
    LIMIT 1
  `).get() as TopRecipe | undefined;

  // Se non ci sono ricette nel database, restituisce null
  const recipe = topRecipe || fallbackRecipe;
  if (!recipe) return null;

  const steps = db.prepare(`
    SELECT numero_passaggio, immagine
    FROM passaggi
    WHERE id_ricetta = ?
    ORDER BY numero_passaggio ASC
  `).all(recipe.id) as StepPreview[];

  return { recipe, steps };
}

export default async function CtaBanner() {
  const data = await getTopRecipeOfMonth();

  if (!data) return null;

  const { recipe, steps } = data;
  // Prende fino a 3 immagini dei passaggi se disponibili, per mostrarle come anteprima 
  const stepImages = steps.filter((step) => step.immagine).slice(0, 3);

  return (
    <section className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-heading font-bold text-slate-900">
          La ricetta passo-passo del mese
        </h2>
        <p className="text-sm md:text-base text-slate-600">
          Piatti e ricette originali e gustosissime per rallegrare la vostra tavola ogni giorno
        </p>
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8">
        <Link
          href={`/ricette/${recipe.id}`}
          className="relative w-full lg:w-[520px] aspect-[4/3] rounded-2xl overflow-hidden shadow-card group"
        >
          <img
            src={normalizeImagePath(recipe.immagine)}
            alt={recipe.titolo}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h3 className="text-xl md:text-2xl font-heading font-bold">
              {recipe.titolo}
            </h3>
            <p className="text-xs md:text-sm text-white/90">
              {formatMinutes(recipe.tempo_totale)}, {recipe.numero_ingredienti ?? 0} ingredienti
            </p>
          </div>
        </Link>

        {/*Se ci sono immagini dei passaggi, le mostra in una griglia a destra dell'immagine principale, con un numero che indica l'ordine del passo*/}
        <div className="flex items-start gap-4">
          {stepImages.length > 0 ? (
            stepImages.map((step, index) => (
              <div
                key={`${recipe.id}-step-${step.numero_passaggio}`}
                className="relative w-24 h-32 md:w-28 md:h-36 rounded-2xl overflow-hidden shadow-card bg-slate-100"
              >
                <img
                  src={normalizeImagePath(step.immagine || '')}
                  alt={`Passo ${step.numero_passaggio}`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white/95 border border-slate-200 text-slate-500 text-sm font-semibold flex items-center justify-center">
                  {index + 1}
                </span>
              </div>
            ))
          ) : (
            <div className="text-sm text-slate-500">
              Nessuna foto dei passaggi disponibile
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
