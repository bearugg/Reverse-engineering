'use client';
//menù hamburger per mobile
//questo componente fa: - mostra un menu a comparsa (slide-in) da destra quando isOpen è trueù
// - contiene un menu principale con 3 voci (Ricette, Raccolte, Idee e Consigli) che a loro volta hanno sottomenu dinamici basati su dati fetchati da API
// - mostra link rapidi, canale WhatsApp, partner, social e info
// - se l'utente è loggato mostra link a "Il tuo account", "Ricette salvate", "Taccuino" e "Log out", altrimenti mostra "Accedi/Registrati" che apre il LoginModal
// - chiude il menu quando si clicca fuori o su un link
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaWhatsapp, FaFacebookF, FaInstagram, FaYoutube, FaPinterestP, FaTelegramPlane } from 'react-icons/fa';
import { FiHeart, FiUser, FiBookOpen, FiLogOut } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import LoginModal from './LoginModal';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  initialPanel?: string | null;
}

interface Category {
  id: number;
  nome: string;
}

interface Raccolta {
  id: number;
  nome: string;
  descrizione?: string;
  id_raccolta_padre: number | null;
  raccolte?: Raccolta[];
}

// Icone SVG per le frecce di navigazione nei menu
function ChevronRight({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

function ChevronDown({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function ChevronUp({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M18 15l-6-6-6 6" />
    </svg>
  );
}

export default function MobileMenu({ isOpen, onClose, initialPanel }: MobileMenuProps) {
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [raccolte, setRaccolte] = useState<Raccolta[]>([]);
  // Importa user, logout e openLoginModal dal contesto di autenticazione
  const { user, logout, openLoginModal } = useAuth();
  // Hook per la navigazione
  const router = useRouter();

  useEffect(() => {
    fetchCategories();
    fetchRaccolte();
  }, []);

  // Ricarica le raccolte ogni volta che il menu si apre
  useEffect(() => {
    if (isOpen) {
      fetchRaccolte();
    }
  }, [isOpen]);

  // Quando il menu si apre, se è stato passato un initialPanel, impostalo come pannello attivo
  useEffect(() => {
    if (isOpen && initialPanel) {
      setActivePanel(initialPanel);
    }
  }, [isOpen, initialPanel]);

  useEffect(() => {
    if (!isOpen) {
      setActivePanel(null);
    }
  }, [isOpen]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Errore nel caricamento categorie:', error);
    }
  };

  const fetchRaccolte = async () => {
    try {
      const response = await fetch('/api/raccolte');
      const data = await response.json();
      setRaccolte(data);
    } catch (error) {
      console.error('Errore nel caricamento raccolte:', error);
    }
  };

  const mainMenu = [
    {
      label: 'Ricette',
      hasSubmenu: true
    },
    {
      label: 'Raccolte',
      hasSubmenu: true
    },
    {
      label: 'Idee e Consigli',
      hasSubmenu: true
    }
  ];

  // Handler per i link che richiedono autenticazione
  const handleProtectedLink = (e: React.MouseEvent, href: string) => {
    if (!user) {
      e.preventDefault();
      openLoginModal();
    } else {
      onClose();
    }
  };

  const quickLinks = [
    { label: 'Friggitrice ad aria', href: '#' },
    { label: 'SuperBenny', href: '#' },
    { label: 'I nostri autori', href: '#' },
    { label: 'App ufficiale per Smartphone', href: '#' },
    { label: 'I menù della domenica', href: '#' },
    { label: 'Le ricette viste in TV', href: '#' },
    { label: 'Shop di Benedetta', href: '/shop' },
    { label: 'I miei libri', href: '#' }
  ];

  // Genera dinamicamente i menu items delle raccolte principali
  const getRaccoltePanelItems = () => {
    // Filtra solo le raccolte principali (quelle senza padre)
    const raccoltePrincipali = raccolte.filter(r => r.id_raccolta_padre === null);
    
    return raccoltePrincipali.map(raccolta => {
      // Verifica se questa raccolta principale ha sottoraccolte
      const haSottoraccolte = raccolte.some(r => r.id_raccolta_padre === raccolta.id);
      
      return {
        label: raccolta.nome,
        hasSubmenu: haSottoraccolte // Solo se ha effettivamente sottoraccolte
      };
    });
  };

  const ideePanelItems = [
    { label: 'Casa', hasSubmenu: false },
    { label: 'Cucina', hasSubmenu: false },
    { label: 'Persona', hasSubmenu: false },
    { label: 'Pollice verde', hasSubmenu: false },
    { label: 'Idee all\'aperto', hasSubmenu: false },
    { label: 'Tutti i consigli furbi', hasSubmenu: false }
  ];

  // Determina quali sono i panel items da mostrare in base al pannello attivo
  const panelItems = activePanel === 'Ricette' 
    ? categories.map(cat => ({ label: cat.nome, hasSubmenu: false }))
    : activePanel === 'Idee e Consigli' 
    ? ideePanelItems 
    : getRaccoltePanelItems(); //Raccolte principali

  // Funzione per generare dinamicamente i subpanel items
  const getSubPanelItems = (): { [key: string]: { label: string; hasSubmenu: boolean }[] } => {
    const result: { [key: string]: { label: string; hasSubmenu: boolean }[] } = {};

    // Aggiungi le categorie dinamiche (per le ricette)
    categories.forEach(cat => {
      result[cat.nome] = []; // Le categorie non hanno sottomenu nel mobile menu
    });

    // Aggiungi le sottoraccolte per ogni raccolta principale
    const raccoltePrincipali = raccolte.filter(r => r.id_raccolta_padre === null);
    // Per ogni raccolta principale, trova le sottoraccolte e aggiungile al risultato
    raccoltePrincipali.forEach(raccoltaPrincipale => {
      // Trova le sottoraccolte di questa raccolta principale
      const sottoraccolte = raccolte.filter(r => r.id_raccolta_padre === raccoltaPrincipale.id);
      // Aggiungi al risultato, se ci sono sottoraccolte
      result[raccoltaPrincipale.nome] = sottoraccolte.map(sottoRaccolta => ({
        label: sottoRaccolta.nome,
        hasSubmenu: false
      }));
    });

    // Mantieni le altre voci fisse (per Idee e Consigli)
    result['Casa'] = [];
    result['Cucina'] = [];
    result['Decor'] = [];
    result['Giardino'] = [];
    result['Persona'] = [];
    result['Pollice verde'] = [];
    result['Idee all\'aperto'] = [];
    result['I nostri autori'] = [
      { label: 'Buon\'Idea', hasSubmenu: false }
    ];
    result['Le ricette viste in TV'] = [
      { label: 'Fatto in casa per voi', hasSubmenu: false }
    ];

    return result;
  };

  const subPanelItems = getSubPanelItems();

  // Funzione per gestire l'espansione dei sottomenu
  const toggleExpanded = (itemLabel: string) => {
    setExpandedItems(prev => 
      prev.includes(itemLabel) 
        ? prev.filter(item => item !== itemLabel)
        : [...prev, itemLabel]
    );
  };

  const handleClose = () => {
    setActivePanel(null);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-[55]" onClick={handleClose} />}

      <div
        className={`fixed right-0 top-0 h-screen w-80 md:w-[420px] bg-white shadow-lg transform transition-transform duration-300 ease-out z-[60] overflow-y-auto ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="sticky top-0 bg-white p-4 flex items-center justify-between">
          <Image src="/logo.png" alt="Fatto in Casa da Benedetta" width={140} height={70} className="h-10 w-auto" />
          <button onClick={handleClose} className="p-2 hover:bg-slate-100 rounded-lg transition" aria-label="Chiudi menu">
            <svg className="w-6 h-6 text-slate-800" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/*Contenuto del menu*/}

        <div className="p-4 space-y-4">
          <nav className="space-y-0 pl-4">
            {mainMenu.map((item) => (
              <div key={item.label}>
                <button
                  onClick={() => {
                    if (item.hasSubmenu) setActivePanel(item.label);
                  }}
                  className="w-full flex items-center gap-2 py-2 text-black font-heading font-black text-3xl leading-tight hover:text-[#d2332e] transition group text-left"
                >
                  <span>{item.label}</span>
                {/*Per ogni item con submenu, mostra la freccia */}
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            ))}
          </nav>

          <div className="my-4" />

          {/* Sottomenu dinamico basato sul pannello attivo */}
          <div className="space-y-1 pl-4">
            {quickLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={link.href !== '#' ? handleClose : undefined}
                className="block py-1 text-black font-heading font-semibold text-lg hover:text-[#d2332e] transition"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="my-4" />

          <Link
            href="#"
            className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-4 rounded-full font-semibold transition w-full"
          >
            <FaWhatsapp className="w-5 h-5" />
            Scopri il canale WhatsApp
          </Link>

          <div className="my-4" />

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Link
                href="#"
                className="flex items-center justify-center gap-2 flex-1 min-w-[140px] bg-emerald-100 hover:bg-emerald-200 text-emerald-900 px-4 py-3 rounded-full font-semibold text-sm transition"
              >
                <Image src="/partner/paneangeli.png" alt="Paneangeli" width={20} height={20} className="w-5 h-5" />
                Paneangeli
              </Link>
              <Link
                href="#"
                className="flex items-center justify-center flex-1 min-w-[140px] bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-3 rounded-full font-semibold text-sm transition"
              >
                Friggitrice ad aria
              </Link>
              <Link
                href="#"
                className="flex items-center justify-center gap-2 flex-1 min-w-[140px] bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-3 rounded-full font-semibold text-sm transition"
              >
                <Image src="/partner/angelica.png" alt="L'Angelica" width={20} height={20} className="w-5 h-5" />
                L'Angelica
              </Link>
              <Link
                href="#"
                className="flex items-center justify-center gap-2 flex-1 min-w-[140px] bg-[#d2332e] hover:bg-[#b91f1a] text-white px-4 py-3 rounded-full font-semibold text-sm transition"
              >
                <Image src="/partner/Penny.png" alt="PENNY" width={20} height={20} className="w-5 h-5" />
                PENNY
              </Link>
            </div>
          </div>

          <div className="my-4" />

          <div className="border-t border-slate-200 my-4" />

          {/* Sezione account rapida - Visibile solo se l'utente è loggato */}
          <div className="space-y-3 pb-2">
            <Link
              href="/account/ricette-salvate"
              onClick={(e) => handleProtectedLink(e, '/account/ricette-salvate')}
              className="flex items-center gap-3 text-black font-heading font-semibold text-base hover:text-[#d2332e] transition"
            >
              <FiHeart className="w-4 h-4" />
              <span className="uppercase">RICETTE SALVATE</span>
            </Link>

            {/* Mostra "IL TUO ACCOUNT" solo se l'utente è loggato */}
            {user && (
              <Link
                href="/account"
                onClick={(e) => handleProtectedLink(e, '/account')}
                className="flex items-center gap-3 text-black font-heading font-semibold text-base hover:text-[#d2332e] transition"
              >
                <FiUser className="w-4 h-4" />
                <span className="uppercase">IL TUO ACCOUNT</span>
              </Link>
            )}

            <Link
              href="/account/taccuino"
              onClick={(e) => handleProtectedLink(e, '/account/taccuino')}
              className="flex items-center gap-3 text-black font-heading font-semibold text-base hover:text-[#d2332e] transition"
            >
              <FiBookOpen className="w-4 h-4" />
              <span className="uppercase">TACCUINO</span>
              <span className="ml-1 h-2 w-2 rounded-full bg-red-500" aria-hidden />
            </Link>

            {/* Mostra "LOG OUT" solo se l'utente è loggato */}
            {user && (
              <button
                onClick={() => {
                  logout(); // Esegue il logout
                  handleClose(); // Chiude il menu
                  router.push('/'); // Reindirizza alla homepage
                }}
                className="flex items-center gap-3 text-black font-heading font-semibold text-base hover:text-[#d2332e] transition w-full text-left"
              >
                <FiLogOut className="w-4 h-4" />
                <span className="uppercase">LOG OUT</span>
              </button>
            )}

            {/* Mostra "Accedi/registrati" solo se l'utente NON è loggato */}
            {!user && (
              <button
                onClick={() => {
                  openLoginModal(); // Apre il modal di login/registrazione
                  handleClose(); // Chiude il menu hamburger
                }}
                className="flex items-center gap-3 text-black font-heading font-semibold text-base hover:text-[#d2332e] transition w-full text-left"
              >
                <FiUser className="w-4 h-4" />
                <span className="uppercase">ACCEDI/REGISTRATI</span>
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-6 text-sm text-slate-700">
            <div className="space-y-2">
              <p className="text-slate-400 font-semibold">Seguitemi sui social</p>
              <Link href="#" className="flex items-center gap-2 text-black hover:text-[#d2332e] transition">
                <FaInstagram className="w-5 h-5 text-[#e4405f]" />
                Instagram
              </Link>
              <Link href="#" className="flex items-center gap-2 text-black hover:text-[#d2332e] transition">
                <FaYoutube className="w-5 h-5 text-[#ff0000]" />
                Youtube
              </Link>
              <Link href="#" className="flex items-center gap-2 text-black hover:text-[#d2332e] transition">
                <FaFacebookF className="w-5 h-5 text-[#1877f2]" />
                Facebook
              </Link>
              <Link href="#" className="flex items-center gap-2 text-black hover:text-[#d2332e] transition">
                <FaPinterestP className="w-5 h-5 text-[#e60023]" />
                Pinterest
              </Link>
              <Link href="#" className="flex items-center gap-2 text-black hover:text-[#d2332e] transition">
                <FaTelegramPlane className="w-5 h-5 text-[#229ed9]" />
                Telegram
              </Link>
              <Link href="#" className="flex items-center gap-2 text-black hover:text-[#d2332e] transition">
                <FaWhatsapp className="w-5 h-5 text-[#25d366]" />
                WhatsApp
              </Link>
            </div>

            <div className="space-y-2">
              <p className="text-slate-400 font-semibold">Informazioni</p>
              <Link href="#" className="block text-black hover:text-[#d2332e] transition">Privacy</Link>
              <Link href="#" className="block text-black hover:text-[#d2332e] transition">Cookies</Link>
              <Link href="#" className="block text-black hover:text-[#d2332e] transition">Contatti</Link>
              <Link href="#" className="block text-black hover:text-[#d2332e] transition">Advertising</Link>
            </div>
          </div>

          {/* Banner Conosciamoci */}
          <div className="relative">
            <Link href="/storia" className="block bg-[#f9f3d4] p-4 hover:bg-[#f5eec5] transition">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <p className="text-slate-900 font-semibold">
                    Conosciamoci! <span className="text-[#d2332e] hover:underline">Leggi la mia storia</span>
                  </p>
                </div>
                <div className="relative -mt-8">
                  <Image 
                    src="/bannerPromozionali/promo2.png" 
                    alt="Benedetta" 
                    width={120} 
                    height={100} 
                    className="w-24 h-auto object-cover"
                  />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/*Pannello laterale per sottomenu - visibile solo se activePanel è settato */}
      {activePanel && (
        <div
          className={`fixed right-0 top-0 h-screen w-80 md:w-[420px] bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-out translate-x-0 flex flex-col`}
        >
          <div className="sticky top-0 bg-white p-4">
            <div className="flex items-center justify-between mb-4">
              <Image src="/logo.png" alt="Fatto in Casa da Benedetta" width={140} height={70} className="h-10 w-auto" />
              <button
                onClick={() => setActivePanel(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
                aria-label="Chiudi"
              >
                <svg className="w-6 h-6 text-slate-800" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <button
              onClick={() => setActivePanel(null)}
              className="flex items-center gap-2 text-black hover:text-[#d2332e] transition"
              aria-label="Torna indietro"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <h2 className="text-black font-heading font-black text-3xl leading-tight">{activePanel}</h2>
            </button>
          </div>


          <div className="flex-1 overflow-y-auto px-4 pb-4 pl-10 space-y-0">
            {panelItems.map((item) => {
              // Trova l'ID della categoria se siamo nel pannello Ricette
              let href = '#';
              if (activePanel === 'Ricette') {
                const categoria = categories.find(c => c.nome === item.label);
                if (categoria) {
                  href = `/categorie/${categoria.id}`;
                }
              }

              return (
                <div key={item.label}>
                  {item.hasSubmenu ? (
                    <button
                      onClick={() => toggleExpanded(item.label)}
                      className="w-full flex items-center gap-2 py-2.5 font-heading font-semibold text-lg transition text-black hover:text-[#d2332e] text-left"
                    >
                      <span>{item.label}</span>
                      {expandedItems.includes(item.label) ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  ) : (
                    <Link
                      href={href}
                      onClick={href !== '#' ? handleClose : undefined}
                      className={`flex items-center gap-2 py-2.5 font-heading font-semibold text-lg transition ${
                        (item.label === 'Tutte le ricette' || item.label === 'Tutti i consigli furbi')
                          ? 'text-[#d2332e] hover:text-[#b91f1a]'
                          : 'text-black hover:text-[#d2332e]'
                      }`}
                    >
                      <span>{item.label}</span>
                    </Link>
                  )}
                

                  {/*Mostra il sottomenu solo se l'item ha un submenu, è espanso e ci sono effettivamente subPanelItems da mostrare*/}
                  
                  {item.hasSubmenu && expandedItems.includes(item.label) && subPanelItems[item.label] && (
                  <div className="ml-4 space-y-0">
                    {subPanelItems[item.label].map((subItem) => {
                      // Trova l'ID della sottoraccolta o categoria
                      let href = '#';
                      
                    
                      if (activePanel === 'Raccolte') {
                        // Controllo per sottoraccolta (solo se è una raccolta principale)
                        const sottoraccolta = raccolte.find(r => r.nome === subItem.label && r.id_raccolta_padre !== null);
                        if (sottoraccolta) {
                          href = `/raccolte/${sottoraccolta.id}`;
                        }
                      } else if (activePanel === 'Ricette') {
                        const categoria = categories.find(c => c.nome === subItem.label);
                        if (categoria) {
                          href = `/categorie/${categoria.id}`;
                        }
                      }

                      return (
                        <Link
                          key={subItem.label}
                          href={href}
                          onClick={href !== '#' ? handleClose : undefined}
                          className={`block py-2.5 font-heading font-semibold text-lg transition ${
                            (subItem.label.startsWith('Tutti') || subItem.label.startsWith('Tutte'))
                              ? 'text-[#d2332e] hover:text-[#b91f1a]'
                              : 'text-black hover:text-[#d2332e]'
                          }`}
                        >
                          {subItem.label}
                        </Link>
                      );
                    })}
                  </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-auto">
            <Link href="/storia" className="block bg-[#f9f3d4] p-4 hover:bg-[#f5eec5] transition relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <p className="text-slate-900 font-semibold">
                    Conosciamoci! <span className="text-[#d2332e] hover:underline">Leggi la mia storia</span>
                  </p>
                </div>
                <div className="relative -mt-8">
                  <Image 
                    src="/bannerPromozionali/promo2.png" 
                    alt="Benedetta" 
                    width={120} 
                    height={100} 
                    className="w-24 h-auto object-cover"
                  />
                </div>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Login Modal - gestito da AuthContext */}
      <LoginModal />
    </>
  );
}
