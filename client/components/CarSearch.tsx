import React, { useState } from 'react';
import { api } from '../services/api';
import { Car } from '../types';
import { Search, CarFront, Calendar, DollarSign, User, Phone, Hash, AlertCircle, Loader2 } from 'lucide-react';

export const CarSearch: React.FC = () => {
  const [searchId, setSearchId] = useState('');
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId) return;

    setLoading(true);
    setError(null);
    setCar(null);

    try {
      const result = await api.getCar(Number(searchId));
      setCar(result);
    } catch (err) {
      setError('Car not found with this ID');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Search Inventory</h2>
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Hash className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="number"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter Car ID (e.g., 999)"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !searchId}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5"/> : <Search className="w-5 h-5" />}
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg flex items-center gap-2 border border-red-100 dark:border-red-800">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {car && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700 animate-fade-in">
          <div className="bg-primary-600 p-6 flex justify-between items-center text-white">
            <div>
              <h3 className="text-2xl font-bold">{car.name} {car.model}</h3>
              <p className="opacity-90">{car.year} Model</p>
            </div>
            <CarFront className="w-12 h-12 opacity-80" />
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm">
                  <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase">Price</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">${car.price.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm">
                  <div className="w-5 h-5 rounded-full border border-gray-200" style={{ backgroundColor: car.color.toLowerCase() }}></div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase">Color</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{car.color}</p>
                </div>
              </div>

               <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm">
                  <Hash className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase">License Number</p>
                  <p className="text-lg font-mono font-semibold text-gray-900 dark:text-white">{car.number}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
               <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm">
                  <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase">Owner Name</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{car.owner_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm">
                  <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase">Contact</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{car.owner_phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="p-2 bg-white dark:bg-gray-700 rounded-md shadow-sm">
                  <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase">Registered</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(car.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
