import { SectionGridProps } from '../components/SectionGrid';

const baseImage = (seed: number) =>
  `https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=${seed}&q=80`;

export const sections: SectionGridProps[] = [
  {
    title: 'Le ultime ricette',
    subtitle: 'Nuove idee facili, veloci e alla portata di tutti',
    ctaLabel: 'Scopri tutte le ricette',
    recipes: [
      {
        title: 'Ciambella salata broccoli e salsiccia',
        time: '1 ora',
        difficulty: 'Facile',
        image: baseImage(500),
        label: 'Nuova',
        category: 'Antipasti',
        author: 'Benedetta Rossi',
        ingredients: 10,
        rating: 3.7,
        comments: 54
      },
      {
        title: 'Scarola alla napoletana',
        time: '40 minuti',
        difficulty: 'Facile',
        image: baseImage(501),
        category: 'Contorni',
        author: 'Buon\'idea',
        ingredients: 8,
        rating: 4.5,
        comments: 12
      },
      {
        title: 'Gnocchi di carote',
        time: '40 minuti',
        difficulty: 'Media',
        image: baseImage(502),
        category: 'Primi piatti',
        author: 'Buon\'idea',
        ingredients: 5,
        rating: 4.29,
        comments: 1
      },
      {
        title: 'Focaccine di filanti in padella',
        time: '26 minuti',
        difficulty: 'Facile',
        image: baseImage(503),
        category: 'Antipasti',
        author: 'Benedetta Rossi',
        ingredients: 7,
        rating: 4.2,
        comments: 8
      }
    ]
  },
  {
    title: 'Colazione dolci e biscotti',
    ctaLabel: 'Vedi tutte le colazioni',
    recipes: [
      {
        title: 'Torta paradiso soffice',
        time: '50 min',
        difficulty: 'Facile',
        image: baseImage(504),
        category: 'Dolci',
        author: 'Benedetta Rossi',
        ingredients: 9,
        rating: 4.6,
        comments: 23
      },
      {
        title: 'Biscotti al burro veloci',
        time: '25 min',
        difficulty: 'Facile',
        image: baseImage(505),
        label: 'Video',
        category: 'Dolci',
        author: 'Benedetta Rossi',
        ingredients: 6,
        rating: 4.8,
        comments: 45
      },
      {
        title: 'Ciambellone marmorizzato',
        time: '55 min',
        difficulty: 'Media',
        image: baseImage(506),
        category: 'Dolci',
        author: 'Buon\'idea',
        ingredients: 11,
        rating: 4.3,
        comments: 18
      },
      {
        title: 'Cornetti sfogliati facili',
        time: '1h 20',
        difficulty: 'Impegnativa',
        image: baseImage(507),
        category: 'Dolci',
        author: 'Benedetta Rossi',
        ingredients: 8,
        rating: 4.7,
        comments: 67
      }
    ]
  },
  {
    title: 'Piatti veloci',
    ctaLabel: 'Scopri altre idee',
    recipes: [
      {
        title: 'Pasta panna e speck cremosa',
        time: '20 min',
        difficulty: 'Facile',
        image: baseImage(508),
        label: 'Top',
        category: 'Primi piatti',
        author: 'Benedetta Rossi',
        ingredients: 5,
        rating: 4.9,
        comments: 102
      },
      {
        title: 'Uova e zucchine in padella',
        time: '15 min',
        difficulty: 'Facile',
        image: baseImage(509),
        category: 'Secondi',
        author: 'Buon\'idea',
        ingredients: 4,
        rating: 4.4,
        comments: 7
      },
      {
        title: 'Cotoletta alla milanese',
        time: '30 min',
        difficulty: 'Facile',
        image: baseImage(510),
        category: 'Secondi',
        author: 'Benedetta Rossi',
        ingredients: 7,
        rating: 4.6,
        comments: 34
      },
      {
        title: 'Panino con pollo croccante',
        time: '18 min',
        difficulty: 'Facile',
        image: baseImage(511),
        category: 'Contorni',
        author: 'Buon\'idea',
        ingredients: 6,
        rating: 4.5,
        comments: 19
      }
    ]
  },
  {
    title: 'Ricette per bambini',
    ctaLabel: 'Guarda tutte le proposte',
    recipes: [
      {
        title: 'Polpette morbide al sugo',
        time: '35 min',
        difficulty: 'Facile',
        image: baseImage(512),
        category: 'Secondi',
        author: 'Benedetta Rossi',
        ingredients: 8,
        rating: 4.7,
        comments: 89
      },
      {
        title: 'Pasta al pomodoro furba',
        time: '18 min',
        difficulty: 'Facile',
        image: baseImage(513),
        category: 'Primi piatti',
        author: 'Benedetta Rossi',
        ingredients: 4,
        rating: 4.8,
        comments: 56
      },
      {
        title: 'Plumcake bicolore merenda',
        time: '45 min',
        difficulty: 'Facile',
        image: baseImage(514),
        category: 'Dolci',
        author: 'Buon\'idea',
        ingredients: 10,
        rating: 4.5,
        comments: 42
      },
      {
        title: 'Bastoncini di pesce al forno',
        time: '25 min',
        difficulty: 'Facile',
        image: baseImage(515),
        category: 'Secondi',
        author: 'Benedetta Rossi',
        ingredients: 6,
        rating: 4.4,
        comments: 28
      }
    ]
  }
];
