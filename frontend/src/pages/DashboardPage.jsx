import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import StatsCard from "../components/StatsCard";
import TicketCard from "../components/TicketCard";

export default function DashboardPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, resolved: 0, high: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/tickets", { params: { per_page: 5 } });
      const allTickets = res.data.tickets;

      setTickets(allTickets);
      setStats({
        total: res.data.total,
        open: allTickets.filter((t) => t.status === "open").length,
        resolved: allTickets.filter((t) => t.status === "resolved").length,
        high: allTickets.filter((t) => ["high", "critical"].includes(t.ai_priority)).length,
      });
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-violet-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Welcome back, {user.name} 👋
          </h1>
          <p className="text-gray-400 mt-1">Here's an overview of your support tickets</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard title="Total Tickets" value={stats.total} icon="📋" color="violet" />
          <StatsCard title="Open Tickets" value={stats.open} icon="🔓" color="sky" />
          <StatsCard title="Resolved" value={stats.resolved} icon="✅" color="emerald" />
          <StatsCard title="High Priority" value={stats.high} icon="🔥" color="rose" />
        </div>

        {/* Recent Tickets */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Recent Tickets</h2>
          <Link
            to="/create-ticket"
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all duration-300 shadow-lg shadow-violet-500/20"
          >
            + New Ticket
          </Link>
        </div>

        {tickets.length === 0 ? (
          <div className="text-center py-16 bg-gray-900/40 border border-gray-800 rounded-2xl">
            <p className="text-gray-400 text-lg">No tickets yet</p>
            <p className="text-gray-500 text-sm mt-1">Create your first support ticket to get started</p>
            <Link
              to="/create-ticket"
              className="inline-block mt-4 bg-violet-600 hover:bg-violet-500 text-white text-sm px-5 py-2.5 rounded-xl transition-colors"
            >
              Create Ticket
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
