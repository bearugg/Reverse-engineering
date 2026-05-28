'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

type HeroSlide = {
  id: number;
  image: string;
  title: string;
  category?: string;
  author?: string;
};

//
function ChevronLeft() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Funzione per normalizzare l'immagine
  const fallbackImage = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80';
  
  const normalizeImage = (img?: string) => {
    if (!img || img.trim() === '') return fallbackImage;
    const trimmed = img.trim().replace(/\\/g, '/'); // normalizza backslash windows
    // Supporta immagini base64
    if (trimmed.startsWith('data:')) return trimmed;
    const cleaned = trimmed.replace(/^public\//, '');
    if (cleaned.startsWith('http')) return cleaned;
    return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  };

  // Carica le ultime 5 ricette dal DB
  useEffect(() => {
    const loadSlides = async () => {
      try {
        setIsLoading(true);
        const res = await fetch('/api/recipes', { cache: 'no-store' });
        if (!res.ok) {
          setSlides([]);
          return;
        }
        const data = await res.json();
        
        // Prendi le ultime 5 ricette (o meno se non ce ne sono 5)
        const latestRecipes = data.slice(0, 5);
        
        //crea un oggetto heroSlide per ogni ricetta e normalizza l'immagine 
        const mapped: HeroSlide[] = latestRecipes.map((r: any, idx: number) => {
          const normalizedImg = normalizeImage(r.immagine);
          return {
            id: r.id ?? idx, //Id dell'ultima ricetta 
            image: normalizedImg, // Sempre una URL valida grazie alla fallback
            title: r.titolo || 'Ricetta senza titolo',
            category: r.categoria || 'Ricetta',
            author: r.autore || 'Redazione'
          };
        });
        
        setSlides(mapped);
        setCurrentSlide(0); // Torna alla prima slide quando carichi nuove ricette
      } catch (err) {
        console.error('Errore nel caricamento delle slide hero', err);
        setSlides([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadSlides();
  }, []);

  // Autoplay ogni 5 secondi
  useEffect(() => {
    if (!isAutoPlaying) return; // Se l’autoplay è disattivato, l’intervallo viene rimosso per evitare memory leak.

    // Crea un intervallo per cambiare slide ogni 5 secondi
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length); //Se è l'ultima slide torna alla prima
    }, 5000);

    // Pulisce l’intervallo quando il componente viene smontato o quando isAutoPlaying cambia
    return () => clearInterval(interval);
  }, [isAutoPlaying, slides.length]);

  // Funzioni di navigazione

  //Precedente
  const goToPrevious = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsAutoPlaying(false);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length); // Se è la prima slide torna all'ultima
  };

  //Successiva  
  const goToNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsAutoPlaying(false);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const slide = slides[currentSlide];

  // Se non ci sono ricette o slide non valida, mostra messaggio
  if (isLoading) {
    return (
      <div className="relative">
        <section className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden rounded-lg md:rounded-2xl bg-slate-100 shadow-lg flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-[#d2332e]"></div>
            <p className="mt-3 text-slate-600">Caricamento ricette...</p>
          </div>
        </section>
      </div>
    );
  }

  if (slides.length === 0 || !slide) {
    return (
      <div className="relative">
        <section className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden rounded-lg md:rounded-2xl bg-slate-100 shadow-lg flex items-center justify-center">
          <div className="text-center px-4">
            <p className="text-xl md:text-2xl font-bold text-slate-900">Nessuna ricetta disponibile</p>
            <p className="text-slate-600 mt-2">Le ricette caricate dall'admin appariranno qui</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="relative">
      <Link href={`/ricette/${slide.id}`} className="block">
        <section className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden rounded-lg md:rounded-2xl bg-slate-100 shadow-lg cursor-pointer hover:shadow-xl transition-shadow">
          {/* Immagine corrente */}
          <div className="absolute inset-0">
            <img
              src={normalizeImage(slide.image)}
              alt={slide.title} //titolo dell'immagine
              className="w-full h-full object-cover absolute inset-0"
              loading="eager"
              onError={(e) => {
                // Se l'immagine fallisce, usa la fallback
                (e.target as HTMLImageElement).src = fallbackImage;
              }}
            />
            {/* Overlay scuro per leggibilità */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          </div>

        {/* Contenuto in basso con testo */}
        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center text-center px-4 md:px-8 pb-8 md:pb-12">
          {/* Tag categoria */}
          {slide.category && (
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/90 text-slate-800 text-sm md:text-base font-semibold mb-4">
              {slide.category}
            </span>
          )}

          {/* Titolo principale */}
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight max-w-4xl drop-shadow-2xl">
            {slide.title}
          </h1>

          {/* Autore con avatar */}
          {slide.author && (
            <div className="flex items-center gap-3 mt-6">
              <span className="text-white text-base md:text-lg font-semibold drop-shadow-md">
                Autore: {slide.author}
              </span>
            </div>
          )}
        </div>
      </section>
      </Link>

      {/* Frecce di navigazione sotto l'immagine - mostra solo se ci sono più slide */}
      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            onClick={(e) => goToPrevious(e)}
            className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-md transition-all border border-slate-200"
            aria-label="Slide precedente"
          >
            <ChevronLeft />
          </button>

          <button
            onClick={(e) => goToNext(e)}
            className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-md transition-all border border-slate-200"
            aria-label="Slide successiva"
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
