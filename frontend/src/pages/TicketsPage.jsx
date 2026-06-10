import { useState, useEffect } from "react";
import api from "../api/axios";
import TicketCard from "../components/TicketCard";

const STATUSES = ["all", "open", "in_progress", "resolved", "closed"];
const PRIORITIES = ["all", "low", "medium", "high", "critical"];

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const perPage = 10;

  useEffect(() => { fetchTickets(); }, [page, statusFilter, priorityFilter]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: perPage };
      if (statusFilter !== "all") params.status = statusFilter;
      if (priorityFilter !== "all") params.priority = priorityFilter;
      const res = await api.get("/tickets", { params });
      setTickets(res.data.tickets);
      setTotal(res.data.total);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-white mb-6">My Tickets</h1>
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1.5">Status</label>
            <div className="flex gap-1 bg-gray-900/60 border border-gray-800 rounded-xl p-1">
              {STATUSES.map((s) => (
                <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${statusFilter === s ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}>
                  {s === "in_progress" ? "In Progress" : s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1.5">Priority</label>
            <div className="flex gap-1 bg-gray-900/60 border border-gray-800 rounded-xl p-1">
              {PRIORITIES.map((p) => (
                <button key={p} onClick={() => { setPriorityFilter(p); setPage(1); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${priorityFilter === p ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-500 mb-4">{total} ticket{total !== 1 ? "s" : ""} found</p>
        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-violet-500"></div></div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-16 bg-gray-900/40 border border-gray-800 rounded-2xl">
            <p className="text-gray-400 text-lg">No tickets found</p>
          </div>
        ) : (
          <div className="space-y-3">{tickets.map((t) => <TicketCard key={t.id} ticket={t} />)}</div>
        )}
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
