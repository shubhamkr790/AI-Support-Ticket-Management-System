import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const priorityColors = { low: "text-emerald-400 bg-emerald-500/10", medium: "text-amber-400 bg-amber-500/10", high: "text-orange-400 bg-orange-500/10", critical: "text-red-400 bg-red-500/10" };
const statusColors = { open: "text-sky-400 bg-sky-500/10", in_progress: "text-violet-400 bg-violet-500/10", resolved: "text-emerald-400 bg-emerald-500/10", closed: "text-gray-400 bg-gray-500/10" };
const statusLabels = { open: "Open", in_progress: "In Progress", resolved: "Resolved", closed: "Closed" };

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => { fetchTicket(); fetchComments(); }, [id]);

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/tickets/${id}`);
      setTicket(res.data);
    } catch { navigate("/tickets"); } finally { setLoading(false); }
  };

  const fetchComments = async () => {
    try { const res = await api.get(`/tickets/${id}/comments`); setComments(res.data); } catch {}
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommentLoading(true);
    try {
      await api.post(`/tickets/${id}/comments`, { message: newComment });
      setNewComment("");
      fetchComments();
    } catch {} finally { setCommentLoading(false); }
  };

  const deleteTicket = async () => {
    if (!confirm("Delete this ticket?")) return;
    try { await api.delete(`/tickets/${id}`); navigate("/tickets"); } catch {}
  };

  if (loading) return <div className="min-h-screen bg-gray-950 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-violet-500"></div></div>;
  if (!ticket) return null;

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <button onClick={() => navigate(-1)} className="text-sm text-gray-400 hover:text-white mb-2 transition-colors">← Back</button>
            <h1 className="text-2xl font-bold text-white">{ticket.title}</h1>
            <p className="text-sm text-gray-500 mt-1">Created {new Date(ticket.created_at).toLocaleString()}</p>
          </div>
          {(ticket.user_id === user.id || user.role === "admin") && (
            <button onClick={deleteTicket} className="text-sm text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors">Delete</button>
          )}
        </div>

        {/* Status & Priority Badges */}
        <div className="flex gap-3 mb-6">
          <span className={`text-sm px-3 py-1 rounded-full font-medium ${statusColors[ticket.status]}`}>{statusLabels[ticket.status]}</span>
          {ticket.ai_priority && <span className={`text-sm px-3 py-1 rounded-full font-medium ${priorityColors[ticket.ai_priority]}`}>{ticket.ai_priority}</span>}
          {ticket.ai_category && <span className="text-sm px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400">{ticket.ai_category}</span>}
        </div>

        {/* Description */}
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 mb-6">
          <h3 className="text-sm font-medium text-gray-400 uppercase mb-3">Description</h3>
          <p className="text-gray-200 whitespace-pre-wrap">{ticket.description}</p>
        </div>

        {/* AI Summary */}
        {ticket.ai_summary && (
          <div className="bg-violet-500/5 border border-violet-500/20 rounded-2xl p-6 mb-6">
            <h3 className="text-sm font-medium text-violet-400 uppercase mb-3">🤖 AI Summary</h3>
            <p className="text-gray-300">{ticket.ai_summary}</p>
          </div>
        )}

        {/* Comments */}
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-sm font-medium text-gray-400 uppercase mb-4">Comments ({comments.length})</h3>
          {comments.length > 0 && (
            <div className="space-y-4 mb-6">
              {comments.map((c) => (
                <div key={c.id} className="bg-gray-800/50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white">{c.author_name}</span>
                    <span className="text-xs text-gray-500">{new Date(c.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-gray-300 text-sm">{c.message}</p>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={addComment} className="flex gap-3">
            <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Add a comment..."
              className="flex-1 bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-violet-500 transition-colors" />
            <button type="submit" disabled={commentLoading || !newComment.trim()}
              className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-40">
              {commentLoading ? "..." : "Send"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
