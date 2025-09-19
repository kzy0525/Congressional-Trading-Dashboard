'use client';

import { useState } from 'react';
import type { ScoringWeights } from '../types';
import { Sliders, RotateCcw } from 'lucide-react';

interface ScoringWeightsProps {
  weights: ScoringWeights;
  onWeightsChange: (weights: ScoringWeights) => void;
}

export default function ScoringWeights({ weights, onWeightsChange }: ScoringWeightsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleWeightChange = (factor: keyof ScoringWeights, value: number) => {
    const newWeights = { ...weights, [factor]: value };
    
    // Normalize weights to sum to 1.0
    const total = Object.values(newWeights).reduce((sum, w) => sum + w, 0);
    if (total > 0) {
      const normalizedWeights = Object.fromEntries(
        Object.entries(newWeights).map(([key, val]) => [key, val / total])
      ) as unknown as ScoringWeights;
      onWeightsChange(normalizedWeights);
    }
  };

  const resetToDefaults = () => {
    const defaultWeights: ScoringWeights = {
      committeeAlignment: 0.4,
      politicianSuccessScore: 0.4,
      tradeSizeSignal: 0.2,
      filingSpeed: 0.0,
      consensusAcrossPoliticians: 0.0,
      newTickerFlag: 0.0,
      sectorMomentum: 0.0,
      portfolioOverlap: 0.0,
      tradeTypePreference: 0.0,
      chamberPartyWeighting: 0.0,
    };
    onWeightsChange(defaultWeights);
  };

  const weightFactors = [
    { key: 'committeeAlignment' as keyof ScoringWeights, label: 'Committee Alignment', description: 'How well the trade aligns with politician\'s committee assignments' },
    { key: 'politicianSuccessScore' as keyof ScoringWeights, label: 'Politician Success Score', description: 'Historical trading performance of the politician' },
    { key: 'tradeSizeSignal' as keyof ScoringWeights, label: 'Trade Size Signal', description: 'Significance based on the dollar amount of the trade' },
    { key: 'filingSpeed' as keyof ScoringWeights, label: 'Filing Speed', description: 'How quickly the trade was disclosed after execution' },
    { key: 'consensusAcrossPoliticians' as keyof ScoringWeights, label: 'Consensus Across Politicians', description: 'How many other politicians traded the same ticker' },
    { key: 'newTickerFlag' as keyof ScoringWeights, label: 'New Ticker Flag', description: 'Whether this is a new ticker for the politician' },
    { key: 'sectorMomentum' as keyof ScoringWeights, label: 'Sector Momentum', description: 'Recent performance of the sector' },
    { key: 'portfolioOverlap' as keyof ScoringWeights, label: 'Portfolio Overlap', description: 'Overlap with your portfolio holdings' },
    { key: 'tradeTypePreference' as keyof ScoringWeights, label: 'Trade Type Preference', description: 'Your preference for buy vs sell trades' },
    { key: 'chamberPartyWeighting' as keyof ScoringWeights, label: 'Chamber/Party Weighting', description: 'Weighting based on chamber and party affiliation' },
  ];

  const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);

  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Sliders className="h-5 w-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-white">Scoring Weights</h2>
            <span className="text-sm text-gray-400">
              (Total: {Math.round(totalWeight * 100)}%)
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={resetToDefaults}
              className="flex items-center space-x-1 text-sm text-gray-400 hover:text-white transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset to Defaults</span>
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <Sliders className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick weights for main factors */}
        <div className="space-y-4">
          {weightFactors.slice(0, 3).map((factor) => (
            <div key={factor.key}>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-300">
                  {factor.label}
                </label>
                <span className="text-sm text-primary-400">
                  {Math.round(weights[factor.key] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={weights[factor.key]}
                onChange={(e) => handleWeightChange(factor.key, parseFloat(e.target.value))}
                className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer slider"
              />
              <p className="text-xs text-gray-500 mt-1">
                {factor.description}
              </p>
            </div>
          ))}
        </div>

        {/* Expanded weights for all factors */}
        {isExpanded && (
          <div className="mt-6 pt-6 border-t border-dark-700 space-y-4">
            {weightFactors.slice(3).map((factor) => (
              <div key={factor.key}>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-300">
                    {factor.label}
                  </label>
                  <span className="text-sm text-primary-400">
                    {Math.round(weights[factor.key] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={weights[factor.key]}
                  onChange={(e) => handleWeightChange(factor.key, parseFloat(e.target.value))}
                  className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer slider"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {factor.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Weight distribution warning */}
        {Math.abs(totalWeight - 1.0) > 0.01 && (
          <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-sm text-yellow-400">
              Weights will be automatically normalized to sum to 100%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
