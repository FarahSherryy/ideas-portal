import React from 'react';
import { SortOption, IdeaStatus } from '../../types';
import { Filter, SortDesc } from 'lucide-react';

interface FilterBarProps {
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  filterByStatus: IdeaStatus | 'all';
  onFilterChange: (status: IdeaStatus | 'all') => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  totalCount: number;
}

const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'needs-review', label: 'Needs Review' },
  { value: 'under-consideration', label: 'Under Consideration' },
  { value: 'planned', label: 'Planned' },
  { value: 'in-development', label: 'In Development' },
  { value: 'completed', label: 'Completed' },
  { value: 'wont-implement', label: "Won't Implement" }
];

const sortOptions = [
  { value: 'recent', label: 'Recent' },
  { value: 'trending', label: 'Trending' },
  { value: 'popular', label: 'Popular' },
  { value: 'updated', label: 'Recently Updated' }
];

export const FilterBar: React.FC<FilterBarProps> = ({
  sortBy,
  onSortChange,
  filterByStatus,
  onFilterChange,
  searchTerm,
  onSearchChange,
  totalCount
}) => {
  return (
    <div className="bg-white border-b border-slate-200 p-4">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <input 
              type="search"
              placeholder="Search ideas..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-48 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <SortDesc className="h-4 w-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">Filter by:</span>
            <select
              value={filterByStatus}
              onChange={(e) => onFilterChange(e.target.value as IdeaStatus | 'all')}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-sm text-slate-500">
          Showing {totalCount} {totalCount === 1 ? 'idea' : 'ideas'}
        </div>
      </div>
    </div>
  );
};