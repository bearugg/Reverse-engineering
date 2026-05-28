'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Category {
  id: number;
  nome: string;
  descrizione?: string;
}

// Mapping di emoji per le categorie
const emojiMap: { [key: string]: string } = {
  'Antipasti': '🥟',
  'Antipasto': '🥟',
  'Primi piatti': '🍝',
  'Primi': '🍝',
  'Secondi': '🍖',
  'Secondi piatti': '🍖',
  'Contorni': '🥗',
  'Lievitati': '🥖',
  'Dolci': '🍰',
  'Marmellate e conserve': '🍓',
  'Da bere': '🥤',
  'Bevande': '🥤',
  'Piatti unici': '🍲',
  'Preparazioni di base': '🥚',
};

/**
 * CategoriesSection Component
 * Carica le categorie dal database e le visualizza dinamicamente
 */
export default function CategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Errore nel caricamento categorie:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Funzione per ottenere l'emoji corrispondente alla categoria
  const getEmojiForCategory = (categoryName: string) => {
    return emojiMap[categoryName] || '🍴';
  };

  if (isLoading) {
    return (
      <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-slate-50 py-4 md:py-6">
        <div className="max-w-7xl mx-auto px-3 md:px-6 lg:px-8">
          <div className="text-center text-slate-500">Caricamento categorie...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] bg-slate-50 py-4 md:py-6">
      {/* Container centrato con max-width per contenuto */}
      <div className="max-w-7xl mx-auto px-3 md:px-6 lg:px-8">
        {/* Layout: griglia categorie + banner a destra */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 lg:gap-8">
          {/* GRIGLIA CATEGORIE */}
          <div className="flex-1 w-full">
            {categories.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                Nessuna categoria disponibile
              </div>
            ) : (
              <div
                className="
                  grid
                  grid-cols-2 md:grid-cols-5
                  gap-x-4 gap-y-4 md:gap-x-8 md:gap-y-6
                "
              >
                {categories.map((category) => {
                  const emoji = getEmojiForCategory(category.nome);
                  return (
                    <Link
                      key={category.id}
                      href={`/categorie/${category.id}`}
                      className="
                        flex flex-col items-center text-center
                        transition-transform duration-200
                        hover:scale-105
                      "
                    >
                      {/* Cerchio bianco con emoji */}
                      <div
                        className="
                          w-12 md:w-16
                          h-12 md:h-16
                          rounded-full
                          bg-white
                          shadow-sm
                          flex items-center justify-center
                          mb-2
                          transition-shadow duration-200
                          hover:shadow-md
                        "
                      >
                        <span className="text-2xl md:text-3xl">
                          {emoji}
                        </span>
                      </div>

                      {/* Label categoria */}
                      <p
                        className="
                          text-xs md:text-sm
                          font-semibold
                          text-slate-800
                          line-clamp-2
                        "
                      >
                        {category.nome}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* BANNER PROMOZIONALE */}
          <div className="flex-shrink-0 w-full lg:w-auto">
            <Image
              src="/bannerPromozionali/promo1.png"
              alt="Banner promozionale"
              width={300}
              height={200}
              className="
                w-full lg:w-[280px] xl:w-[320px]
                h-auto
                object-cover
                rounded-lg
                shadow-sm
              "
            />
          </div>
        </div>
      </div>
    </section>
  );
}
