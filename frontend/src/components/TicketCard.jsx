import { Link } from "react-router-dom";

const priorityColors = {
  low: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  critical: "bg-red-500/10 text-red-400 border-red-500/20",
};

const statusColors = {
  open: "bg-sky-500/10 text-sky-400",
  in_progress: "bg-violet-500/10 text-violet-400",
  resolved: "bg-emerald-500/10 text-emerald-400",
  closed: "bg-gray-500/10 text-gray-400",
};

const statusLabels = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

export default function TicketCard({ ticket }) {
  return (
    <Link
      to={`/tickets/${ticket.id}`}
      className="block bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-5 hover:border-violet-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/5 group"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-white font-semibold text-lg group-hover:text-violet-300 transition-colors line-clamp-1">
          {ticket.title}
        </h3>
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[ticket.status]}`}
        >
          {statusLabels[ticket.status] || ticket.status}
        </span>
      </div>

      {ticket.ai_summary && (
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{ticket.ai_summary}</p>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {ticket.ai_category && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {ticket.ai_category}
          </span>
        )}
        {ticket.ai_priority && (
          <span
            className={`text-xs px-2.5 py-1 rounded-full border font-medium ${priorityColors[ticket.ai_priority]}`}
          >
            {ticket.ai_priority}
          </span>
        )}
        <span className="text-xs text-gray-500 ml-auto">
          {new Date(ticket.created_at).toLocaleDateString()}
        </span>
      </div>
    </Link>
  );
}
