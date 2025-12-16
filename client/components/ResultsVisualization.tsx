import React, { useMemo } from 'react';
import { Car } from '../types';

interface ResultsVisualizationProps {
  cars: Car[];
}

export const ResultsVisualization: React.FC<ResultsVisualizationProps> = ({ cars }) => {
  const { countByYear, countByName, minPrice, maxPrice, avgPrice, total } = useMemo(() => {
    const byYear: Record<number, number> = {};
    const byName: Record<string, number> = {};
    let minP = Number.POSITIVE_INFINITY;
    let maxP = 0;
    let sum = 0;

    for (const c of cars) {
      byYear[c.year] = (byYear[c.year] || 0) + 1;
      byName[c.name] = (byName[c.name] || 0) + 1;
      minP = Math.min(minP, c.price);
      maxP = Math.max(maxP, c.price);
      sum += c.price;
    }
    const totalCount = cars.length;

    const sortedYear = Object.entries(byYear)
      .map(([y, n]) => ({ year: Number(y), count: n as number }))
      .sort((a, b) => b.count - a.count || b.year - a.year)
      .slice(0, 6);

    const sortedName = Object.entries(byName)
      .map(([name, n]) => ({ name, count: n as number }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 6);

    return {
      countByYear: sortedYear,
      countByName: sortedName,
      minPrice: isFinite(minP) ? minP : 0,
      maxPrice: maxP,
      avgPrice: totalCount ? Math.round(sum / totalCount) : 0,
      total: totalCount,
    };
  }, [cars]);

  const percent = (n: number, max: number) => (max ? Math.max(6, Math.round((n / max) * 100)) : 0);

  const maxYearCount = useMemo(
    () => (countByYear.length ? Math.max(...countByYear.map((x) => x.count)) : 0),
    [countByYear]
  );
  const maxNameCount = useMemo(
    () => (countByName.length ? Math.max(...countByName.map((x) => x.count)) : 0),
    [countByName]
  );

  return (
    <div className="max-w-4xl mx-auto mt-6 grid gap-6 md:grid-cols-2">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-baseline justify-between mb-3">
          <h4 className="font-semibold text-gray-800 dark:text-gray-100">Summary</h4>
          <span className="text-sm text-gray-500 dark:text-gray-400">{total} cars</span>
        </div>
        <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <div className="flex justify-between"><span>Min Price</span><span className="font-medium">${minPrice.toLocaleString()}</span></div>
          <div className="flex justify-between"><span>Avg Price</span><span className="font-medium">${avgPrice.toLocaleString()}</span></div>
          <div className="flex justify-between"><span>Max Price</span><span className="font-medium">${maxPrice.toLocaleString()}</span></div>
          <div className="mt-3">
            <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded relative">
              {maxPrice > minPrice && (
                <>
                  <div
                    className="absolute top-0 h-2 bg-primary-500 rounded"
                    style={{ width: '100%', opacity: 0.25 }}
                    aria-hidden
                  />
                  <div
                    className="absolute top-0 h-2 bg-primary-500/70 rounded"
                    style={{ left: '0%', width: '100%' }}
                    aria-hidden
                  />
                  <div
                    className="absolute -top-1 w-0.5 h-4 bg-green-500"
                    style={{ left: '0%' }}
                    title={`Min $${minPrice.toLocaleString()}`}
                  />
                  <div
                    className="absolute -top-1 w-0.5 h-4 bg-yellow-500"
                    style={{ left: `${Math.min(100, Math.max(0, ((avgPrice - minPrice) / (maxPrice - minPrice)) * 100))}%` }}
                    title={`Avg $${avgPrice.toLocaleString()}`}
                  />
                  <div
                    className="absolute -top-1 w-0.5 h-4 bg-red-500"
                    style={{ left: '100%' }}
                    title={`Max $${maxPrice.toLocaleString()}`}
                  />
                </>
              )}
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 dark:text-gray-400 mt-1">
              <span>${minPrice.toLocaleString()}</span>
              <span>${maxPrice.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
        <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Top Years</h4>
        <div className="space-y-2">
          {countByYear.map((y) => (
            <div key={y.year} className="flex items-center gap-2">
              <span className="w-12 text-xs text-gray-500 dark:text-gray-400">{y.year}</span>
              <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded">
                <div
                  className="h-3 bg-primary-500 rounded"
                  style={{ width: `${percent(y.count, maxYearCount)}%` }}
                />
              </div>
              <span className="w-8 text-right text-xs text-gray-600 dark:text-gray-300">{y.count}</span>
            </div>
          ))}
          {!countByYear.length && (
            <p className="text-xs text-gray-500 dark:text-gray-400">No year distribution.</p>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4 md:col-span-2">
        <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Top Makes</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {countByName.map((n) => (
            <div key={n.name} className="flex items-center gap-2">
              <span className="w-20 text-xs text-gray-500 dark:text-gray-400 truncate">{n.name}</span>
              <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded">
                <div
                  className="h-3 bg-primary-400 rounded"
                  style={{ width: `${percent(n.count, maxNameCount)}%` }}
                />
              </div>
              <span className="w-8 text-right text-xs text-gray-600 dark:text-gray-300">{n.count}</span>
            </div>
          ))}
          {!countByName.length && (
            <p className="text-xs text-gray-500 dark:text-gray-400">No make distribution.</p>
          )}
        </div>
      </div>
    </div>
  );
};
