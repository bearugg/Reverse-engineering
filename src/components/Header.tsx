'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { FaFacebookF, FaInstagram, FaYoutube, FaPinterestP, FaTelegramPlane, FaWhatsapp } from 'react-icons/fa';
import { FiLogOut } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { useAdmin } from '@/context/AdminContext';
import MobileMenu from './MobileMenu';
import SearchBarMobile from './SearchBarMobile';

interface Category {
  id: number;
  nome: string;
}

const socialIcons = [
  { label: 'Facebook', Icon: FaFacebookF },
  { label: 'Instagram', Icon: FaInstagram },
  { label: 'YouTube', Icon: FaYoutube },
  { label: 'Pinterest', Icon: FaPinterestP },
  { label: 'Telegram', Icon: FaTelegramPlane },
  { label: 'WhatsApp', Icon: FaWhatsapp }
];

const navItems = ['Ricette', 'Raccolte', 'Idee e Consigli'];

const iconClass = 'h-5 w-5 text-white';

function HeartIcon() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 21s-7-4.35-10-9c-2.5-3.9.5-9 5-9 2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 4.5 0 7.5 5.1 5 9-3 4.65-10 9-10 9Z" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3 4.5-4.5 8-4.5s6.5 1.5 8 4.5" />
    </svg>
  );
}

