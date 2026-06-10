import { useState, useEffect } from "react";
import api from "../api/axios";
import StatsCard from "../components/StatsCard";

const STATUSES = ["all", "open", "in_progress", "resolved", "closed"];
const statusLabels = { open: "Open", in_progress: "In Progress", resolved: "Resolved", closed: "Closed" };

export default function AdminDashboardPage() {
  const [tickets, setTickets] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const perPage = 10;

  useEffect(() => { fetchTickets(); }, [page, statusFilter]);
  useEffect(() => { fetchAnalytics(); }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: perPage };
      if (statusFilter !== "all") params.status = statusFilter;
      const res = await api.get("/admin/tickets", { params });
      setTickets(res.data.tickets);
      setTotal(res.data.total);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchAnalytics = async () => {
    try { const res = await api.get("/admin/analytics"); setAnalytics(res.data); } catch {}
  };

  const updateStatus = async (ticketId, newStatus) => {
    try { await api.put(`/admin/tickets/${ticketId}/status`, { status: newStatus }); fetchTickets(); fetchAnalytics(); } catch {}
  };

  const updatePriority = async (ticketId, newPriority) => {
    try { await api.put(`/admin/tickets/${ticketId}/priority`, { ai_priority: newPriority }); fetchTickets(); } catch {}
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400 mb-8">Manage all support tickets</p>

        {/* Analytics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatsCard title="Total Tickets" value={analytics.total_tickets} icon="📋" color="violet" />
            <StatsCard title="Open" value={analytics.open_tickets} icon="🔓" color="sky" />
            <StatsCard title="Resolved" value={analytics.resolved_tickets} icon="✅" color="emerald" />
            <StatsCard title="High Priority" value={analytics.high_priority_tickets + analytics.critical_priority_tickets} icon="🔥" color="rose" />
          </div>
        )}

        {/* Category breakdown */}
        {analytics?.categories && Object.keys(analytics.categories).length > 0 && (
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 mb-8">
            <h3 className="text-sm font-medium text-gray-400 uppercase mb-4">Categories</h3>
            <div className="flex flex-wrap gap-3">
              {Object.entries(analytics.categories).map(([cat, count]) => (
                <div key={cat} className="bg-gray-800/50 rounded-xl px-4 py-2 flex items-center gap-2">
                  <span className="text-white text-sm font-medium">{cat}</span>
                  <span className="text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status Filter */}
        <div className="flex gap-1 bg-gray-900/60 border border-gray-800 rounded-xl p-1 mb-6 w-fit">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${statusFilter === s ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}>
              {s === "in_progress" ? "In Progress" : s}
            </button>
          ))}
        </div>

        {/* Tickets Table */}
        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-violet-500"></div></div>
        ) : (
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-6 py-4 text-xs text-gray-500 uppercase font-medium">ID</th>
                  <th className="px-6 py-4 text-xs text-gray-500 uppercase font-medium">Title</th>
                  <th className="px-6 py-4 text-xs text-gray-500 uppercase font-medium">Category</th>
                  <th className="px-6 py-4 text-xs text-gray-500 uppercase font-medium">Priority</th>
                  <th className="px-6 py-4 text-xs text-gray-500 uppercase font-medium">Status</th>
                  <th className="px-6 py-4 text-xs text-gray-500 uppercase font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-400">#{t.id}</td>
                    <td className="px-6 py-4 text-sm text-white font-medium max-w-xs truncate">{t.title}</td>
                    <td className="px-6 py-4"><span className="text-xs px-2 py-1 rounded-full bg-indigo-500/10 text-indigo-400">{t.ai_category || "—"}</span></td>
                    <td className="px-6 py-4">
                      <select value={t.ai_priority || "medium"} onChange={(e) => updatePriority(t.id, e.target.value)}
                        className="bg-gray-800 border border-gray-700 text-white text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-violet-500">
                        <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <select value={t.status} onChange={(e) => updateStatus(t.id, e.target.value)}
                        className="bg-gray-800 border border-gray-700 text-white text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-violet-500">
                        <option value="open">Open</option><option value="in_progress">In Progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <a href={`/tickets/${t.id}`} className="text-xs text-violet-400 hover:text-violet-300">View</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm hover:bg-gray-700 disabled:opacity-40 transition-colors">Previous</button>
            <span className="text-sm text-gray-400 px-4">Page {page} of {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm hover:bg-gray-700 disabled:opacity-40 transition-colors">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
