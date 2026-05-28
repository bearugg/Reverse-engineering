"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, X, ArrowLeft } from "lucide-react";
import Link from "next/link";
import AdminHeader from "@/components/AdminHeader";

type Strumento = {
  id: number;
  nome: string;
  descrizione?: string;
  immagine?: string;
  prezzo?: number;
};

export default function StrumentiPage() {
  const [strumenti, setStrumenti] = useState<Strumento[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ nome: "", descrizione: "", immagine: "", prezzo: "" });
  const [imageType, setImageType] = useState<'url' | 'asset'>('url');
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStrumenti();
  }, []);

  const fetchStrumenti = async () => {
    try {
      const res = await fetch("/api/strumenti");
      if (res.ok) {
        const data = await res.json();
        setStrumenti(data);
      }
    } catch (error) {
      console.error("Errore nel caricamento strumenti:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validazione del nome
    if (!formData.nome.trim()) {
      setError("Il nome dello strumento è obbligatorio");
      return;
    }

    
    try {
      // Se siamo in modalità editing, usiamo PUT, altrimenti POST
      const url = editingId ? "/api/strumenti" : "/api/strumenti";
      const method = editingId ? "PUT" : "POST";
      const bodyData = {
        ...formData,
        //se prezzo è una stringa vuota, invia null, altrimenti converti in numero
        prezzo: formData.prezzo ? parseFloat(formData.prezzo) : null,

        // Se siamo in editing, includiamo l'id, altrimenti no
        ...(editingId && { id: editingId })
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      if (res.ok) {
        await fetchStrumenti();
        handleCloseModal();
      } else {
        const data = await res.json();
        setError(data.error || "Errore nel salvataggio");
      }
    } catch (error) {
      setError("Errore di connessione");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Sei sicuro di voler eliminare questo strumento?")) return;

    try {
      const res = await fetch(`/api/strumenti?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchStrumenti();
      }
    } catch (error) {
      console.error("Errore nell'eliminazione:", error);
    }
  };

  const handleEdit = (strumento: Strumento) => {
    setEditingId(strumento.id);
    setFormData({ nome: strumento.nome, descrizione: strumento.descrizione || "", immagine: strumento.immagine || "", prezzo: strumento.prezzo?.toString() || "" });
    if (strumento.immagine && strumento.immagine.startsWith('http')) {
      setImageType('url');
    } else if (strumento.immagine) {
      setImageType('asset');
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({ nome: "", descrizione: "", immagine: "", prezzo: "" });
    setImageType('url');
    setError("");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">Caricamento...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <AdminHeader activePage="strumenti" />

      {/* Contenuto */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Tutti gli Strumenti</h2>
            <p className="text-slate-600 text-sm mt-1">Visualizza e gestisci gli strumenti da cucina</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#d2332e] text-white rounded-md hover:bg-[#b42b26] transition"
          >
            <Plus className="w-5 h-5" />
            Nuovo Strumento
          </button>
        </div>

        {/* Striscia Statistiche Strumenti */}
        {strumenti.length > 0 && (
          <div className="mb-6 grid grid-cols-1 md:grid-cols-1 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-slate-600 text-sm font-semibold">Totale Strumenti</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{strumenti.length}</p>
            </div>
          </div>
        )}

        {strumenti.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-slate-600 mb-4">Nessuno strumento presente</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-[#d2332e] text-white rounded-md hover:bg-[#b42b26] transition"
            >
              Aggiungi il primo strumento
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {strumenti.map((strumento) => (
              <div key={strumento.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition">
                {strumento.immagine && (
                  <div className="relative w-full h-32 bg-slate-100">
                    <img
                    //
                      src={strumento.immagine.startsWith('http') ? strumento.immagine : `/${strumento.immagine}`}
                      alt={strumento.nome}
                      className="w-full h-full object-cover"
                      // Se l'immagine non si carica, nascondi il tag img
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-slate-900">{strumento.nome}</h3>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEdit(strumento)}
                        className="p-1 text-slate-600 hover:text-blue-600 transition"
                        title="Modifica"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(strumento.id)}
                        className="p-1 text-slate-600 hover:text-red-600 transition"
                        title="Elimina"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {strumento.descrizione && (
                    <p className="text-sm text-slate-600 mb-2">{strumento.descrizione}</p>
                  )}
                  {strumento.prezzo && (
                    <p className="text-sm font-semibold text-[#d2332e]">€ {strumento.prezzo.toFixed(2)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Modifica Strumento" : "Nuovo Strumento"}
                </h2>
                <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Nome Strumento *
                  </label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-[#d2332e] focus:border-transparent"
                    placeholder="es. Frullatore, Planetaria, Coltello..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Descrizione (opzionale)
                  </label>
                  <textarea
                    value={formData.descrizione}
                    onChange={(e) => setFormData({ ...formData, descrizione: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-[#d2332e] focus:border-transparent"
                    rows={3}
                    placeholder="Breve descrizione dello strumento..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Prezzo (opzionale)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.prezzo}
                    
                    //Aggiorna solo il campo prezzo ogni volta che l'utente digita qualcosa
                    onChange={(e) => setFormData({ ...formData, prezzo: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-[#d2332e] focus:border-transparent"
                    placeholder="es. 29.99"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Immagine (opzionale)
                  </label>
                  
                  {/* Scelta tra URL e Asset */}
                  <div className="flex gap-4 mb-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="imageType"
                        value="url"
                        checked={imageType === 'url'}
                        onChange={() => setImageType('url')}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-slate-700">URL</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="imageType"
                        value="asset"
                        checked={imageType === 'asset'}
                        onChange={() => setImageType('asset')}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-slate-700">Asset (public)</span>
                    </label>
                  </div>

                  {/* Input in base al tipo selezionato */}
                  {imageType === 'asset' ? (
                    <input
                      type="text"
                      value={formData.immagine}
                      onChange={(e) => setFormData({ ...formData, immagine: e.target.value })}
                      placeholder="Es. frullatore.jpg o strumenti/frullatore.jpg"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-[#d2332e] focus:border-transparent"
                    />
                  ) : (
                    <input
                      type="url"
                      value={formData.immagine}
                      onChange={(e) => setFormData({ ...formData, immagine: e.target.value })}
                      placeholder="https://example.com/immagine.jpg"
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-[#d2332e] focus:border-transparent"
                    />
                  )}

                  {/* Preview immagine */}
                  {formData.immagine && (
                    <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 h-32 bg-slate-100 flex items-center justify-center">
                      <img
                        src={imageType === 'asset' ? `/${formData.immagine}` : formData.immagine}
                        alt="Anteprima"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23e2e8f0" width="100" height="100"/%3E%3Ctext x="50" y="50" font-size="12" text-anchor="middle" dy=".3em" fill="%2364748b"%3EImmagine non trovata%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-[#d2332e] text-white rounded-md hover:bg-[#b42b26] transition"
                  >
                    {editingId ? "Salva Modifiche" : "Crea Strumento"}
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
