'use client';

import { Trade } from '../types';
import { TrendingUp, TrendingDown, Users, Target } from 'lucide-react';

interface StatsCardsProps {
  trades: Trade[];
}

export default function StatsCards({ trades }: StatsCardsProps) {
  const totalTrades = trades.length;
  const buyTrades = trades.filter(t => t.tradeType === 'Buy').length;
  const sellTrades = trades.filter(t => t.tradeType === 'Sell').length;
  const avgScore = trades.length > 0 
    ? trades.reduce((sum, t) => sum + t.compositeScore, 0) / trades.length 
    : 0;
  const highScoreTrades = trades.filter(t => t.compositeScore >= 0.7).length;

  const stats = [
    {
      title: 'Total Trades',
      value: totalTrades.toLocaleString(),
      icon: Target,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Buy Trades',
      value: buyTrades.toLocaleString(),
      icon: TrendingUp,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Sell Trades',
      value: sellTrades.toLocaleString(),
      icon: TrendingDown,
      color: 'text-red-400',
      bgColor: 'bg-red-500/10',
    },
    {
      title: 'High Score Trades',
      value: highScoreTrades.toLocaleString(),
      icon: Users,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className="bg-dark-800 rounded-lg p-6 border border-dark-700 card-hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400 mb-1">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-white">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
