import React from 'react';
import { LifeBuoy, Menu, Plus, RotateCcw, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { TicketService } from '../services/api';
import { useToast } from '../context/ToastContext';

interface NavbarProps {
  onOpenCreateModal?: () => void;
  onRefresh?: () => void;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCreateModal,
  onRefresh,
  onToggleMobileMenu,
}) => {
  const { showToast } = useToast();
  const location = useLocation();

  const handleResetDemoData = async () => {
    try {
      await TicketService.seedData();
      showToast('success', 'Demo Data Reset', 'The support database was re-seeded with fresh demo tickets.');
      if (onRefresh) onRefresh();
    } catch (err) {
      showToast('error', 'Reset Failed', 'Could not re-seed demo data.');
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between shrink-0 shadow-xs z-20">
      {/* Mobile Menu Button & Brand */}
      <div className="flex items-center gap-2 sm:gap-3">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Toggle Menu"
            aria-label="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:bg-blue-700 transition-colors">
            <LifeBuoy className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 tracking-tight text-sm sm:text-base">
                Support CRM
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80">
                <ShieldCheck className="w-3 h-3 text-blue-600" />
                Live Agent Workspace
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        <button
          onClick={handleResetDemoData}
          title="Reset Demo Database"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200/60 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo</span>
        </button>

        <Link
          to="/tickets/new"
          className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
            location.pathname === '/tickets/new'
              ? 'bg-blue-50 text-blue-700 border-blue-200'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          New Ticket Form
        </Link>

        {onOpenCreateModal && (
          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden xs:inline sm:inline">New Ticket</span>
            <span className="xs:hidden sm:hidden">New</span>
          </button>
        )}

        <div className="h-6 w-px bg-slate-200 mx-0.5 sm:mx-1 hidden xs:block" />

        {/* User Profile Avatar */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center font-bold text-xs text-blue-700 shadow-2xs">
            JD
          </div>
        </div>
      </div>
    </header>
  );
};