// Icona lente di ingrandimento per ricerca
function SearchIcon() {
  return (
    <svg className="h-5 w-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

// Icona freccia per dropdown
function ChevronDown() {
  return (
    <svg className="h-4 w-4 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// Icona burger menu
function BurgerIcon() {
  return (
    <svg className="h-6 w-6 text-slate-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileMenuPanel, setMobileMenuPanel] = useState<string | null>(null);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isRicetteDropdownOpen, setIsRicetteDropdownOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout, openLoginModal } = useAuth(); // Context autenticazione
  const { logoutAdmin } = useAdmin();
  const router = useRouter();
  const [dropdownCloseTimer, setDropdownCloseTimer] = useState<NodeJS.Timeout | null>(null);

  // Funzione logout unificata che fa logout da entrambi i context
  const handleLogout = () => {
    logout();
    logoutAdmin();
    router.push('/'); // Reindirizza alla home dopo logout
  };

  // Gestione del dropdown con delay per evitare chiusura accidentale nella sezione "Ricette"
  const handleDropdownMouseEnter = () => {
    if (dropdownCloseTimer) {
      clearTimeout(dropdownCloseTimer);
      setDropdownCloseTimer(null);
    }
    setIsRicetteDropdownOpen(true);
  };

  const handleDropdownMouseLeave = () => {
    const timer = setTimeout(() => {
      setIsRicetteDropdownOpen(false);
    }, 200); // Delay di 200ms prima di chiudere
    setDropdownCloseTimer(timer);
  };

  // Se l'utente non è loggato, impedisce la navigazione verso link protetti e apre il modal di login (es. ricette salvate)
  const handleProtectedLink = (e: React.MouseEvent, href: string) => {
    if (!user) {
      e.preventDefault();
      openLoginModal();
    }
  };

  //Gestione ricerca con form sumbit per desktop.
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Reindirizza alla pagina di ricerca passando la query in 
      // modo sicuro nell’URL (codifica caratteri speciali)
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery(''); // Pulisci il campo dopo la ricerca
    }
  };
  //gestione click sull'icona di ricerca (per dispositivi touch dove il submit del form potrebbe non essere intuitivo)
  const handleSearchClick = () => {
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  // Carica le categorie per il dropdown "Ricette" al montaggio del componente.
  useEffect(() => {
    fetchCategories();
    
    // Cleanup del timer quando il componente viene smontato
    return () => {
      if (dropdownCloseTimer) {
        clearTimeout(dropdownCloseTimer);
      }
    };
  }, [dropdownCloseTimer]);

  // Gestione overflow body quando menu mobile è aperto
  // (toglie lo scroll della pagina sottostante)
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    // Cleanup quando il componente viene smontato, 
    // garantisce che lo scroll venga sempre ripristinato
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Errore nel caricamento categorie:', error);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        {/* Barra rossa superiore - NASCOSTA su mobile */}
        <div className="hidden sm:block bg-[#d2332e] text-white text-xs md:text-sm px-3 md:px-8 py-2">
          <div className="flex items-center justify-between gap-2 md:gap-4">
            {/* Sinistra: social e negozio */}
            <div className="flex items-center gap-2 md:gap-3 flex-wrap">
              <span className="font-semibold text-white hidden sm:inline">Segui Benedetta su</span>
              <div className="flex items-center gap-1.5 md:gap-2">
                {socialIcons.map((item) => (
                  <span
                    key={item.label}
                    aria-label={item.label}
                    className="h-6 w-6 md:h-7 md:w-7 rounded-full border border-white/60 flex items-center justify-center bg-white/5 hover:bg-white/15 transition text-white"
                    title={item.label}
                  >
                    <item.Icon className="h-3 w-3 md:h-3.5 md:w-3.5" />
                  </span>
                ))}
              </div>
              <span className="hidden md:inline text-white/60">|</span>
              <Link href="#" className="font-semibold hover:underline whitespace-nowrap text-white text-xs md:text-sm">
                I libri di Benedetta
              </Link>
              <span className="hidden md:inline text-white/60">|</span>
              <Link
                href="/shop"
                className="hidden sm:inline bg-white text-[#d2332e] px-2 md:px-3 py-1 rounded-md font-semibold text-xs md:text-sm shadow-sm hover:bg-white/90"
              >
                Vai allo shop
              </Link>
            </div>

            {/* Destra: elementi visibili in base allo stato di autenticazione */}
            <div className="flex items-center gap-2 md:gap-4 whitespace-nowrap">
              {/* RICETTE SALVATE - sempre visibile ma richiede login */}
              <Link 
                href="/account/ricette-salvate" 
                onClick={(e) => handleProtectedLink(e, '/account/ricette-salvate')}
                className="flex items-center gap-1 font-semibold hover:underline text-white text-xs md:text-sm"
              >
                <HeartIcon />
                <span className="hidden sm:inline"> RICETTE SALVATE</span>
              </Link>

              {/* IL TUO ACCOUNT - visibile SOLO se l'utente è loggato */}
              {user && (
                <>
                  <Link href="/account" className="flex items-center gap-1 font-semibold hover:underline text-white text-xs md:text-sm">
                    <UserIcon />
                    <span className="hidden sm:inline"> IL TUO ACCOUNT</span>
                  </Link>

                  {/* Dashboard - visibile SOLO agli admin */}
                  {user.role === 'admin' && (
                    <Link 
                      href="/admin/statistiche"
                      className="flex items-center gap-1 font-semibold hover:underline text-white text-xs md:text-sm"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                      </svg>
                      <span className="hidden sm:inline"> DASHBOARD</span>
                    </Link>
                  )}

                  {/* LOG OUT - visibile SOLO se loggato */}
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-1 font-semibold hover:underline text-white text-xs md:text-sm"
                  >
                    <FiLogOut className="h-4 w-4" />
                    <span className="hidden sm:inline"> LOG OUT</span>
                  </button>
                </>
              )}

              {/* ACCEDI / REGISTRATI - visibile SOLO se NON loggato */}
              {!user && (
                <button 
                  onClick={openLoginModal}
                  className="flex items-center gap-1 font-semibold hover:underline text-white text-xs md:text-sm"
                >
                  <UserIcon />
                  <span className="hidden sm:inline"> ACCEDI / REGISTRATI</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sezione principale: diversa su mobile vs desktop */}
        <div className="px-3 md:px-8 py-3 md:py-6 lg:py-6">
          {/* MOBILE - Barra compatta: logo, shop, search, menu */}
          <div className="sm:hidden flex items-center justify-between gap-2">
            {/* Logo mobile */}
            <Link href="/" className="flex items-center">
              <Image
                src="/logo.png"
                alt="Fatto in Casa da Benedetta"
                width={190}
                height={72}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>

            {/* Destra: Shop, Search, Menu */}
            <div className="flex items-center gap-2">
              <Link
                href="/shop"
                className="border border-slate-300 text-slate-900 px-3 py-1.5 rounded text-xs font-semibold hover:bg-slate-100"
              >
                Shop
              </Link>
              <button 
                onClick={() => setIsMobileSearchOpen(true)}
                className="p-1.5 hover:bg-slate-100 rounded-md transition" 
                aria-label="Cerca"
              >
                <SearchIcon />
              </button>
              <button
                onClick={() => {
                  setMobileMenuPanel(null);
                  setIsMobileMenuOpen(true);
                }}
                className="p-1.5 hover:bg-slate-100 rounded-md transition"
                aria-label="Apri menu"
              >
                <BurgerIcon />
              </button>
            </div>
          </div>

          {/* DESKTOP - Layout centrato */}
          <div className="hidden sm:flex items-center justify-center gap-8 lg:gap-12">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center">
                <Image
                  src="/logo.png"
                  alt="Fatto in Casa da Benedetta"
                  width={190}
                  height={72}
                  className="h-14 md:h-16 w-auto object-contain"
                  //priority è importante per il logo perché è l'elemento più
                  //visibile e deve essere caricato il prima possibile
                  priority
                />
              </Link>
            </div>

            {/* Search bar - compatta */}
            <div className="w-64 lg:w-80">
              <form onSubmit={handleSearch} className="flex rounded border border-slate-300 overflow-hidden bg-white">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-sm outline-none"
                  placeholder="Cosa vuoi cucinare?"
                />
                <button 
                  type="button"
                  onClick={handleSearchClick}
                  className="px-3 flex items-center justify-center text-slate-500 hover:text-[#d2332e] transition"
                >
                  <SearchIcon />
                </button>
              </form>
            </div>

            {/* Navigazione - testo nero e più grande */}
            <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-base lg:text-lg font-normal text-black flex-shrink-0">
              {navItems.map((item) => (
                item === 'Ricette' ? (
                  <div
                    key={item}
                    className="relative"
                    onMouseEnter={handleDropdownMouseEnter}
                    onMouseLeave={handleDropdownMouseLeave}
                  >
                    <button className="flex items-center gap-1 text-black hover:text-[#d2332e] transition">
                      <span>{item}</span>
                      <ChevronDown />
                    </button>
                    
                    {isRicetteDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg py-2 min-w-[200px] z-50">
                        {categories.length === 0 ? (
                          <div className="px-4 py-2 text-slate-500 text-sm">Nessuna categoria</div>
                        ) : (
                          categories.map((category) => (
                            <Link
                              key={category.id}
                              href={`/categorie/${category.id}`}
                              className="block px-4 py-2 text-slate-800 hover:bg-slate-50 hover:text-[#d2332e] transition"
                            >
                              {category.nome}
                            </Link>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ) : item === 'Raccolte' ? (
                  <button
                    key={item}
                    onClick={() => {
                      setMobileMenuPanel('Raccolte');
                      setIsMobileMenuOpen(true);
                    }}
                    className="flex items-center gap-1 text-black hover:text-[#d2332e] transition"
                    aria-label="Apri menu raccolte"
                  >
                    <span>{item}</span>
                  </button>
                ) : (
                  <Link key={item} href="#" className="flex items-center gap-1 text-black hover:text-[#d2332e] transition">
                    <span>{item}</span>
                  </Link>
                )
              ))}
            </nav>

            {/* Burger menu (icona)*/}
            <button
              onClick={() => {
                setMobileMenuPanel(null);
                setIsMobileMenuOpen(true);
              }}
              className="hidden md:block p-1.5 hover:bg-slate-100 rounded-md transition flex-shrink-0"
              aria-label="Apri menu"
            >
              <BurgerIcon />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer, il menù effettivo che si apre*/}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => {
          setIsMobileMenuOpen(false);
          setMobileMenuPanel(null);
        }}
        initialPanel={mobileMenuPanel}
      />
      
      {/* Mobile Search Overlay */}
      <SearchBarMobile isOpen={isMobileSearchOpen} onClose={() => setIsMobileSearchOpen(false)} />
    </>
  );
}
