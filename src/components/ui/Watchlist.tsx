import React from 'react';
import type { Movie } from '../../app/app';

interface WatchlistProps {
  items: Movie[];
  onUpdate: (imdbID: string, updates: Partial<Movie>) => void;
  onRemove: (imdbID: string) => void;
}

const Watchlist: React.FC<WatchlistProps> = ({ items, onUpdate, onRemove }) => {
  if (!items.length) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4 text-green-300">Your Wishlist</h2>
        <div className="text-center text-gray-400">
          No movies/series match your wishlist filters.
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-green-300">Your Wishlist</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.imdbID} className="relative rounded-xl border border-indigo-900 bg-gray-900 p-4 shadow-lg">
            <img
              src={item.Poster !== 'N/A' ? item.Poster : '/icon.png'}
              alt={item.Title}
              className="w-32 h-48 object-cover mb-3 rounded mx-auto border border-indigo-700"
            />
            <div className="text-center">
              <h3 className="font-bold text-indigo-100">{item.Title}</h3>
              <p className="text-sm text-indigo-200">
                {item.Year} - {item.Type} - {item.status || 'To Watch'}
              </p>
              <div className="flex justify-center gap-2 mt-3">
                <button
                  onClick={() => onUpdate(item.imdbID, { status: item.status === 'Watched' ? 'To Watch' : 'Watched' })}
                  className="px-3 py-2 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded"
                >
                  Mark as {item.status === 'Watched' ? 'To Watch' : 'Watched'}
                </button>
                <button
                  onClick={() => onRemove(item.imdbID)}
                  className="px-3 py-2 text-xs bg-red-600 hover:bg-red-700 text-white rounded"
                >
                  Remove
                </button>
              </div>
              <div className="mt-3 text-indigo-100">
                <span className="mr-1">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => onUpdate(item.imdbID, { rating: star })}
                    className={item.rating === star ? 'text-yellow-400' : 'text-gray-500 hover:text-yellow-300'}
                  >
                    *
                  </button>
                ))}
                <span className="ml-2 text-sm text-indigo-200">{item.rating || 'N/A'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Watchlist;
