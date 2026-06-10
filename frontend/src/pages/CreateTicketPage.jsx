import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function CreateTicketPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/tickets", { title, description });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create ticket");
    } finally {
      setLoading(false);
    }
  };

  // Show success state with AI analysis results
  if (result) {
    return (
      <div className="min-h-screen bg-gray-950">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-gray-900/60 backdrop-blur-sm border border-emerald-500/30 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Ticket Created!</h2>
            <p className="text-gray-400 mb-6">AI has analyzed your ticket automatically</p>

            {/* AI Results */}
            <div className="bg-gray-800/50 rounded-xl p-6 text-left mb-6 space-y-4">
              <h3 className="text-sm font-medium text-violet-400 uppercase tracking-wider">AI Analysis</h3>
              <div>
                <p className="text-xs text-gray-500 uppercase mb-1">Summary</p>
                <p className="text-gray-200 text-sm">{result.ai_summary}</p>
              </div>
              <div className="flex gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-1">Category</p>
                  <span className="text-sm px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {result.ai_category}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-1">Priority</p>
                  <span className="text-sm px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {result.ai_priority}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate("/tickets")}
                className="bg-gray-800 hover:bg-gray-700 text-white px-5 py-2.5 rounded-xl text-sm transition-colors"
              >
                View All Tickets
              </button>
              <button
                onClick={() => { setResult(null); setTitle(""); setDescription(""); }}
                className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2.5 rounded-xl text-sm transition-colors"
              >
                Create Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-2">Create New Ticket</h1>
        <p className="text-gray-400 mb-8">
          Describe your issue and our AI will automatically categorize and prioritize it
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-8 space-y-6"
        >
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
              placeholder="Brief title for your issue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={6}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors resize-none"
              placeholder="Describe your issue in detail. The more context you provide, the better our AI can analyze it..."
            />
          </div>

          <div className="bg-violet-500/5 border border-violet-500/20 rounded-xl p-4">
            <p className="text-sm text-violet-300">
              🤖 <strong>AI-Powered:</strong> Our Gemini AI will automatically generate a summary,
              assign a category, and determine priority level.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-3 rounded-xl transition-all duration-300 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></span>
                Analyzing with AI...
              </span>
            ) : (
              "Submit Ticket"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
