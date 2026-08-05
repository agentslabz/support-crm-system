import React from 'react';
import { TicketStatus } from '../types';

interface StatusFilterProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  counts?: {
    all: number;
    open: number;
    in_progress: number;
    closed: number;
  };
}

export const StatusFilter: React.FC<StatusFilterProps> = ({
  currentStatus,
  onStatusChange,
  counts,
}) => {
  const tabs = [
    { id: 'All', label: 'All Tickets', count: counts?.all },
    { id: 'Open', label: 'Open', count: counts?.open, color: 'bg-amber-500' },
    { id: 'In Progress', label: 'In Progress', count: counts?.in_progress, color: 'bg-blue-500' },
    { id: 'Closed', label: 'Closed', count: counts?.closed, color: 'bg-emerald-500' },
  ];

  return (
    <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg overflow-x-auto w-full sm:w-auto border border-slate-200/60">
      {tabs.map((tab) => {
        const isActive = currentStatus === tab.id || (!currentStatus && tab.id === 'All');

        return (
          <button
            key={tab.id}
            onClick={() => onStatusChange(tab.id)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              isActive
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.color && <span className={`w-2 h-2 rounded-full ${tab.color}`} />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
