'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Category {
  id: number;
  nome: string;
}

// Colonna informazioni
const informazioniLinks = [
  { label: 'Privacy', href: '#' },
  { label: 'Cookie Policy', href: '#' },
  { label: 'Opzioni cookie', href: '#' },
  { label: 'Contatti', href: '#' },
  { label: 'Advertising', href: '#' },
  { label: 'Credits', href: '#' }
];

// Colonna social e shop
const seguitiLinks = [
  { label: 'Instagram', href: '#' },
  { label: 'YouTube', href: '#' },
  { label: 'Facebook', href: '#' },
  { label: 'Pinterest', href: '#' },
  { label: 'Telegram', href: '#' },
  { label: 'App ufficiale per Smartphone', href: '#' },
  { label: 'WhatsApp', href: '#' },
  { label: 'Shop di Benedetta', href: '/shop' },
  { label: 'Restiamo in contatto?', href: '#' }
];

export default function Footer() {
  const [categories, setCategories] = useState<Category[]>([]);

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
    }
  };
  return (
    <footer className="bg-slate-50 border-t border-slate-200 mt-12 md:mt-16 lg:mt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        {/* LAYOUT PRINCIPALE: Logo + 3 colonne */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-8">
          {/* LOGO - Solo su desktop, nascosto su mobile */}
          <div className="hidden md:flex items-start">
            <Image
              src="/logo.png"
              alt="Fatto in Casa da Benedetta"
              width={150}
              height={100}
              className="h-20 w-auto object-contain"
            />
          </div>

          {/* COLONNA 1: INFORMAZIONI */}
          <div>
            <h4 className="font-bold text-slate-900 mb-4 text-sm md:text-base">Informazioni</h4>
            <ul className="space-y-2">
              {informazioniLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-600 hover:text-[#d2332e] transition text-xs md:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COLONNA 2: SEGUI BENEDETTA SU */}
          <div>
            <h4 className="font-bold text-slate-900 mb-4 text-sm md:text-base">Segui Benedetta su</h4>
            <ul className="space-y-2">
              {seguitiLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-600 hover:text-[#d2332e] transition text-xs md:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COLONNA 3: RICETTE */}
          <div>
            <h4 className="font-bold text-slate-900 mb-4 text-sm md:text-base">Ricette</h4>
            <ul className="space-y-2">
              {categories.length === 0 ? (
                <li className="text-slate-500 text-xs md:text-sm">Nessuna categoria disponibile</li>
              ) : (
                categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href="#"
                      className="text-slate-600 hover:text-[#d2332e] transition text-xs md:text-sm"
                    >
                      {category.nome}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        {/* DIVIDER */}
        <div className="border-t border-slate-300 my-8" />

        {/* COPYRIGHT */}
        <div className="text-center text-xs md:text-sm text-slate-600">
          © 2026 Fatto in Casa da Benedetta Srl - P.Iva 02426230443
        </div>
      </div>
    </footer>
  );
}
