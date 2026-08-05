import React, { useEffect, useState, useCallback } from 'react';
import { StatisticsCards } from '../components/StatisticsCards';
import { SearchBar } from '../components/SearchBar';
import { StatusFilter } from '../components/StatusFilter';
import { TicketTable } from '../components/TicketTable';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { CreateTicketModal } from '../components/CreateTicketModal';
import { TicketService } from '../services/api';
import { Ticket, TicketStats } from '../types';
import { useToast } from '../context/ToastContext';
import { RefreshCw, Plus, Ticket as TicketIcon } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<TicketStats>({ total: 0, open: 0, in_progress: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const [ticketList, statsData] = await Promise.all([
        TicketService.getTickets({
          status: statusFilter,
          category: categoryFilter,
          search: searchTerm,
        }),
        TicketService.getStats(),
      ]);

      setTickets(ticketList);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      showToast('error', 'Network Error', 'Failed to retrieve tickets from server.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, categoryFilter, searchTerm, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChangeInline = async (ticketId: string, newStatus: Ticket['status']) => {
    try {
      await TicketService.updateStatus(ticketId, newStatus);
      showToast('success', 'Status Updated', `Ticket ${ticketId} status changed to ${newStatus}.`);
      fetchData(true);
    } catch (err) {
      showToast('error', 'Update Error', `Failed to update status for ${ticketId}.`);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <TicketIcon className="w-6 h-6 text-blue-600" />
            Support Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor incoming customer requests, prioritize urgent cases, and track resolution metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="p-2 text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create Ticket</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <StatisticsCards
        stats={stats}
        currentFilter={statusFilter}
        onSelectFilter={(status) => setStatusFilter(status)}
      />

      {/* Filters & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCategory={categoryFilter}
          onCategoryChange={setCategoryFilter}
          resultCount={tickets.length}
        />

        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <StatusFilter
            currentStatus={statusFilter}
            onStatusChange={setStatusFilter}
            counts={{
              all: stats.total,
              open: stats.open,
              in_progress: stats.in_progress,
              closed: stats.closed,
            }}
          />

          {(statusFilter !== 'All' || categoryFilter !== 'All' || searchTerm !== '') && (
            <button
              onClick={() => {
                setStatusFilter('All');
                setCategoryFilter('All');
                setSearchTerm('');
              }}
              className="text-xs text-blue-600 font-semibold hover:underline self-start sm:self-auto cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Ticket Table / Loading */}
      {loading ? (
        <LoadingSpinner text="Loading customer tickets..." />
      ) : (
        <TicketTable tickets={tickets} onStatusChange={handleStatusChangeInline} />
      )}

      {/* Create Ticket Modal */}
      <CreateTicketModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchData(true)}
      />
    </div>
  );
};
