import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }[size] || 'w-8 h-8';

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3 text-gray-500 dark:text-gray-400">
      <Loader2 className={`${sizeClasses} animate-spin text-indigo-600 dark:text-indigo-400`} />
      {text && <p className="text-sm font-medium">{text}</p>}
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 animate-pulse space-y-4">
    <div className="flex items-center justify-between">
      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
      <div className="h-6 w-16 bg-gray-200 dark:bg-gray-800 rounded-full"></div>
    </div>
    <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
    <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
    <div className="flex items-center justify-between pt-2">
      <div className="flex -space-x-2">
        <div className="w-7 h-7 rounded-full bg-gray-300 dark:bg-gray-700"></div>
        <div className="w-7 h-7 rounded-full bg-gray-300 dark:bg-gray-700"></div>
      </div>
      <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-16"></div>
    </div>
  </div>
);

export default LoadingSpinner;
