/**
 * Context per l'autenticazione Admin
 * Gestisce lo stato globale dell'admin loggato
 * Parallelo al contesto utente standard ma con ruolo elevato
 */

'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Tipo per l'admin autenticato
export interface Admin {
  id: number;
  username: string;
  nome: string;
  cognome: string;
  email: string;
  role: 'admin';
}

// Tipo per il context
interface AdminContextType {
  admin: Admin | null;
  isLoading: boolean;
  // Funzioni per login/logout
  loginAdmin: (adminData: Admin) => void;
  logoutAdmin: () => void;
}

// Crea il context con valori di default
const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Provider component
//Children è il contenuto che sarà avvolto dal provider, 
//permettendo a tutti i componenti figli di accedere al context admin.
export function AdminProvider({ children }: { children: ReactNode }) { 
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carica l'admin dal localStorage solo all'avvio della pagina
  useEffect(() => {
    const savedAdmin = localStorage.getItem('admin'); // Recupera i dati dell'admin dal browser
    if (savedAdmin) {
      setAdmin(JSON.parse(savedAdmin));
    }
    setIsLoading(false);
  }, []);

  // Funzione per effettuare il login admin
  const loginAdmin = (adminData: Admin) => {
    setAdmin(adminData);
    // Salva i dati dell'admin nel localStorage per persistenza
    localStorage.setItem('admin', JSON.stringify(adminData));
  };

  // Funzione per effettuare il logout admin
  const logoutAdmin = () => {
    setAdmin(null);
    localStorage.removeItem('admin');
  };

  return (
    <AdminContext.Provider
      value={{
        admin, // Stato dell'admin loggato (null se non loggato)
        isLoading,
        loginAdmin,
        logoutAdmin
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

// Hook personalizzato per usare il context
export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin deve essere usato dentro un AdminProvider');
  }
  return context;
}
