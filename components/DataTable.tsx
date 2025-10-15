
import React, { useState, useMemo } from 'react';
import { Review } from '../types';
import { SortAscIcon, SortDescIcon } from './Icons';

interface DataTableProps {
  data: Review[];
}

type SortKey = keyof Review;
type SortOrder = 'asc' | 'desc';

const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [sortKey, setSortKey] = useState<SortKey>('rating');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];

      if (valA < valB) {
        return sortOrder === 'asc' ? -1 : 1;
      }
      if (valA > valB) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [data, sortKey, sortOrder]);

  const getSentimentClass = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return 'bg-green-500/20 text-green-300';
      case 'negative':
        return 'bg-red-500/20 text-red-300';
      case 'neutral':
        return 'bg-yellow-500/20 text-yellow-300';
      default:
        return 'bg-gray-500/20 text-gray-300';
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortOrder === 'asc' ? <SortAscIcon /> : <SortDescIcon />;
  };

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-800 rounded-md border border-gray-700">
        <p className="text-gray-500">Data warehouse is empty.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-h-96 overflow-auto bg-gray-800 rounded-md border border-gray-700">
      <table className="w-full text-sm text-left text-gray-300">
        <thead className="text-xs text-gray-400 uppercase bg-gray-700/50 sticky top-0">
          <tr>
            <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => handleSort('productName')}>
              <div className="flex items-center gap-1">Product {renderSortIcon('productName')}</div>
            </th>
            <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => handleSort('rating')}>
               <div className="flex items-center gap-1">Rating {renderSortIcon('rating')}</div>
            </th>
            <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => handleSort('sentiment')}>
               <div className="flex items-center gap-1">Sentiment {renderSortIcon('sentiment')}</div>
            </th>
            <th scope="col" className="px-4 py-3">
              Summary
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedData.map((row, index) => (
            <tr key={index} className="border-b border-gray-700 hover:bg-gray-700/50">
              <td className="px-4 py-3 font-medium">{row.productName}</td>
              <td className="px-4 py-3 text-center">{row.rating}/5</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSentimentClass(row.sentiment)}`}>
                  {row.sentiment}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-400">{row.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
