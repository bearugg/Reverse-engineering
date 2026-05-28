'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { FiArrowLeft, FiTrash2, FiEdit2, FiPlus, FiX } from 'react-icons/fi';
import AdminHeader from '@/components/AdminHeader';

interface Category {
  id: number;
  nome: string;
  descrizione: string;
}

/**
 * Gestione Categorie - Pagina Admin
 * Visualizza, crea, modifica e elimina categorie
 */
export default function CategoriesPage() {
  const router = useRouter();
  const { admin } = useAdmin();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    nome: '',
    descrizione: ''
  });

  // Verifica autenticazione
  useEffect(() => {
    if (!admin) router.push('/');
  }, [admin, router]);

  // Carica categorie
  useEffect(() => {
    fetchCategories();
  }, []);

  /**
   * Carica tutte le categorie
   */
  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
      setError('');
    } catch {
      setError('Errore nel caricamento categorie');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Gestisce il cambio dei campi del form
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // Aggiorna il formData in base al nome del campo, name è l'attributo
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * Apre il form di creazione
   */
  const openCreateForm = () => {
    setFormData({ nome: '', descrizione: '' });
    // Imposta editingId a null per indicare che è una nuova categoria
    setEditingId(null);
    // Mostra il form 
    setShowForm(true);
    setError('');
  };

  /**
   * Apre il form di modifica
   */
  const openEditForm = (category: Category) => {
    setFormData({
      nome: category.nome,
      descrizione: category.descrizione
    });

    // Imposta l'ID della categoria in modifica
    setEditingId(category.id);
    setShowForm(true);
    setError('');
  };

  /**
   * Chiude il form
   */
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ nome: '', descrizione: '' });
    setError('');
  };

  /**
   * Salva la categoria (crea o modifica)
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSaving(true);

    try {
      if (!formData.nome.trim()) {
        throw new Error('Il nome della categoria è obbligatorio');
      }

      if (editingId) {
        // Modifica categoria esistente
        const response = await fetch(`/api/categories/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, id: editingId })
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Errore nel salvataggio');
        }
      } else {
        // Crea nuova categoria
        const response = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Errore nel salvataggio');
        }
      }

      // Ricarica le categorie
      await fetchCategories();
      closeForm();
    } catch (err: any) {
      setError(err.message || 'Errore nel salvataggio');
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Elimina una categoria
   */
  const handleDelete = async (id: number) => {
    try {
      // Elimina la categoria tramite API
      const response = await fetch(`/api/categories/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore nell\'eliminazione');
      }

      // Ricarica le categorie
      await fetchCategories();
      setDeleteConfirm(null);
    } catch (err: any) {
      setError(err.message || 'Errore nell\'eliminazione');
    }
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <AdminHeader activePage="categorie" />

      {/* Contenuto */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        {/* Pulsante Aggiungi Categoria */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Categorie ({categories.length})
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Visualizza, modifica e elimina categorie
            </p>
          </div>
          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 bg-[#d2332e] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#b91f1a] transition"
          >
            <FiPlus className="h-5 w-5" />
            <span>Nuova Categoria</span>
          </button>
        </div>

        {/* Messaggio di errore */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Tabella Categorie */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-500">Caricamento categorie...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="border border-slate-200 rounded-lg p-12 text-center">
            <p className="text-slate-500 text-lg mb-4">Nessuna categoria trovata</p>
            <button
              onClick={openCreateForm}
              className="text-[#d2332e] hover:text-[#b91f1a] font-semibold transition"
            >
              Crea la prima categoria
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            {/* Intestazione tabella */}
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Nome</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Descrizione</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Azioni</th>
                </tr>
              </thead>
              <tbody>
                {/* Mappa le categorie e crea una riga per ciascuna */}
                {categories.map(category => (
                  <tr key={category.id} className="border-b border-slate-200 hover:bg-slate-50 transition">
                    <td className="px-6 py-4 text-sm text-slate-700 font-mono">#{category.id}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">{category.nome}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {category.descrizione || '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditForm(category)}
                          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifica"
                        >
                          <FiEdit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(category.id)}
                          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Elimina"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal Conferma Eliminazione */}
        {deleteConfirm !== null && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Elimina Categoria</h3>
              <p className="text-slate-600 mb-6">
                Sei sicuro di voler eliminare questa categoria? Le ricette associate non saranno eliminate.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg font-semibold text-slate-900 hover:bg-slate-50 transition"
                >
                  Annulla
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
                >
                  Elimina
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pop-up modifica categoria */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">
                  {editingId ? 'Modifica Categoria' : 'Nuova Categoria'}
                </h3>
                <button
                  onClick={closeForm}
                  className="text-slate-500 hover:text-slate-700 transition"
                >
                  <FiX className="h-6 w-6" />
                </button>
              </div>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">
                    Nome <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                    placeholder="Es. Primo Piatto"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">
                    Descrizione
                  </label>
                  <textarea
                    name="descrizione"
                    value={formData.descrizione}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-[#d2332e] focus:ring-1 focus:ring-[#d2332e] transition"
                    placeholder="Descrizione della categoria..."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg font-semibold text-slate-900 hover:bg-slate-50 transition"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 px-4 py-2 bg-[#d2332e] text-white rounded-lg font-semibold hover:bg-[#b91f1a] disabled:opacity-50 transition"
                  >
                    {isSaving ? 'Salvataggio...' : 'Salva'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
