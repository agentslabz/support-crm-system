import React from 'react';
import { LayoutDashboard, PlusCircle, Inbox, Clock, CheckCircle, LifeBuoy, ShieldCheck, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { TicketStats } from '../types';

interface SidebarProps {
  stats?: TicketStats;
  currentFilter?: string;
  onSelectFilter?: (status: string) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  stats,
  currentFilter,
  onSelectFilter,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const handleNavClick = () => {
    if (onCloseMobile) onCloseMobile();
  };

  const handleFilterClick = (status: string) => {
    if (onSelectFilter) onSelectFilter(status);
    if (onCloseMobile) onCloseMobile();
  };

  const renderContent = (isMobile = false) => (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-6">
        {/* Brand section */}
        <div className="px-2 pt-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white shadow-sm">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <div>
              <span className="text-white font-bold text-base tracking-tight">SupportCRM</span>
              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>SaaS Pro Engine</span>
              </div>
            </div>
          </div>

          {isMobile && onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer lg:hidden"
              title="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div>
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Main Navigation
          </p>
          <nav className="space-y-1">
            <NavLink
              to="/"
              end
              onClick={handleNavClick}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isActive && !currentFilter
                    ? 'bg-blue-600/10 text-blue-400 font-bold'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4 text-blue-400" />
                <span>Dashboard</span>
              </div>
              {stats && (
                <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-slate-800 text-slate-300">
                  {stats.total}
                </span>
              )}
            </NavLink>

            <NavLink
              to="/tickets/new"
              onClick={handleNavClick}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-blue-600/10 text-blue-400 font-bold'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <div className="flex items-center gap-2.5">
                <PlusCircle className="w-4 h-4 text-slate-400" />
                <span>Create Ticket</span>
              </div>
            </NavLink>
          </nav>
        </div>

        {onSelectFilter && (
          <div>
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Status Views
            </p>
            <div className="space-y-1">
              <button
                onClick={() => handleFilterClick('All')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  currentFilter === 'All' || !currentFilter
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Inbox className="w-4 h-4 text-slate-400" />
                  <span>All Tickets</span>
                </div>
                {stats && <span className="text-[11px] text-slate-400">{stats.total}</span>}
              </button>

              <button
                onClick={() => handleFilterClick('Open')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  currentFilter === 'Open'
                    ? 'bg-amber-500/10 text-amber-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>Open</span>
                </div>
                {stats && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-950/80 text-amber-300">
                    {stats.open}
                  </span>
                )}
              </button>

              <button
                onClick={() => handleFilterClick('In Progress')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  currentFilter === 'In Progress'
                    ? 'bg-blue-500/10 text-blue-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span>In Progress</span>
                </div>
                {stats && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-blue-950/80 text-blue-300">
                    {stats.in_progress}
                  </span>
                )}
              </button>

              <button
                onClick={() => handleFilterClick('Closed')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  currentFilter === 'Closed'
                    ? 'bg-emerald-500/10 text-emerald-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Closed</span>
                </div>
                {stats && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-950/80 text-emerald-300">
                    {stats.closed}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white shadow-xs">
            JD
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">Jane Doe</p>
            <p className="text-[11px] text-slate-400 truncate">Senior Agent</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-slate-900 flex-col justify-between border-r border-slate-800 p-4 h-full">
        {renderContent(false)}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden">
          {/* Overlay */}
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          />

          {/* Drawer */}
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 p-4 flex flex-col justify-between shadow-2xl transition-transform animate-in slide-in-from-left duration-200">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
