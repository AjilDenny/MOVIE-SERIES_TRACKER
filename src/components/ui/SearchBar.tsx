import React, { useState, useEffect } from 'react';
import type { Movie } from '../../app/app';

interface SearchBarProps {
  onSearch: (query: string) => void;
  results?: Movie[];
  onAddToWishlist?: (movie: Movie) => void;
  wishlist?: Movie[];
  liveSuggestions?: boolean;
}


const SearchBar: React.FC<SearchBarProps> = ({ onSearch, results = [], onAddToWishlist, wishlist = [], liveSuggestions }) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (liveSuggestions) {
      onSearch(query);
    }
    // eslint-disable-next-line
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveSuggestions) onSearch(query);
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search movies or series..."
          className="flex-1 px-3 py-2 border border-gray-700 bg-gray-900 text-gray-100 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Search</button>
      </form>
      {results.length > 0 && (
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Search Results</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((movie) => {
              const inWishlist = wishlist.some((m) => m.imdbID === movie.imdbID);
              return (
                <div key={movie.imdbID} className="bg-white rounded shadow p-4 flex flex-col items-center">
                  <img src={movie.Poster !== 'N/A' ? movie.Poster : '/icon.png'} alt={movie.Title} className="w-32 h-48 object-cover mb-2 rounded" />
                  <h4 className="font-bold text-center">{movie.Title}</h4>
                  <p className="text-sm text-gray-600">{movie.Year} • {movie.Type}</p>
                  <button
                    onClick={() => onAddToWishlist && onAddToWishlist(movie)}
                    className="mt-2 px-3 py-1 bg-green-600 text-white rounded disabled:opacity-50"
                    disabled={inWishlist}
                  >
                    {inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
