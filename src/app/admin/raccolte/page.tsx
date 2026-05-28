'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAdmin } from '@/context/AdminContext';
import { FiEdit2, FiTrash2, FiPlus, FiX, FiFolder, FiChevronRight } from 'react-icons/fi';
import AdminHeader from '@/components/AdminHeader';

interface Raccolta {
  id: number;
  nome: string;
  descrizione: string;
  id_raccolta_padre: number | null;
}

interface FormData {
  nome: string;
  descrizione: string;
  id_raccolta_padre: number | null;
}

interface CategoriaConRaccolte extends Raccolta {
  raccolte: CategoriaConRaccolte[];
}

// Componente ricorsivo per rendere la gerarchia di raccolte
function RaccolteItem({
  raccolta,
  livello,
  onEdit,
  onDelete,
  onAddChild
}: {
  raccolta: CategoriaConRaccolte;
  livello: number;
  onEdit: (r: Raccolta) => void;
  onDelete: () => void;
  onAddChild: () => void;
}) {
  const isCategoria = livello === 0;
  const paddingLeft = livello * 3; // rem per indentazione
  
  // Colori e icone differenti per livelli
  const bgColors = [
    'bg-slate-50', // livello 0 = categoria
    'bg-slate-100', // livello 1 = raccolta
    'bg-slate-150' // livello 2+ = sottoraccolta
  ];
  const bgColor = bgColors[Math.min(livello, bgColors.length - 1)];

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden`} style={{ marginLeft: `${paddingLeft}rem` }}>
      {/* Header della raccolta */}
      <div className={`p-4 flex items-center justify-between ${bgColor} border-b border-slate-200`}>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {isCategoria ? (
            <FiFolder className="w-5 h-5 text-[#d2332e] flex-shrink-0" />
          ) : (
            <FiChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          )}
          <div className="min-w-0 max-w-[320px]">
            <div
              className={isCategoria ? "font-semibold text-slate-900 truncate whitespace-nowrap" : "font-medium text-slate-800 truncate whitespace-nowrap"}
              title={raccolta.nome}
            >
              {raccolta.nome}
            </div>
            {raccolta.descrizione && (
              <div className="text-sm text-slate-600 truncate" title={raccolta.descrizione}>{raccolta.descrizione}</div>
            )}
          </div>
          {isCategoria && (
            <span className="ml-auto flex-shrink-0 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">
              RACCOLTA
            </span>
          )}
          {raccolta.raccolte.length > 0 && (
            <span className="flex-shrink-0 bg-slate-200 text-slate-700 px-2 py-1 rounded text-xs font-medium">
              {raccolta.raccolte.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 ml-4 flex-shrink-0">
          <button
            onClick={() => onEdit(raccolta)}
            className="p-2 text-slate-600 hover:text-[#d2332e] hover:bg-slate-100 rounded-lg transition"
            title="Modifica"
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
            title="Elimina"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Figli ricorsivi */}
      {raccolta.raccolte.length > 0 && (
        <div className="divide-y divide-slate-200">
          {raccolta.raccolte.map((figlio) => (
            <div key={figlio.id} className="border-l-4 border-slate-300">
              <RaccolteItem
                raccolta={figlio}
                livello={livello + 1}
                onEdit={onEdit}
                onDelete={() => onDelete()}
                onAddChild={() => onAddChild()}
              />
            </div>
          ))}
        </div>
      )}

      {/* Pulsante aggiungi figlio - solo per raccolte principali (livello 0) */}
      {isCategoria && (
        <button
          onClick={onAddChild}
          className="w-full p-3 text-green-600 hover:bg-green-50 font-medium text-sm flex items-center justify-center gap-2 transition border-t border-slate-200"
        >
          <FiPlus className="w-4 h-4" />
          Aggiungi elemento sottoraccolta
        </button>
      )}
    </div>
  );
}

export default function RaccolteAdmin() {
  const router = useRouter();
  const { admin } = useAdmin();

  const [raccolte, setRaccolte] = useState<Raccolta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  // State per il form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    descrizione: '',
    id_raccolta_padre: null
  });
  const [formLoading, setFormLoading] = useState(false);

  // Verifica autenticazione admin
  useEffect(() => {
    if (!admin) {
      router.push('/');
    }
  }, [admin, router]);

  // Carica raccolte
  useEffect(() => {
    fetchRaccolte();
  }, []);

  // Organizza raccolte in struttura gerarchica ricorsiva
  // Supporta: Raccolte → Sottoraccolte → Sub-sottoraccolte → ...
  const categorieConRaccolte = useMemo(() => {
    const raccolteMap = new Map<number, CategoriaConRaccolte>();

    // Inizializza tutte le raccolte
    raccolte.forEach(r => {
      raccolteMap.set(r.id, { ...r, raccolte: [] });
    });

    // Organizza gerarchia ricorsiva
    const raccoltePrincipali: CategoriaConRaccolte[] = [];
    raccolte.forEach(r => {
      if (!r.id_raccolta_padre) {
        // È una raccolta principale (livello 1)
        const racc = raccolteMap.get(r.id)!;
        raccoltePrincipali.push(racc);
      } else {
        // È una sottoraccolta, aggiungila al padre
        const padre = raccolteMap.get(r.id_raccolta_padre);
        if (padre) {
          padre.raccolte.push(raccolteMap.get(r.id)!);
        }
      }
    });

    return raccoltePrincipali.sort((a, b) => a.nome.localeCompare(b.nome));
  }, [raccolte]);

  const fetchRaccolte = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/raccolte');
      const data = await response.json();
      setRaccolte(data);
      setError('');
    } catch {
      setError('Errore nel caricamento');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCategoria = () => {
    setEditingId(null);
    setFormData({
      nome: '',
      descrizione: '',
      id_raccolta_padre: null
    });
    setShowForm(true);
  };

  const handleAddRaccolta = (idPadre: number) => {
    setEditingId(null);
    setFormData({
      nome: '',
      descrizione: '',
      id_raccolta_padre: idPadre
    });
    setShowForm(true);
  };

  const handleEdit = (raccolta: Raccolta) => {
    setEditingId(raccolta.id);
    setFormData({
      nome: raccolta.nome,
      descrizione: raccolta.descrizione,
      id_raccolta_padre: raccolta.id_raccolta_padre
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nome.trim()) {
      setError('Il nome è obbligatorio');
      return;
    }

    setFormLoading(true);
    setError('');
    setSuccess('');

    try {
      const url = editingId ? `/api/raccolte/${editingId}` : '/api/raccolte';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Errore nella salvataggio');
        return;
      }

      setSuccess(editingId ? 'Aggiornato con successo' : 'Creato con successo');
      setShowForm(false);
      fetchRaccolte();
    } catch (err) {
      setError('Errore nella comunicazione');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError('');
    setSuccess('');
    
    try {
      const response = await fetch(`/api/raccolte/${id}`, { method: 'DELETE' });
      
      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Errore nella eliminazione');
        return;
      }

      setSuccess('Eliminato con successo');
      setDeleteConfirm(null);
      fetchRaccolte();
    } catch (err) {
      setError('Errore nella eliminazione');
    }
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <AdminHeader activePage="raccolte" />
      
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        {/* Titolo sezione */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Raccolte & Sottoraccolte</h2>
          <p className="text-slate-600">Gestisci le raccolte di ricette e le sottoraccolte (es: "Idee per..." → "Aperitivo")</p>
        </div>

        {/* Messaggi di errore/successo */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            {success}
          </div>
        )}

        {/* Statistiche */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <div className="text-3xl font-bold text-slate-900">{categorieConRaccolte.length}</div>
            <div className="text-slate-600 text-sm">Raccolte principali</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <div className="text-3xl font-bold text-slate-900">{raccolte.filter(r => r.id_raccolta_padre).length}</div>
            <div className="text-slate-600 text-sm">Sottoraccolte</div>
          </div>
        </div>

        {/* Pulsante aggiungi categoria */}
        <button
          onClick={handleAddCategoria}
          className="mb-8 flex items-center gap-2 bg-[#d2332e] text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-semibold"
        >
          <FiPlus className="w-5 h-5" />
          Nuova Raccolta Principale
        </button>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId 
                    ? 'Modifica Raccolta' 
                    : (formData.id_raccolta_padre ? 'Nuova Sottoraccolta' : 'Nuova Raccolta Principale')
                  }
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Nome Raccolta
                  </label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder={formData.id_raccolta_padre ? "Es: Aperitivo" : "Es: Idee per..."}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#d2332e] focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Descrizione (opzionale)
                  </label>
                  <textarea
                    value={formData.descrizione}
                    onChange={(e) => setFormData({ ...formData, descrizione: e.target.value })}
                    placeholder="Descrizione..."
                    rows={3}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#d2332e] focus:border-transparent outline-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 px-4 py-2 bg-[#d2332e] text-white rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50"
                  >
                    {formLoading ? 'Salvataggio...' : 'Salva'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Lista Raccolte e Sottoraccolte Ricorsiva */}
        {isLoading ? (
          <div className="text-center text-slate-500">Caricamento...</div>
        ) : categorieConRaccolte.length === 0 ? (
          <div className="text-center text-slate-500">Nessuna raccolta. Creane una per iniziare.</div>
        ) : (
          <div className="space-y-4">
            {categorieConRaccolte.map((raccolta) => (
              <RaccolteItem
                key={raccolta.id}
                raccolta={raccolta}
                livello={0}
                onEdit={handleEdit}
                onDelete={() => setDeleteConfirm(raccolta.id)}
                onAddChild={() => handleAddRaccolta(raccolta.id)}
              />
            ))}
          </div>
        )}

        {/* Confirm Delete Modal */}
        {deleteConfirm !== null && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-sm mx-4 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Conferma eliminazione</h3>
              <p className="text-slate-600 mb-6">
                Sei sicuro? {raccolte.find(r => r.id === deleteConfirm)?.id_raccolta_padre === null 
                  ? 'Verranno eliminate anche tutte le sottoraccolte contenute.' 
                  : ''}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
                >
                  Annulla
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                >
                  Elimina
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
