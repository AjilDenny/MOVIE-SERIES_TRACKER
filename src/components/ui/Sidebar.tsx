import React from 'react';

interface SidebarProps {
  filters: { category: string; status: string; search: string };
  setFilters: (filters: { category: string; status: string; search: string }) => void;
  stats: { totalMovies: number; watchedCount: number; avgRating: string };
  topRated?: { Title: string; imdbID: string; rating: number }[];
}

const categories = ['All', 'Movie', 'Series', 'Episode', 'Other'];
const statuses = ['All', 'Watched', 'To Watch'];

const Sidebar: React.FC<SidebarProps> = ({ filters, setFilters, stats, topRated }) => {
  return (
  <aside className="w-full lg:w-80 min-h-full p-6 lg:p-8 bg-gradient-to-b from-gray-900/80 via-gray-800/80 to-gray-900/80 border-b lg:border-b-0 lg:border-r border-gray-800 text-gray-100 shadow-2xl lg:rounded-tr-3xl lg:rounded-br-3xl backdrop-blur-lg bg-opacity-70">
      <div className="flex items-center gap-3 mb-8">
        <span className="text-3xl text-indigo-400 drop-shadow">🔎</span>
        <h2 className="font-extrabold text-3xl text-indigo-200 tracking-wide drop-shadow">Filters</h2>
      </div>
      <div className="mb-8">
        <label className="block mb-2 text-base font-semibold text-indigo-300 flex items-center gap-2">
          <span className="text-lg">🎞️</span> Category
        </label>
        <select
          value={filters.category}
          onChange={e => setFilters({ ...filters, category: e.target.value })}
          className="w-full border border-indigo-600 bg-gray-900/80 text-indigo-100 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-inner"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>
      <div className="mb-8">
        <label className="block mb-2 text-base font-semibold text-indigo-300 flex items-center gap-2">
          <span className="text-lg">📺</span> Status
        </label>
        <select
          value={filters.status}
          onChange={e => setFilters({ ...filters, status: e.target.value })}
          className="w-full border border-indigo-600 bg-gray-900/80 text-indigo-100 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-inner"
        >
          {statuses.map(stat => (
            <option key={stat} value={stat}>{stat}</option>
          ))}
        </select>
      </div>
      <div className="mb-10">
        <label className="block mb-2 text-base font-semibold text-indigo-300 flex items-center gap-2">
          <span className="text-lg">Title</span>
        </label>
        <input
          value={filters.search}
          onChange={e => setFilters({ ...filters, search: e.target.value })}
          placeholder="Filter saved and default movies"
          className="w-full border border-indigo-600 bg-gray-900/80 text-indigo-100 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-inner"
        />
      </div>
      <div className="mb-10 p-4 rounded-xl bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-gray-900/60 shadow-inner border border-indigo-700">
        <h3 className="font-bold mb-3 text-lg text-indigo-100 flex items-center gap-2"><span className="text-xl">📊</span> Stats</h3>
        <div className="text-base text-indigo-200 mb-1">Total: <span className="font-bold text-indigo-400">{stats.totalMovies}</span></div>
        <div className="text-base text-green-300 mb-1">Watched: <span className="font-bold text-green-400">{stats.watchedCount}</span></div>
        <div className="text-base text-yellow-200">Avg Rating: <span className="font-bold text-yellow-400">{stats.avgRating}</span></div>
      </div>
      {topRated && topRated.length > 0 && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-pink-900/60 via-purple-900/60 to-gray-900/60 shadow-inner border border-pink-700">
          <h3 className="font-bold mb-3 text-lg text-pink-200 flex items-center gap-2"><span className="text-xl">🌟</span> Top Rated</h3>
          <ul className="space-y-2">
            {topRated.map(movie => (
              <li key={movie.imdbID} className="text-base text-pink-100 flex items-center gap-2">
                <span className="truncate max-w-[140px] font-semibold">{movie.Title}</span>
                <span className="text-yellow-400 font-bold">{movie.rating}★</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
