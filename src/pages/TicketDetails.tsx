import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TicketService } from '../services/api';
import { Ticket, Note, TicketStatus } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import {
  ArrowLeft,
  Copy,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Mail,
  Calendar,
  MessageSquare,
  Send,
  Tag,
  Flame,
} from 'lucide-react';

export const TicketDetails: React.FC = () => {
  const { ticket_id } = useParams<{ ticket_id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  // Note creation form
  const [newNote, setNewNote] = useState('');
  const [authorName, setAuthorName] = useState('Support Agent');
  const [addingNote, setAddingNote] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchTicketDetails = useCallback(async () => {
    if (!ticket_id) return;
    setLoading(true);
    try {
      const data = await TicketService.getTicketById(ticket_id);
      setTicket(data.ticket);
      setNotes(data.notes);
    } catch (err: any) {
      console.error('Error loading ticket:', err);
      showToast('error', 'Ticket Not Found', `Could not find ticket ${ticket_id}.`);
    } finally {
      setLoading(false);
    }
  }, [ticket_id, showToast]);

  useEffect(() => {
    fetchTicketDetails();
  }, [fetchTicketDetails]);

  const handleCopyId = () => {
    if (ticket) {
      navigator.clipboard.writeText(ticket.ticket_id);
      showToast('info', 'Copied to Clipboard', `Ticket ID ${ticket.ticket_id} copied.`);
    }
  };

  const handleUpdateStatus = async (newStatus: TicketStatus) => {
    if (!ticket || ticket.status === newStatus) return;

    setStatusUpdating(true);
    try {
      const updated = await TicketService.updateStatus(ticket.ticket_id, newStatus);
      setTicket(updated);
      showToast('success', 'Status Updated', `Ticket status changed to ${newStatus}.`);
      // Reload notes list to show the status log
      const freshData = await TicketService.getTicketById(ticket.ticket_id);
      setNotes(freshData.notes);
    } catch (err) {
      showToast('error', 'Update Error', 'Failed to update ticket status.');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !ticket) return;

    setAddingNote(true);
    try {
      const createdNote = await TicketService.addNote(
        ticket.ticket_id,
        newNote,
        authorName || 'Support Agent'
      );
      setNotes((prev) => [createdNote, ...prev]);
      setNewNote('');
      showToast('success', 'Note Added', 'Internal support note added to timeline.');
    } catch (err) {
      showToast('error', 'Failed to Add Note', 'Could not save note to database.');
    } finally {
      setAddingNote(false);
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(isoStr));
    } catch {
      return isoStr;
    }
  };

  if (loading) {
    return <LoadingSpinner text="Retrieving ticket details..." />;
  }

  if (!ticket) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Ticket Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested ticket ID <span className="font-mono font-bold">{ticket_id}</span> does not exist or has been deleted.
        </p>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Header / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 text-slate-400 hover:text-slate-600 bg-white border border-slate-200 rounded-lg transition-colors shadow-2xs cursor-pointer shrink-0"
            title="Back to List"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-base sm:text-lg text-blue-600">
                {ticket.ticket_id}
              </span>
              <button
                onClick={handleCopyId}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                title="Copy Ticket ID"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <h1 className="text-base sm:text-xl font-bold text-slate-900 line-clamp-1">
              {ticket.subject}
            </h1>
          </div>
        </div>

        {/* Quick Status Control Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-white p-1 sm:p-1.5 border border-slate-200 rounded-xl shadow-2xs self-start sm:self-auto">
          <span className="text-xs font-semibold text-slate-400 px-2 hidden sm:inline">Status:</span>
          {(['Open', 'In Progress', 'Closed'] as TicketStatus[]).map((st) => (
            <button
              key={st}
              disabled={statusUpdating}
              onClick={() => handleUpdateStatus(st)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                ticket.status === st
                  ? st === 'Open'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : st === 'In Progress'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Detail Cards + Notes Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left Column (2 Cols): Ticket Summary & Description */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Main Description Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 flex items-center gap-1 border border-slate-200/60">
                  <Tag className="w-3 h-3 text-slate-400" />
                  {ticket.category}
                </span>

                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 border ${
                    ticket.priority === 'Urgent'
                      ? 'bg-rose-100 text-rose-800 border-rose-200/60'
                      : ticket.priority === 'High'
                      ? 'bg-orange-100 text-orange-800 border-orange-200/60'
                      : 'bg-blue-100 text-blue-800 border-blue-200/60'
                  }`}
                >
                  <Flame className="w-3 h-3" />
                  {ticket.priority} Priority
                </span>
              </div>

              <div className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                <span>Opened {formatDate(ticket.created_at)}</span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Issue Description</h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>
          </div>

          {/* Internal Notes Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <span>Internal Notes & Activity</span>
              </h3>
              <span className="text-xs text-slate-400 font-medium">{notes.length} log items</span>
            </div>

            {/* Add Note Form */}
            <form onSubmit={handleAddNote} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Add Internal Note
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Agent Name"
                  className="px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 font-medium"
                />
              </div>

              <textarea
                rows={3}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Log internal details, client responses, or troubleshooting findings..."
                className="w-full p-3 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={addingNote || !newNote.trim()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{addingNote ? 'Saving...' : 'Post Note'}</span>
                </button>
              </div>
            </form>

            {/* Notes Timeline List */}
            <div className="space-y-3 pt-2">
              {notes.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No internal notes logged yet.</p>
              ) : (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-blue-600" />
                        {note.author_name}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">{formatDate(note.created_at)}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed pl-5 border-l-2 border-blue-500">
                      {note.note_text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Customer Profile & Metadata Sidebar */}
        <div className="space-y-6">
          {/* Customer Profile Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
              Customer Information
            </h3>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-sm">
                {ticket.customer_name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">{ticket.customer_name}</h4>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3 text-slate-400" />
                  {ticket.customer_email}
                </p>
              </div>
            </div>

            <div className="pt-2 text-xs space-y-2 text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Status</span>
                <span className="font-semibold text-slate-900">{ticket.status}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Category</span>
                <span className="font-semibold text-slate-900">{ticket.category}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400 font-medium">Priority</span>
                <span className="font-semibold text-slate-900">{ticket.priority}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400 font-medium">Last Updated</span>
                <span className="font-medium text-slate-500">{formatDate(ticket.updated_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
