/**
 * Context per l'autenticazione utente
 * Gestisce lo stato globale dell'utente loggato
 * e fornisce funzioni per login/logout
 */

'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Tipo per l'utente autenticato
export interface User {
  id: number;
  username: string;
  nome: string;
  cognome: string;
  email: string;
  role: string;
}

// Tipo per il context
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
}

// Crea il context con valori di default
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
//Children è il contenuto che sarà avvolto dal provider, 
//permettendo a tutti i componenti figli di accedere al context auth.
export function AuthProvider({ children }: { children: ReactNode }) { 
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Carica l'utente dal localStorage all'avvio
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedAdmin = localStorage.getItem('admin');
    
    // Se c'è un admin salvato, caricalo come user
    if (savedAdmin) {
      setUser(JSON.parse(savedAdmin));
    } else if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  // Funzione per effettuare il login
  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsLoginModalOpen(false);
  };

  // Funzione per effettuare il logout
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Funzioni per gestire il modal di login
  const openLoginModal = () => setIsLoginModalOpen(true);
  const closeLoginModal = () => setIsLoginModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        updateUser,
        isLoginModalOpen,
        openLoginModal,
        closeLoginModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizzato per usare il context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve essere usato dentro un AuthProvider');
  }
  return context;
}
