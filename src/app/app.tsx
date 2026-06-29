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
const titleMatches = (item: Movie, search: string) =>
  !search || item.Title.toLowerCase().includes(search.toLowerCase());

const typeToCategory = (type?: string) => {
  if (!type) return 'Other';
  return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
};

function App() {
  function addToWatchlist(movie: Movie) {
    if (watchlist.find((m: Movie) => m.imdbID === movie.imdbID)) return;
    setWatchlist([
      ...watchlist,
      {
        ...movie,
        status: 'To Watch',
        rating: null,
        review: '',
        category: typeToCategory(movie.Type),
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

  function searchMovies(query: string) {
    if (!query) {
      setMovies([]);
      return;
    }
    // Debounce API calls
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      fetch(`https://www.omdbapi.com/?apikey=24bc99a9&s=${encodeURIComponent(query)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.Search) {
            setMovies(data.Search);
          } else {
            setMovies([]);
          }
        })
        .catch((error) => {
          console.error('Movie search failed:', error);
          setMovies([]);
        });
    }, 400);
  }

  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, []);

  // Fetch all movies for a default keyword (e.g., 'Avengers') on mount
  useEffect(() => {
    let isMounted = true;

    async function fetchAll() {
      try {
        const res = await fetch(`https://www.omdbapi.com/?apikey=24bc99a9&s=Batman`);
        const data = await res.json();
        if (!isMounted) return;
        if (data.Search) setAllMovies(data.Search);
        else setAllMovies([]);
      } catch (error) {
        console.error('Default movie fetch failed:', error);
        if (isMounted) setAllMovies([]);
      }
    }

    fetchAll();

    return () => {
      isMounted = false;
    };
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
        category: typeToCategory(movie.Type),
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
        category: typeToCategory(movie.Type),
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
      const searchMatch = titleMatches(item, filters.search);
      return categoryMatch && statusMatch && searchMatch;
    });
  }

  const totalMovies = watchlist.length;
  const watchedCount = watchlist.filter((i: Movie) => i.status === 'Watched').length;
  const ratings = watchlist.filter((i: Movie) => i.status === 'Watched' && i.rating).map((i: Movie) => i.rating as number);
  const avgRating = ratings.length
    ? (ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length).toFixed(2)
    : 'N/A';

  // Filtered lists
  const filteredWatchlist = getFilteredWatchlist();
  const notWatchedList = filteredWatchlist.filter((item: Movie) => item.status === 'To Watch');
  const filteredTopRatedList = filteredWatchlist
    .filter((item: Movie) => item.rating)
    .sort((a: Movie, b: Movie) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 5);

  // Filter allMovies by selected category (must be after allMovies and filters are defined)
  const filteredAllMovies = allMovies.filter((movie: Movie) => {
    const categoryMatch =
      filters.category === 'All' || typeToCategory(movie.Type) === filters.category;
    const searchMatch = titleMatches(movie, filters.search);
    return categoryMatch && searchMatch;
  });

  return (
    <>
      {/* Google Fonts: Poppins */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;800&display=swap');
        html, body, #__next { font-family: 'Poppins', Arial, sans-serif; }
      `}</style>
      <div className="flex flex-col min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100 font-[Poppins]">
        <header className="w-full py-8 bg-gradient-to-r from-indigo-900 via-purple-900 to-gray-900 text-center shadow-lg drop-shadow-lg border-b border-gray-800 relative z-10">
          <Header />
          <div className="flex flex-col items-center justify-center">
            <span className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-pink-400 to-yellow-300 animate-pulse drop-shadow-lg">
              <span className="mr-2">🎬</span>Movie/Series Review
            </span>
            <span className="mt-2 text-lg md:text-xl font-semibold text-indigo-200 tracking-wider drop-shadow">Discover, Rate & Track Your Favorites</span>
          </div>
        </header>
        <div className="flex flex-1 flex-col lg:flex-row">
          <Sidebar
            filters={filters}
            setFilters={setFilters}
            stats={{ totalMovies, watchedCount, avgRating }}
            topRated={filteredTopRatedList.map((movie) => ({
              Title: movie.Title,
              imdbID: movie.imdbID,
              rating: movie.rating || 0,
            }))}
          />
          <main className="flex-1 p-4 md:p-8 space-y-8 md:space-y-12">
            <div className="bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
              <SearchBar
                onSearch={searchMovies}
                onAddToWishlist={addToWatchlist}
                wishlist={watchlist}
                liveSuggestions
              />
              {/* Search Results Section with Action Buttons */}
              {movies.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-xl font-bold mb-4 text-blue-300">Search Results</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {movies.map((movie: Movie) => {
                      const inWatchlist = watchlist.some((m) => m.imdbID === movie.imdbID);
                      return (
                        <MovieCard
                          key={movie.imdbID + '-search'}
                          movie={movie}
                          inWatchlist={inWatchlist}
                          onAddToWatchlist={() => addToWatchlist(movie)}
                          onAddToTopRated={() => addToTopRated(movie)}
                          onAddToWatched={() => addToWatched(movie)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist Section */}
            <section className="bg-gray-850 rounded-xl shadow-lg p-6">
              <Watchlist
                items={filteredWatchlist}
                onUpdate={updateItem}
                onRemove={removeFromWatchlist}
              />
            </section>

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
              {filteredTopRatedList.length === 0 ? (
                <div className="text-gray-400">No top rated movies yet.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTopRatedList.map((movie) => {
                    return (
                      <div key={movie.imdbID + '-toprated'} className="relative bg-gray-900 rounded-lg shadow p-4 border border-gray-800 hover:border-pink-500 transition-all">
                        <MovieCard
                          movie={movie}
                          inWatchlist={true}
                          onRemove={() => removeFromWatchlist(movie.imdbID)}
                          onUpdateRating={(rating) => updateItem(movie.imdbID, { rating })}
                        />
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
