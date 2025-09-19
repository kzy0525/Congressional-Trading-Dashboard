'use client';

import { useState, useCallback } from 'react';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { QuiverQuantRow, Trade, Politician } from '../types';

interface CSVUploadProps {
  onTradesProcessed: (file: File) => void;
}

export default function CSVUpload({ onTradesProcessed }: CSVUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [processedCount, setProcessedCount] = useState(0);

  const parseCSV = (csvText: string): QuiverQuantRow[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const rows: QuiverQuantRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      if (values.length !== headers.length) continue;

      const row: QuiverQuantRow = {} as QuiverQuantRow;
      headers.forEach((header, index) => {
        row[header as keyof QuiverQuantRow] = values[index];
      });
      rows.push(row);
    }

    return rows;
  };

  const processTrades = (rows: QuiverQuantRow[]): Trade[] => {
    const politicians = new Map<string, Politician>();
    const trades: Trade[] = [];

    rows.forEach((row, index) => {
      try {
        // Create or get politician
        const politicianId = `${row.Politician}-${row.Chamber}-${row.State}`;
        if (!politicians.has(politicianId)) {
          politicians.set(politicianId, {
            id: politicianId,
            name: row.Politician,
            party: row.Party as 'Democrat' | 'Republican' | 'Independent',
            chamber: row.Chamber as 'House' | 'Senate',
            state: row.State,
            district: row.District || undefined,
            committees: row.Committee ? row.Committee.split(';').map(c => c.trim()) : [],
          });
        }

        const politician = politicians.get(politicianId)!;

        // Parse trade data
        const tradeDate = new Date(row.Date);
        const filingDate = new Date(row['Filing Date']);
        const filingDelay = Math.floor((filingDate.getTime() - tradeDate.getTime()) / (1000 * 60 * 60 * 24));

        // Parse amount (remove $ and commas)
        const amountStr = row.Amount.replace(/[$,]/g, '');
        const tradeSize = parseFloat(amountStr);

        // Determine trade type
        const tradeType = row.Transaction.toLowerCase().includes('buy') || 
                         row.Transaction.toLowerCase().includes('purchase') ? 'Buy' : 'Sell';

        // Mock scoring (will be replaced with actual scoring engine)
        const committeeAlignment = Math.random() * 0.8 + 0.2; // 0.2-1.0
        const politicianSuccessScore = Math.random() * 0.8 + 0.2; // 0.2-1.0
        const tradeSizeSignal = Math.min(tradeSize / 1000000, 1); // Normalize by $1M
        const compositeScore = (committeeAlignment * 0.4 + politicianSuccessScore * 0.4 + tradeSizeSignal * 0.2);

        // Generate mock AI explanation
        const aiExplanation = `${politician.name} disclosed a $${tradeSize.toLocaleString()} ${tradeType.toLowerCase()} of ${row.Ticker}. ${
          politician.committees.length > 0 
            ? `As a member of the ${politician.committees[0]} Committee, ${politician.name} may have relevant insights. ` 
            : ''
        }This trade has a composite score of ${Math.round(compositeScore * 100)}% based on committee alignment, historical performance, and trade size.`;

        const trade: Trade = {
          id: `trade-${index}`,
          politicianId,
          politician,
          ticker: row.Ticker,
          companyName: row.Company,
          tradeType,
          tradeSize,
          tradeDate,
          filingDate,
          filingDelay,
          committeeAlignment,
          politicianSuccessScore,
          tradeSizeSignal,
          compositeScore,
          aiExplanation,
          // Mock performance data
          performance30d: Math.random() * 40 - 20, // -20% to +20%
          performance60d: Math.random() * 60 - 30, // -30% to +30%
          performance90d: Math.random() * 80 - 40, // -40% to +40%
        };

        trades.push(trade);
      } catch (error) {
        console.error(`Error processing row ${index}:`, error);
      }
    });

    return trades;
  };

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setErrorMessage('Please upload a CSV file');
      setUploadStatus('error');
      return;
    }

    setIsProcessing(true);
    setUploadStatus('idle');
    setErrorMessage('');

    try {
      // Just pass the file to the parent component for processing
      onTradesProcessed(file);
      setUploadStatus('success');
    } catch (error) {
      console.error('Error processing file:', error);
      setErrorMessage('Error processing CSV file. Please check the format.');
      setUploadStatus('error');
    } finally {
      setIsProcessing(false);
    }
  }, [onTradesProcessed]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  return (
    <div className="bg-dark-800 rounded-lg border border-dark-700 p-6">
      <div className="text-center">
        <Upload className="h-12 w-12 text-primary-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">
          Upload Quiver Quant Data
        </h3>
        <p className="text-gray-400 mb-6">
          Upload a CSV file exported from Quiver Quant to analyze congressional trades
        </p>

        <div
          className={`border-2 border-dashed rounded-lg p-8 transition-colors ${
            isDragOver
              ? 'border-primary-500 bg-primary-500/10'
              : 'border-gray-600 hover:border-primary-500'
          }`}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
        >
          <FileText className="h-8 w-8 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-300 mb-4">
            Drag and drop your CSV file here, or click to browse
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileInput}
            className="hidden"
            id="csv-upload"
          />
          <label
            htmlFor="csv-upload"
            className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg cursor-pointer transition-colors"
          >
            Choose File
          </label>
        </div>

        {isProcessing && (
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
            <span className="text-gray-400">Processing file...</span>
          </div>
        )}

        {uploadStatus === 'success' && (
          <div className="mt-4 flex items-center justify-center space-x-2 text-green-400">
            <CheckCircle className="h-4 w-4" />
            <span>Successfully processed {processedCount} trades</span>
          </div>
        )}

        {uploadStatus === 'error' && (
          <div className="mt-4 flex items-center justify-center space-x-2 text-red-400">
            <AlertCircle className="h-4 w-4" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mt-6 text-sm text-gray-500">
          <p className="mb-2">Expected CSV format:</p>
          <div className="bg-dark-700 rounded p-3 text-left">
            <code className="text-xs">
              Politician, Ticker, Company, Transaction, Amount, Date, Filing Date, Committee, Chamber, Party, State, District
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
