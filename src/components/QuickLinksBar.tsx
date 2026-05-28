'use client';

import { FaWhatsapp } from 'react-icons/fa';
import Link from 'next/link';

/**
 * QuickLinksBar Component
 * 
 * Sezione di quick links/chips bar posizionata sotto l'hero slider.
 * Su desktop: pill buttons centrati con gap regolare
 * Su mobile: scrollabile orizzontalmente con scrollbar nascosta
 */
export default function QuickLinksBar() {
  // Array dei quick links con label e link
  const quickLinks = [
    {
      id: 1,
      label: 'Scopri il canale WhatsApp',
      icon: <FaWhatsapp className="w-4 h-4" />,
      href: '#',
      className: 'bg-emerald-500 hover:bg-emerald-600 text-white'
    },
    {
      id: 2,
      label: 'Paneangeli',
      href: '#',
      className: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
    },
    {
      id: 3,
      label: 'Friggitrice ad aria',
      href: '#',
      className: 'bg-slate-100 hover:bg-slate-200 text-slate-800'
    },
    {
      id: 4,
      label: "L'Angelica",
      href: '#',
      className: 'bg-emerald-700 hover:bg-emerald-800 text-white'
    },
    {
      id: 5,
      label: 'PENNY',
      href: '#',
      className: 'bg-red-600 hover:bg-red-700 text-white'
    }
  ];

  return (
    <section className="w-full py-6 md:py-8 px-4 md:px-0">
      {/* Container principale con comportamento diverso su mobile vs desktop */}
      <div className="flex justify-center">
        {/* 
          Su mobile (max-w-full):
          - Riga scrollabile orizzontalmente
          - Overflow-x auto per scroll
          - scrollbar nascosta con custom CSS
          
          Su desktop (max-w-7xl):
          - Centrato con gap regolare
          - Flex wrap se necessario
        */}
        <div
          className="
            w-full md:max-w-7xl
            flex flex-wrap items-center justify-center gap-3 md:gap-4
            overflow-x-visible
            pb-2 md:pb-0
            px-4 md:px-0
          "
          // layout responsive: wrap su mobile, centrato su desktop
        >

          {/* Map dei quick links */}
          {quickLinks.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              className={`
                /* Layout pill button */
                flex items-center justify-center gap-2
                px-4 md:px-6 py-2.5 md:py-3
                rounded-full
                whitespace-nowrap
                flex-shrink
                
                /* Testo e stile */
                text-sm md:text-base
                font-semibold
                transition-colors duration-200
                
                /* Colore dinamico */
                ${link.className}
              `}
            >
              {/* Icona (solo per WhatsApp) */}
              {link.icon && link.icon}
              
              {/* Label */}
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
