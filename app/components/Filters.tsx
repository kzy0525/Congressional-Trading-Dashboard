'use client';

import { useState } from 'react';
import { DashboardFilters } from '../types';
import { Filter, X, Calendar, Sliders } from 'lucide-react';

interface FiltersProps {
  filters: DashboardFilters;
  onFiltersChange: (filters: Partial<DashboardFilters>) => void;
  totalTrades: number;
  filteredTrades: number;
}

export default function Filters({ 
  filters, 
  onFiltersChange, 
  totalTrades, 
  filteredTrades 
}: FiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const sectors = [
    'Technology', 'Healthcare', 'Financial Services', 'Energy', 
    'Consumer Discretionary', 'Industrials', 'Materials', 'Utilities'
  ];

  const chambers = ['House', 'Senate'] as const;
  const parties = ['Democrat', 'Republican', 'Independent'] as const;
  const tradeTypes = ['Buy', 'Sell'] as const;

  const handleSectorToggle = (sector: string) => {
    const newSectors = filters.sectors.includes(sector)
      ? filters.sectors.filter(s => s !== sector)
      : [...filters.sectors, sector];
    onFiltersChange({ sectors: newSectors });
  };

  const handleChamberToggle = (chamber: 'House' | 'Senate') => {
    const newChambers = filters.chambers.includes(chamber)
      ? filters.chambers.filter(c => c !== chamber)
      : [...filters.chambers, chamber];
    onFiltersChange({ chambers: newChambers });
  };

  const handlePartyToggle = (party: 'Democrat' | 'Republican' | 'Independent') => {
    const newParties = filters.parties.includes(party)
      ? filters.parties.filter(p => p !== party)
      : [...filters.parties, party];
    onFiltersChange({ parties: newParties });
  };

  const handleTradeTypeToggle = (tradeType: 'Buy' | 'Sell') => {
    const newTradeTypes = filters.tradeTypes.includes(tradeType)
      ? filters.tradeTypes.filter(t => t !== tradeType)
      : [...filters.tradeTypes, tradeType];
    onFiltersChange({ tradeTypes: newTradeTypes });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      sectors: [],
      chambers: [],
      parties: [],
      tradeTypes: ['Buy', 'Sell'],
      scoreThreshold: 0,
      dateRange: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        end: new Date(),
      },
    });
  };

  const activeFiltersCount = 
    filters.sectors.length + 
    filters.chambers.length + 
    filters.parties.length + 
    (filters.tradeTypes.length !== 2 ? 1 : 0) +
    (filters.scoreThreshold > 0 ? 1 : 0);

  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-white">Filters</h2>
            <span className="text-sm text-gray-400">
              ({filteredTrades} of {totalTrades} trades)
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {activeFiltersCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Clear all
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <Sliders className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="space-y-4">
          {/* Score Threshold */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Minimum Score: {Math.round(filters.scoreThreshold * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={filters.scoreThreshold}
              onChange={(e) => onFiltersChange({ 
                scoreThreshold: parseFloat(e.target.value) 
              })}
              className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          {/* Trade Types */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Trade Types
            </label>
            <div className="flex space-x-2">
              {tradeTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => handleTradeTypeToggle(type)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    filters.tradeTypes.includes(type)
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Expanded Filters */}
        {isExpanded && (
          <div className="mt-6 pt-6 border-t border-dark-700 space-y-6">
            {/* Sectors */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sectors
              </label>
              <div className="flex flex-wrap gap-2">
                {sectors.map((sector) => (
                  <button
                    key={sector}
                    onClick={() => handleSectorToggle(sector)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      filters.sectors.includes(sector)
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                    }`}
                  >
                    {sector}
                  </button>
                ))}
              </div>
            </div>

            {/* Chambers */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Chambers
              </label>
              <div className="flex space-x-2">
                {chambers.map((chamber) => (
                  <button
                    key={chamber}
                    onClick={() => handleChamberToggle(chamber)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      filters.chambers.includes(chamber)
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                    }`}
                  >
                    {chamber}
                  </button>
                ))}
              </div>
            </div>

            {/* Parties */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Parties
              </label>
              <div className="flex space-x-2">
                {parties.map((party) => (
                  <button
                    key={party}
                    onClick={() => handlePartyToggle(party)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      filters.parties.includes(party)
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                    }`}
                  >
                    {party}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
