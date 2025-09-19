import React from 'react';
import type { Movie } from '../../app/app';

interface WatchlistProps {
  items: Movie[];
  onUpdate: (imdbID: string, updates: Partial<Movie>) => void;
  onRemove: (imdbID: string) => void;
}

const Watchlist: React.FC<WatchlistProps> = ({ items, onUpdate, onRemove }) => {
  if (!items.length) return <div className="text-center text-gray-500">No movies/series in your watchlist.</div>;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Your Watchlist</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.imdbID} className="relative">
            <img src={item.Poster !== 'N/A' ? item.Poster : '/icon.png'} alt={item.Title} className="w-32 h-48 object-cover mb-2 rounded mx-auto" />
            <div className="text-center">
              <h3 className="font-bold">{item.Title}</h3>
              <p className="text-sm text-gray-600">{item.Year} • {item.Type}</p>
              <div className="flex justify-center gap-2 mt-1">
                <button onClick={() => onUpdate(item.imdbID, { status: item.status === 'Watched' ? 'To Watch' : 'Watched' })} className="px-2 py-1 text-xs bg-blue-500 text-white rounded">
                  Mark as {item.status === 'Watched' ? 'To Watch' : 'Watched'}
                </button>
                <button onClick={() => onRemove(item.imdbID)} className="px-2 py-1 text-xs bg-red-500 text-white rounded">Remove</button>
              </div>
              <div className="mt-2">
                <span>Rating: </span>
                {[1,2,3,4,5].map(star => (
                  <button key={star} onClick={() => onUpdate(item.imdbID, { rating: star })} className={item.rating === star ? 'text-yellow-500' : 'text-gray-400'}>★</button>
                ))}
                <span className="ml-2">{item.rating || 'N/A'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Watchlist;
