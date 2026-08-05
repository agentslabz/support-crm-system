import React from 'react';
import { TicketStats } from '../types';
import { Ticket, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

interface StatisticsCardsProps {
  stats: TicketStats;
  currentFilter?: string;
  onSelectFilter?: (status: string) => void;
}

export const StatisticsCards: React.FC<StatisticsCardsProps> = ({
  stats,
  currentFilter,
  onSelectFilter,
}) => {
  const cards = [
    {
      id: 'All',
      title: 'Total Tickets',
      count: stats.total,
      icon: Ticket,
      bgColor: 'bg-slate-100',
      textColor: 'text-slate-700',
      borderColor: 'border-slate-300',
      badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
      badgeText: 'All Records',
    },
    {
      id: 'Open',
      title: 'Open Tickets',
      count: stats.open,
      icon: AlertCircle,
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600',
      borderColor: 'border-amber-300',
      badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
      badgeText: 'Needs Attention',
    },
    {
      id: 'In Progress',
      title: 'In Progress',
      count: stats.in_progress,
      icon: Clock,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-300',
      badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
      badgeText: 'Under Review',
    },
    {
      id: 'Closed',
      title: 'Closed Tickets',
      count: stats.closed,
      icon: CheckCircle2,
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      borderColor: 'border-emerald-300',
      badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badgeText: 'Resolved',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = currentFilter === card.id || (!currentFilter && card.id === 'All');

        return (
          <button
            key={card.id}
            onClick={() => onSelectFilter && onSelectFilter(card.id)}
            className={`text-left p-3.5 sm:p-5 rounded-xl border bg-white transition-all cursor-pointer group shadow-2xs ${
              isSelected
                ? `ring-2 ring-blue-500/80 shadow-xs ${card.borderColor}`
                : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
                {card.title}
              </span>
              <div className={`p-1.5 sm:p-2 rounded-lg shrink-0 ${card.bgColor} ${card.textColor}`}>
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>

            <div className="mt-2 sm:mt-3 flex items-baseline justify-between gap-1">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {card.count}
              </span>
              <span className={`text-[10px] sm:text-[11px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-md border hidden xs:inline-block ${card.badgeBg}`}>
                {card.badgeText}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
