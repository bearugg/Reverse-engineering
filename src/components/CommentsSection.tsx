/**
 * CommentsSection Component
 * Mostra i commenti di una ricetta con possibilità di aggiungerne di nuovi
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MessageCircle } from 'lucide-react';


type Comment = {
  id: number;
  id_ricetta: number;
  id_utente: number;
  parent_id?: number | null;
  nome_utente: string;
  testo: string;
  created_at: string;
  ruolo?: string | null;
};

// Estende Comment con un array di risposte
type CommentNode = Comment & { replies: CommentNode[] };

export default function CommentsSection({ recipeId }: { recipeId: number }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyToId, setReplyToId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, openLoginModal } = useAuth();

  // Carica i commenti
  useEffect(() => {
    fetchComments();
  }, [recipeId]);

  const fetchComments = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/recipes/${recipeId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (err) {
      console.error('Errore caricamento commenti:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Funzione per inviare un nuovo commento o una risposta
  const handleSubmit = async (e: React.FormEvent, parentId?: number | null) => {
    e.preventDefault();
    
    // Se l'utente non è loggato, apri il modal di login
    if (!user) {
      openLoginModal();
      return;
    }
    const textToSend = parentId ? replyText : newComment;

    if (!textToSend.trim()) {
      setError('Il commento non può essere vuoto');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const res = await fetch(`/api/recipes/${recipeId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_utente: user.id,
          nome_utente: user.nome || user.username,
          testo: textToSend,
          parent_id: parentId ?? null,
        }),
      });

      //Controlla se la risposta della richiesta HTTP è andata a buon fine
      if (res.ok) {
        const addedComment = await res.json();
        setComments([addedComment, ...comments]); // Aggiungi in cima

        // Resetta il form dopo l'invio
        //Controlla se si tratta di una risposta a un altro commento (reply).
        if (parentId) {
          setReplyText('');
          // Resetta anche l'ID del commento a cui si stava rispondendo, in modo da chiudere il form di risposta
          setReplyToId(null);
        } else {
          setNewComment('');
        }
      } else {
        const data = await res.json();
        setError(data.error || 'Errore durante l\'invio del commento');
      }
    } catch (err) {
      console.error('Errore invio commento:', err);
      setError('Errore di rete. Riprova più tardi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: number) => {
    if (!user) {
      openLoginModal();
      return;
    }

    if (!confirm('Sei sicuro di voler eliminare questo commento?')) {
      return;
    }

    try {
      const res = await fetch(`/api/recipes/${recipeId}/comments`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          comment_id: commentId,
          id_utente: user.id,
        }),
      });

      if (res.ok) {
        // Rimuove il commento eliminato e tutte le sue risposte dalla lista dei commenti visibili
        setComments(comments.filter(c => c.id !== commentId && c.parent_id !== commentId));
      } else {
        const data = await res.json();
        alert(data.error || 'Errore durante l\'eliminazione del commento');
      }
    } catch (err) {
      console.error('Errore eliminazione commento:', err);
      alert('Errore di rete. Riprova più tardi.');
    }
  };

  // Formatta la data in italiano
  const formatDate = (dateString: string) => {
    // Calcola la differenza in giorni tra la data del commento e la data attuale
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Oggi';
    } else if (diffDays === 1) {
      return 'Ieri';
    } else if (diffDays < 30) {
      return `${diffDays} giorni fa`;
    } else {
      return date.toLocaleDateString('it-IT', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  };

  // Costruisce una struttura ad albero dei commenti a partire dalla lista piatta dei commenti,
  //  in modo da poter visualizzare le risposte annidate sotto i commenti principali
  const buildTree = (items: Comment[]): CommentNode[] => {
    const map = new Map<number, CommentNode>();
    const roots: CommentNode[] = [];

    // Prima passata: crea un nodo per ogni commento e lo mette in una mappa con l'ID come chiave
    items.forEach((item) => {
      map.set(item.id, { ...item, replies: [] });
    });

    // Seconda passata: collega i nodi figli ai loro genitori usando la mappa; se un commento ha un parent_id,
    // viene aggiunto come risposta al nodo genitore; altrimenti, viene considerato un nodo radice.
    items.forEach((item) => {
      const node = map.get(item.id)!;
      if (item.parent_id) {
        const parent = map.get(item.parent_id);
        if (parent) {
          parent.replies.push(node);
        } else {
          roots.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return roots;
  };

  const commentTree = buildTree(comments);

  return (
    <section className="bg-white rounded-xl shadow-sm p-6 mt-8">
      <div className="flex items-center gap-2 mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Commenti</h2>
        <span className="text-slate-500 text-lg">({comments.length})</span>
      </div>

      {/* Form per nuovo commento */}
      <form onSubmit={(e) => handleSubmit(e)} className="mb-8 border-b border-slate-200 pb-6">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={user ? "Scrivi un commento..." : "Effettua il login per scrivere un commento"}
          className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d2332e] focus:border-transparent resize-none"
          rows={3}
          disabled={isSubmitting}
        />
        {error && (
          <p className="text-red-500 text-sm mt-2">{error}</p>
        )}
        <div className="flex justify-end mt-3">
          <button
            type="submit"
            disabled={isSubmitting || (!user && !newComment.trim())}
            className="px-6 py-2 bg-[#d2332e] text-white font-semibold rounded-lg hover:bg-[#b82923] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Invio...' : user ? 'Scrivi un commento' : 'Accedi per commentare'}
          </button>
        </div>
      </form>

      {/* Lista commenti */}
      {isLoading ? (
        <div className="text-center py-8 text-slate-500">
          Caricamento commenti...
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-12">
          <MessageCircle className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-slate-500">
            Nessun commento ancora. Sii il primo a commentare!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {commentTree.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUser={user}
              formatDate={formatDate}
              onReply={(id) => {
                if (!user) {
                  openLoginModal();
                  return;
                }
                setReplyToId((prev) => (prev === id ? null : id));
                setReplyText('');
              }}
              onDelete={handleDelete}
              replyToId={replyToId}
              replyText={replyText}
              setReplyText={setReplyText}
              onSubmitReply={(e, parentId) => handleSubmit(e, parentId)}
              isSubmitting={isSubmitting}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function CommentItem({
  comment,
  currentUser,
  formatDate,
  onReply,
  onDelete,
  replyToId,
  replyText,
  setReplyText,
  onSubmitReply,
  isSubmitting
}: {
  comment: CommentNode;
  currentUser: any;
  formatDate: (dateString: string) => string;
  onReply: (id: number) => void;
  onDelete: (id: number) => void;
  replyToId: number | null;
  replyText: string;
  setReplyText: (value: string) => void;
  onSubmitReply: (e: React.FormEvent, parentId?: number | null) => void;
  isSubmitting: boolean;
}) {
  const isAdmin = comment.ruolo === 'admin';
  const canDelete = currentUser && (currentUser.id === comment.id_utente || currentUser.role === 'admin');

  return (
    <div className="space-y-3">
      <div className={`${isAdmin ? 'bg-[#fef9e7]' : 'bg-white'} rounded-lg p-5 border border-slate-200`}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-[#d2332e] text-base">
              {comment.nome_utente}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {formatDate(comment.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="text-[#d2332e] text-sm font-semibold hover:underline"
              onClick={() => onReply(comment.id)}
            >
              Rispondi
            </button>
            {canDelete && (
              <button
                className="text-red-600 text-sm font-semibold hover:underline"
                onClick={() => onDelete(comment.id)}
              >
                Elimina
              </button>
            )}
          </div>
        </div>
        <p className="text-slate-800 text-sm leading-relaxed mt-3">
          {comment.testo}
        </p>

        {replyToId === comment.id && (
          <form onSubmit={(e) => onSubmitReply(e, comment.id)} className="mt-4">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Scrivi una risposta..."
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d2332e] focus:border-transparent resize-none"
              rows={2}
              disabled={isSubmitting}
            />
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                disabled={isSubmitting || !replyText.trim()}
                className="px-4 py-2 bg-[#d2332e] text-white font-semibold rounded-lg hover:bg-[#b82923] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Invio...' : 'Invia risposta'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Se ci sono risposte a questo commento, le visualizza annidate sotto di esso,
       con un margine a sinistra e una linea verticale per indicare la gerarchia*/}
      {comment.replies.length > 0 && (
        <div className="ml-6 space-y-3 border-l border-slate-200 pl-4">
          {comment.replies.map((reply) => (
            // Per ogni risposta, renderizza un CommentItem annidato, 
            // passando tutte le props necessarie per gestire risposte a più livelli
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUser={currentUser}
              formatDate={formatDate}
              onReply={onReply}
              onDelete={onDelete}
              replyToId={replyToId}
              replyText={replyText}
              setReplyText={setReplyText}
              onSubmitReply={onSubmitReply}
              isSubmitting={isSubmitting}
            />
          ))}
        </div>
      )}
    </div>
  );
}
