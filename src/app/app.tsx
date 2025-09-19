"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Header } from '../components/ui/Header';
import SearchBar from '../components/ui/SearchBar';
import Sidebar from '../components/ui/Sidebar';
import MovieCard from '../components/ui/MovieCard';
import Watchlist from '../components/ui/Watchlist';


// Movie type definition (from OMDb API)
export type Movie = {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
  rating?: number | null;
  review?: string;
  status?: string;
  category?: string;
};

const LOCAL_STORAGE_KEY = 'movie_watchlist';
const categories = ['All', 'Action', 'Drama', 'Comedy', 'Sci-fi', 'Movie', 'Series', 'Other'];

function App() {
  // Upvotes state: { [imdbID]: number }
  const [reviewUpvotes, setReviewUpvotes] = useState<{ [imdbID: string]: number }>({});

  // Demo: upvote handler (no backend, just local state)
  function handleUpvote(imdbID: string) {
    setReviewUpvotes((prev: { [imdbID: string]: number }) => ({ ...prev, [imdbID]: (prev[imdbID] || 0) + 1 }));
  }
  function addToWatchlist(movie: Movie) {
    if (watchlist.find((m: Movie) => m.imdbID === movie.imdbID)) return;
    setWatchlist([
      ...watchlist,
      {
        ...movie,
        status: 'To Watch',
        rating: null,
        review: '',
        category: movie.Type ? movie.Type.charAt(0).toUpperCase() + movie.Type.slice(1) : 'Other',
      },
    ]);
  }

  // --- State and handlers ---
  const [movies, setMovies] = useState<Movie[]>([]);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [watchlist, setWatchlist] = useState<Movie[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [filters, setFilters] = useState<{
    category: string;
    status: string;
    search: string;
  }>({
    category: 'All',
    status: 'All',
    search: '',
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(watchlist));
  }, [watchlist]);

  async function searchMovies(query: string) {
    if (!query) {
      setMovies([]);
      return;
    }
    // Debounce API calls
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      const res = await fetch(
        `https://www.omdbapi.com/?apikey=24bc99a9&s=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      if (data.Search) {
        setMovies(data.Search);
      } else {
        setMovies([]);
      }
    }, 400);
  }

  // Fetch all movies for a default keyword (e.g., 'Avengers') on mount
  useEffect(() => {
    async function fetchAll() {
      const res = await fetch(`https://www.omdbapi.com/?apikey=24bc99a9&s=Batman`);
      const data = await res.json();
      if (data.Search) setAllMovies(data.Search);
      else setAllMovies([]);
    }
    fetchAll();
  }, []);

  function addToTopRated(movie: Movie) {
    if (watchlist.find((m: Movie) => m.imdbID === movie.imdbID)) return;
    setWatchlist([
      ...watchlist,
      {
        ...movie,
        status: 'Watched',
        rating: 5,
        review: '',
        category: movie.Type ? movie.Type.charAt(0).toUpperCase() + movie.Type.slice(1) : 'Other',
      },
    ]);
  }

  function addToWatched(movie: Movie) {
    if (watchlist.find((m: Movie) => m.imdbID === movie.imdbID)) return;
    setWatchlist([
      ...watchlist,
      {
        ...movie,
        status: 'Watched',
        rating: null,
        review: '',
        category: movie.Type ? movie.Type.charAt(0).toUpperCase() + movie.Type.slice(1) : 'Other',
      },
    ]);
  }

  function updateItem(imdbID: string, updates: Partial<Movie>) {
    setWatchlist(watchlist.map((item: Movie) =>
      item.imdbID === imdbID ? { ...item, ...updates } : item
    ));
  }

  function removeFromWatchlist(imdbID: string) {
    setWatchlist(watchlist.filter((item: Movie) => item.imdbID !== imdbID));
  }

  function getFilteredWatchlist() {
    return watchlist.filter((item: Movie) => {
      const categoryMatch =
        filters.category === 'All' || item.category === filters.category;
      const statusMatch =
        filters.status === 'All' || item.status === filters.status;
      const searchMatch =
        !filters.search ||
        item.Title.toLowerCase().includes(filters.search.toLowerCase());
      return categoryMatch && statusMatch && searchMatch;
    });
  }

  function getTopRated() {
    return watchlist
      .filter((i: Movie) => i.rating)
      .sort((a: Movie, b: Movie) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 5)
      .map((i: Movie) => ({ Title: i.Title, imdbID: i.imdbID, rating: i.rating! }));
  }

  const totalMovies = watchlist.length;
  const watchedCount = watchlist.filter((i: Movie) => i.status === 'Watched').length;
  const ratings = watchlist.filter((i: Movie) => i.status === 'Watched' && i.rating).map((i: Movie) => i.rating as number);
  const avgRating = ratings.length
    ? (ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length).toFixed(2)
    : 'N/A';

  // Filtered lists
  const watchedList = watchlist.filter((item: Movie) => item.status === 'Watched' && (filters.category === 'All' || item.category === filters.category));
  const notWatchedList = watchlist.filter((item: Movie) => item.status === 'To Watch' && (filters.category === 'All' || item.category === filters.category));
  const topRatedList = getTopRated();

  // Filter allMovies by selected category (must be after allMovies and filters are defined)
  const filteredAllMovies = filters.category === 'All'
    ? allMovies
    : allMovies.filter((movie: Movie) => {
        // OMDb API returns Type as 'movie', 'series', etc. Map to category filter.
        const type = movie.Type ? movie.Type.toLowerCase() : '';
        const filterCat = filters.category.toLowerCase();
        if (filterCat === 'movie' || filterCat === 'series') {
          return type === filterCat;
        }
        // For other categories, match as before
        const cat = movie.Type ? movie.Type.charAt(0).toUpperCase() + movie.Type.slice(1) : 'Other';
        return cat === filters.category;
      });

  return (
    <>
      {/* Google Fonts: Poppins */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;800&display=swap');
        html, body, #__next { font-family: 'Poppins', Arial, sans-serif; }
      `}</style>
      <div className="flex flex-col min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100 font-[Poppins]">
        <header className="w-full py-8 bg-gradient-to-r from-indigo-900 via-purple-900 to-gray-900 text-center shadow-lg drop-shadow-lg border-b border-gray-800 relative z-10">
          <div className="flex flex-col items-center justify-center">
            <span className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-pink-400 to-yellow-300 animate-pulse drop-shadow-lg">
              <span className="mr-2">🎬</span>Movie/Series Review
            </span>
            <span className="mt-2 text-lg md:text-xl font-semibold text-indigo-200 tracking-wider drop-shadow">Discover, Rate & Track Your Favorites</span>
          </div>
        </header>
        <Header />
        <div className="flex flex-1">
          <Sidebar
            filters={filters}
            setFilters={setFilters}
            stats={{ totalMovies, watchedCount, avgRating }}
            topRated={topRatedList}
          />
          <main className="flex-1 p-8 space-y-12">
            <div className="bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
              <SearchBar
                onSearch={searchMovies}
                results={movies}
                onAddToWishlist={addToTopRated}
                wishlist={watchlist}
                liveSuggestions
              />
              {/* Search Results Section with Action Buttons */}
              {movies.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-xl font-bold mb-4 text-blue-300">Search Results</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {movies.map((movie: Movie) => (
                      <MovieCard
                        key={movie.imdbID + '-search'}
                        movie={movie}
                        inWatchlist={false}
                        onAddToWatchlist={() => addToWatchlist(movie)}
                        onAddToTopRated={() => addToTopRated(movie)}
                        onAddToWatched={() => addToWatched(movie)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* All Movies Section */}
            <section className="bg-gray-850 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-indigo-300">All Movies</h2>
              {filteredAllMovies.length === 0 ? (
                <div className="text-gray-400">No movies found for this category.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAllMovies.map((movie: Movie, idx: number) => {
                    const inWatchlist = watchlist.some((m) => m.imdbID === movie.imdbID);
                    return (
                      <MovieCard
                        key={movie.imdbID + '-all-' + idx}
                        movie={movie}
                        inWatchlist={inWatchlist}
                        onAddToWatchlist={() => addToWatchlist(movie)}
                        onAddToTopRated={() => addToTopRated(movie)}
                        onAddToWatched={() => addToWatched(movie)}
                      />
                    );
                  })}
                </div>
              )}
            </section>

            {/* Not Watched List */}
            <section className="bg-gray-850 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-yellow-300">Not Watched List</h2>
              {notWatchedList.length === 0 ? (
                <div className="text-gray-400">No movies to watch in this category.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {notWatchedList.map((movie: Movie) => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                      inWatchlist={true}
                      onRemove={() => removeFromWatchlist(movie.imdbID)}
                      onAddToWatchlist={() => addToWatchlist(movie)}
                      onAddToTopRated={() => addToTopRated(movie)}
                      onAddToWatched={() => addToWatched(movie)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Top Rated Movies */}
            <section className="bg-gray-850 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-pink-300">Top Rated Movies</h2>
              {topRatedList.length === 0 ? (
                <div className="text-gray-400">No top rated movies yet.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {topRatedList.map((movie) => {
                    const fullMovie = watchlist.find(m => m.imdbID === movie.imdbID);
                    // If not in watchlist, show as from allMovies
                    const displayMovie = fullMovie || allMovies.find(m => m.imdbID === movie.imdbID);
                    if (!displayMovie) return null;
                    const inList = !!fullMovie;
                    return (
                      <div key={movie.imdbID + '-toprated'} className="relative bg-gray-900 rounded-lg shadow p-4 border border-gray-800 hover:border-pink-500 transition-all">
                        <MovieCard
                          movie={displayMovie}
                          inWatchlist={inList}
                          onAddToWatchlist={() => addToWatchlist(displayMovie)}
                          onAddToTopRated={() => addToTopRated(displayMovie)}
                          onAddToWatched={() => addToWatched(displayMovie)}
                        />
                        {!inList && (
                          <div className="flex gap-2 mt-2">
                            <button onClick={() => addToTopRated(displayMovie)} className="px-2 py-1 bg-pink-600 hover:bg-pink-700 text-white rounded text-xs transition">Add to Top Rated Movies</button>
                            <button onClick={() => addToWatched(displayMovie)} className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs transition">Mark as Watched</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </main>
        </div>
      </div>
    </>
  );
}

export default App;
