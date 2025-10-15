
import React, { ReactNode } from 'react';
import Loader from './Loader';

interface ETLColumnProps {
  title: string;
  icon: ReactNode;
  description: string;
  isLoading: boolean;
  isDone: boolean;
  children: ReactNode;
}

const ETLColumn: React.FC<ETLColumnProps> = ({ title, icon, description, isLoading, isDone, children }) => {
  const statusColor = isDone ? 'border-green-500' : 'border-gray-700';
  const headerBgColor = isDone ? 'bg-green-800/20' : 'bg-gray-800/50';

  return (
    <div className={`flex flex-col bg-gray-800/30 rounded-lg shadow-md border ${statusColor} transition-all duration-500`}>
      <div className={`p-4 rounded-t-lg ${headerBgColor}`}>
        <div className="flex items-center gap-3 mb-2">
          <div className="text-indigo-400">{icon}</div>
          <h2 className="text-xl font-bold">{title}</h2>
          {isLoading && <Loader />}
        </div>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
      <div className="p-4 flex-grow min-h-[24rem]">
        {children}
      </div>
    </div>
  );
};

export default ETLColumn;
