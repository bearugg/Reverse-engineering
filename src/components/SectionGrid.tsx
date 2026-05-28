'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import RecipeCard, { Recipe } from './RecipeCard';

export type SectionGridProps = {
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  categoryId?: number;
  recipes: Recipe[];
};

/**
 * Freccia di navigazione sinistra
 */
function ChevronLeft() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M15 19l-7-7 7-7" />
    </svg>
  );
}

/**
 * Freccia di navigazione destra
 */
function ChevronRight() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function SectionGrid({ title, subtitle, ctaLabel, categoryId, recipes }: SectionGridProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  /**
   * Aggiorna il progresso della barra di scorrimento
   */
  const handleScroll = () => {
    // Se il riferimento al container non è disponibile, esci dalla funzione
    if (!scrollContainerRef.current) return;

    // Ottieni le dimensioni e la posizione dello scroll
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    
    // Calcola la percentuale di scorrimento (0-100)
    const progress = scrollWidth === clientWidth ? 100 : (scrollLeft / (scrollWidth - clientWidth)) * 100;
    setScrollProgress(Math.min(progress, 100));
  };

  /**
   * Scorre il carousel a sinistra
   */
  const scrollLeftHandler = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  /**
   * Scorre il carousel a destra
   */
  const scrollRightHandler = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  return (
    <section className="space-y-4 md:space-y-6">
      {/* HEADER SEZIONE - Titolo e CTA */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="section-title text-2xl md:text-3xl lg:text-4xl">{title}</h2>
          {subtitle && <p className="text-muted text-xs md:text-sm mt-1">{subtitle}</p>}
        </div>
        {ctaLabel && categoryId && (
          <Link href={`/categorie/${categoryId}`} className="text-[#d2332e] text-xs md:text-sm font-semibold hover:underline whitespace-nowrap">
            {ctaLabel} →
          </Link>
        )}
      </div>

      {/* CAROUSEL RICETTE */}
      <div className="space-y-3">
        {/* Container scrollabile orizzontalmente */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="
            /* Contenitore carousel */
            flex gap-3 md:gap-4
            overflow-x-auto
            scroll-smooth
            scrollbar-hide
            pb-2
          "
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {/* CSS per nascondere scrollbar su Chrome/Safari */}
          <style>{`
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
          `}</style>

          {/* Ricette - flex-shrink-0 per mantenere larghezza fissa */}
          {recipes.map((recipe) => (
            <Link
              key={recipe.id ?? recipe.title}
              href={recipe.id ? `/ricette/${recipe.id}` : '#'}
              className="
                /* Card ricetta nel carousel */
                flex-shrink-0
                w-full sm:w-80 md:w-96
                hover:-translate-y-0.5
                transition-transform
              "
            >
              <RecipeCard {...recipe} />
            </Link>
          ))}
        </div>

        {/* BARRA DI PROGRESSO + FRECCE DI NAVIGAZIONE */}
        <div className="flex items-center gap-4">
          {/* Bottone freccia sinistra */}
          <button
            onClick={scrollLeftHandler}
            className="
              /* Stile freccia sinistra */
              flex-shrink-0
              w-8 h-8 md:w-10 md:h-10
              rounded-full
              border border-slate-300
              hover:border-[#d2332e]
              text-slate-600
              hover:text-[#d2332e]
              flex items-center justify-center
              transition-colors
            "
            aria-label="Scorri ricette a sinistra"
          >
            <ChevronLeft />
          </button>

          {/* BARRA DI PROGRESSO SCORRIMENTO */}
          <div
            className="
              /* Sfondo grigio barra */
              flex-1
              h-1.5
              bg-slate-200
              rounded-full
              overflow-hidden
            "
          >
            {/* Barra rossa che indica il progresso */}
            <div
              className="
                /* Riempimento rosso dinamico */
                h-full
                bg-[#d2332e]
                transition-all duration-300
                rounded-full
              "
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          {/* Bottone freccia destra */}
          <button
            onClick={scrollRightHandler}
            className="
              /* Stile freccia destra */
              flex-shrink-0
              w-8 h-8 md:w-10 md:h-10
              rounded-full
              border border-slate-300
              hover:border-[#d2332e]
              text-slate-600
              hover:text-[#d2332e]
              flex items-center justify-center
              transition-colors
            "
            aria-label="Scorri ricette a destra"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
