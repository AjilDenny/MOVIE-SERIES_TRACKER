import React from 'react';
import type { Movie } from '../../app/app';

interface MovieCardProps {
  movie: Movie;
  inWatchlist: boolean;
  onAddToWatchlist?: () => void;
  onAddToTopRated?: () => void;
  onAddToWatched?: () => void;
  onRemove?: () => void;
  onUpdateRating?: (rating: number) => void;
  review?: string;
  upvotes?: number;
  onUpvote?: () => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, inWatchlist, onAddToWatchlist, onAddToTopRated, onAddToWatched, onRemove, onUpdateRating, review, upvotes, onUpvote }) => {
  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl p-5 flex flex-col items-center border border-indigo-900 hover:scale-105 transition-transform duration-200">
      <img src={movie.Poster !== 'N/A' ? movie.Poster : '/icon.png'} alt={movie.Title} className="w-36 h-52 object-cover mb-4 rounded-xl border-4 border-indigo-700 shadow-lg" />
      <div className="w-full mb-3 px-3 py-2 bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-700 rounded-xl text-center shadow">
        <h3 className="font-extrabold text-xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-pink-200 to-indigo-200 truncate" title={movie.Title}>{movie.Title}</h3>
      </div>
      <p className="text-base text-indigo-200 mb-2 font-semibold tracking-wide">{movie.Year} • {movie.Type}</p>
      {/* Review and upvote section */}
      {review && (
        <div className="w-full mb-2 p-2 bg-gray-800 rounded-lg flex flex-col items-center">
          <div className="text-sm text-gray-200 italic mb-1">&quot;{review}&quot;</div>
          <div className="flex items-center gap-2">
            <button onClick={onUpvote} className="px-2 py-1 rounded bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold flex items-center gap-1">
              👍 Upvote
            </button>
            <span className="text-xs text-pink-200">{upvotes ?? 0} upvotes</span>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2 w-full mt-2">
        {inWatchlist ? (
          <>
            {onRemove && (
              <button onClick={onRemove} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 via-pink-600 to-yellow-500 text-white font-bold shadow hover:scale-105 transition">
                <span>🗑️</span> Remove
              </button>
            )}
            {onUpdateRating && (
              <div className="mt-2 flex items-center gap-1 justify-center">
                <span className="text-gray-300">Rate:</span>
                {[1,2,3,4,5].map(star => (
                  <button key={star} onClick={() => onUpdateRating(star)} className={movie.rating === star ? 'text-yellow-400 scale-125' : 'text-gray-500 hover:text-yellow-300'}>★</button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-2">
            {onAddToWatchlist && (
              <button onClick={onAddToWatchlist} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-green-600 via-lime-500 to-green-700 text-white font-bold shadow hover:scale-105 transition">
                <span>🎬</span> Add to Watchlist
              </button>
            )}
            {onAddToTopRated && (
              <button onClick={onAddToTopRated} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 via-yellow-500 to-pink-700 text-white font-bold shadow hover:scale-105 transition">
                <span>⭐</span> Add to Top Rated
              </button>
            )}
            {onAddToWatched && (
              <button onClick={onAddToWatched} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-700 text-white font-bold shadow hover:scale-105 transition">
                <span>👁️</span> Add to Watched
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieCard;
