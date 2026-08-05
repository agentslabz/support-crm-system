import React from 'react';
import { Ticket } from '../types';
import { useNavigate } from 'react-router-dom';
import { Copy, Eye, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface TicketTableProps {
  tickets: Ticket[];
  onStatusChange?: (ticketId: string, newStatus: Ticket['status']) => void;
}

export const TicketTable: React.FC<TicketTableProps> = ({ tickets, onStatusChange }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleCopyId = (e: React.MouseEvent, ticketId: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(ticketId);
    showToast('info', 'Copied to Clipboard', `Ticket ID ${ticketId} copied.`);
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return isoStr;
    }
  };

  const getStatusBadge = (status: Ticket['status']) => {
    switch (status) {
      case 'Open':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200/60">
            <AlertCircle className="w-3.5 h-3.5" />
            Open
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200/60">
            <Clock className="w-3.5 h-3.5" />
            In Progress
          </span>
        );
      case 'Closed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Closed
          </span>
        );
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: Ticket['priority']) => {
    switch (priority) {
      case 'Urgent':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200/60">
            Urgent
          </span>
        );
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-100 text-orange-800 border border-orange-200/60">
            High
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-100 text-blue-800 border border-blue-200/60">
            Medium
          </span>
        );
      case 'Low':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200/60">
            Low
          </span>
        );
      default:
        return null;
    }
  };

  if (tickets.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-xl border border-slate-200 shadow-2xs">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
          <Eye className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No Tickets Found</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          There are no tickets matching your current search or filter criteria. Try resetting search parameters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile Card View (< lg screens) */}
      <div className="lg:hidden space-y-3">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            onClick={() => navigate(`/tickets/${ticket.ticket_id}`)}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3 hover:border-blue-300 transition-all cursor-pointer active:scale-[0.99]"
          >
            {/* Header: ID + Copy + Badges */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono font-bold text-xs text-blue-600">
                <span>{ticket.ticket_id}</span>
                <button
                  onClick={(e) => handleCopyId(e, ticket.ticket_id)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
                  title="Copy Ticket ID"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {getPriorityBadge(ticket.priority)}
                {getStatusBadge(ticket.status)}
              </div>
            </div>

            {/* Subject & Category */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 line-clamp-2">
                {ticket.subject}
              </h4>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/60">
                  {ticket.category}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {formatDate(ticket.created_at)}
                </span>
              </div>
            </div>

            {/* Customer & Actions */}
            <div
              className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate">{ticket.customer_name}</p>
                <p className="text-[11px] text-slate-400 truncate">{ticket.customer_email}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onStatusChange && (
                  <select
                    value={ticket.status}
                    onChange={(e) => onStatusChange(ticket.ticket_id, e.target.value as Ticket['status'])}
                    className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg py-1 px-2 text-slate-700 focus:outline-none cursor-pointer"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Closed">Closed</option>
                  </select>
                )}

                <button
                  onClick={() => navigate(`/tickets/${ticket.ticket_id}`)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View (lg+ screens) */}
      <div className="hidden lg:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Ticket ID</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6">Subject</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Priority</th>
                <th className="py-3 px-6">Created</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {tickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => navigate(`/tickets/${ticket.ticket_id}`)}
                  className="hover:bg-slate-50/70 transition-colors cursor-pointer group"
                >
                  {/* Ticket ID */}
                  <td className="py-4 px-6 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 font-mono font-bold text-blue-600">
                      <span>{ticket.ticket_id}</span>
                      <button
                        onClick={(e) => handleCopyId(e, ticket.ticket_id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-600 transition-opacity cursor-pointer"
                        title="Copy Ticket ID"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </td>

                  {/* Customer */}
                  <td className="py-4 px-6 whitespace-nowrap">
                    <div className="font-semibold text-slate-900">{ticket.customer_name}</div>
                    <div className="text-xs text-slate-500">{ticket.customer_email}</div>
                  </td>

                  {/* Subject */}
                  <td className="py-4 px-6">
                    <div className="font-medium text-slate-900 line-clamp-1 max-w-xs sm:max-w-md">
                      {ticket.subject}
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {ticket.category}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-4 px-6 whitespace-nowrap">
                    {getStatusBadge(ticket.status)}
                  </td>

                  {/* Priority */}
                  <td className="py-4 px-6 whitespace-nowrap">
                    {getPriorityBadge(ticket.priority)}
                  </td>

                  {/* Date */}
                  <td className="py-4 px-6 whitespace-nowrap text-slate-500 font-medium">
                    {formatDate(ticket.created_at)}
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-6 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      {onStatusChange && (
                        <select
                          value={ticket.status}
                          onChange={(e) => onStatusChange(ticket.ticket_id, e.target.value as Ticket['status'])}
                          className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg py-1 px-2.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Closed">Closed</option>
                        </select>
                      )}

                      <button
                        onClick={() => navigate(`/tickets/${ticket.ticket_id}`)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
