import CtaBanner from '../components/CtaBanner';
import CategoriesSection from '../components/CategoriesSection';
import Hero from '../components/Hero';
import QuickLinksBar from '../components/QuickLinksBar';
import SectionGrid from '../components/SectionGrid';
import { Recipe } from '../components/RecipeCard';
import db from '@/lib/db';

// Normalizza il percorso immagine per Next.js
function normalizeImagePath(img?: string): string {
  const fallback = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80';
  if (!img || img.trim() === '') return fallback;
  const trimmed = img.trim().replace(/\\/g, '/'); // normalizza backslash
  // Supporta immagini base64
  if (trimmed.startsWith('data:')) return trimmed;
  const cleaned = trimmed.replace(/^public\//, '');
  if (cleaned.startsWith('http')) return cleaned;
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

// Funzione per convertire i dati del database nel formato Recipe
function mapDbRecipeToRecipe(dbRecipe: any): Recipe {
  return {
    id: dbRecipe.id,
    title: dbRecipe.titolo,
    time: dbRecipe.tempo_totale ? `${dbRecipe.tempo_totale} min` : undefined,
    difficulty: dbRecipe.difficolta || 'Facile',
    image: normalizeImagePath(dbRecipe.immagine),
    category: dbRecipe.categoria,
    author: dbRecipe.autore,
    ingredients: dbRecipe.numero_ingredienti ?? 0,
    rating: dbRecipe.rating ? parseFloat(dbRecipe.rating) : 0,
    comments: dbRecipe.commenti ?? 0,
    id_categoria: dbRecipe.id_categoria
  };
}

async function getRecipes() {
  try {
    const recipes = db.prepare(`
      SELECT
        r.id,
        r.titolo,
        r.difficolta,
        r.porzioni,
        r.presentazione,
        COALESCE(r.tempo_preparazione, 0) +
        COALESCE(r.tempo_cottura, 0) +
        COALESCE(r.tempo_riposo, 0) AS tempo_totale,
        COALESCE(r.numero_ingredienti, (
          SELECT COUNT(*) FROM ingredienti i WHERE i.id_ricetta = r.id
        ), 0) AS numero_ingredienti,
        c.nome AS categoria,
        r.id_categoria,
        r.autore,
        r.immagine,
        r.created_at,
        (SELECT COUNT(*) FROM commenti WHERE id_ricetta = r.id AND deleted_at IS NULL) AS commenti,
        (SELECT AVG(voto) FROM valutazioni WHERE id_ricetta = r.id) AS rating
      FROM ricette r
      LEFT JOIN categorie c ON r.id_categoria = c.id
      ORDER BY r.created_at DESC
    `).all();
    return recipes.map(mapDbRecipeToRecipe);
  } catch (error) {
    console.error('Errore nel caricamento delle ricette:', error);
    return [];
  }
}

export default async function HomePage() {
  const allRecipes = await getRecipes();
  
  // Raggruppa le ricette per categoria
  const recipesByCategory: { [key: string]: Recipe[] } = {};
  allRecipes.forEach((recipe: Recipe) => {
    const category: string = recipe.category || 'Altro';
    if (!recipesByCategory[category]) {
      // Se la categoria non esiste ancora, inizializza l'array
      recipesByCategory[category] = [];
    }
    // Aggiungi la ricetta alla categoria
    recipesByCategory[category].push(recipe);
  });

  // Ottieni gli ID delle categorie dal database
  const categoriesFromDb = db.prepare('SELECT id, nome FROM categorie').all() as Array<{ id: number; nome: string }>;
  const categoryMap = new Map(categoriesFromDb.map(c => [c.nome, c.id]));
  
  //Costruisce le sezioni: prima "ultime ricette" (8), poi una sezione per
  //ogni categoria con max 4 ricette; esclude sezioni vuote

  const sections = [
    {
      title: 'Le ultime ricette',
      subtitle: 'Nuove idee facili, veloci e alla portata di tutti',
      ctaLabel: 'Scopri tutte le ricette',
      recipes: allRecipes.slice(-8).reverse() // Ultime 8 ricette (più recenti prima)
    },
    ...Object.entries(recipesByCategory)
      .filter(([category, recipes]) => recipes.length > 0)
      .map(([category, recipes]) => ({
        title: category,
        ctaLabel: `Vedi tutte le ${category.toLowerCase()}`,
        categoryId: categoryMap.get(category),
        recipes: recipes.slice(0, 4)
      }))
      //Esclude sezioni vuote
  ].filter(section => section.recipes.length > 0);

  return (
    <div className="space-y-12">
      <Hero />

      {/* Quick links bar - pill buttons sotto hero */}
      <QuickLinksBar />

      {/* Sezione categorie ricette */}
      <CategoriesSection />

      {/* Sezioni di ricette */}
      <div className="space-y-12">
        {sections.map((section, index) => (
          <div key={section.title} className="space-y-12">
            <SectionGrid {...section} />

            {index < sections.length - 1 && (
              <div className="w-full rounded-2xl border border-slate-200 bg-slate-100 py-10 text-center text-sm font-semibold uppercase tracking-widest text-slate-500">
                Pubblicità
              </div>
            )}
          </div>
        ))}
      </div>

      <CtaBanner />
    </div>
  );
}
