import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Users, 
  TrendingUp, 
  Globe, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  RefreshCcw,
  Sparkles,
  Filter,
  BarChart3,
  Dna,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from './services/api';
import { Profile, Stats } from './types/profile';

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [ageMin, setAgeMin] = useState('');
  const [ageMax, setAgeMax] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [naturalQuery, setNaturalQuery] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const handleClickOutside = () => setShowSuggestions(false);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!naturalQuery || naturalQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        // Fetching suggestions using the search endpoint
        const res = await api.query(naturalQuery);
        const results = Array.isArray(res.data) ? res.data : (res.data as any)?.results?.profiles || [];
        const names = results.map((p: any) => p.name).slice(0, 5);
        // Deduplicate and filter
        setSuggestions([...new Set(names)].filter(n => n) as string[]);
      } catch (err) {
        console.error('Suggest error:', err);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [naturalQuery]);

  const fetchProfiles = useCallback(async () => {
    try {
      setLoading(true);
      const params: Record<string, any> = { page, limit: 10 };
      if (search) params.search = search;
      if (gender) params.gender = gender;
      if (country) params.country = country;
      if (ageMin) params.age_min = ageMin;
      if (ageMax) params.age_max = ageMax;
      if (sortBy) params.sort_by = sortBy;
      if (order) params.order = order;

      const res = await api.getProfiles(params);
      // The backend returns Profiles as res.data directly now
      setProfiles(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.pages || 1);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [page, search, gender, country, ageMin, ageMax, sortBy, order]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.getStats();
      setStats(res.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    fetchProfiles();
    fetchStats();
  }, [fetchProfiles, fetchStats]);

  const handleNaturalQuery = async (e?: React.FormEvent | null, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const queryText = overrideQuery || naturalQuery;
    if (!queryText.trim()) return;
    
    try {
      setIsQuerying(true);
      const res = await api.query(queryText);
      // Backend response for /profiles/search usually returns { status: 'success', data: Profile[] }
      // but if nested as { data: { results: { profiles: [] } } }, we support both
      const resultProfiles = Array.isArray(res.data) 
        ? res.data 
        : (res.data as any)?.results?.profiles || [];
        
      setProfiles(resultProfiles);
      setTotalPages(1); 
    } catch (error) {
      console.error(error);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    try {
      setIsCreating(true);
      await api.createProfile(newName);
      setNewName('');
      setShowCreateModal(false);
      fetchProfiles();
      fetchStats();
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setGender('');
    setCountry('');
    setAgeMin('');
    setAgeMax('');
    setSortBy('created_at');
    setOrder('desc');
    setPage(1);
  };

  return (
    <div className="max-w-[1400px] mx-auto p-6 md:p-10">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 border-2 border-[var(--color-dash-line)] flex items-center justify-center bg-white">
              <Dna className="w-6 h-6" />
            </div>
            <h1 className="font-serif italic text-2xl tracking-tight">Insighta Intelligence</h1>
          </div>
          <p className="micro-label">Demographic Intelligence Query Engine // v2.0.4</p>
        </div>

        <div className="flex-1 max-w-2xl">
          <form onSubmit={handleNaturalQuery} className="relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Sparkles className={`w-5 h-5 ${isQuerying ? 'animate-pulse text-blue-500' : 'opacity-40'}`} />
            </div>
            <div className="relative">
              <input 
                type="text"
                value={naturalQuery}
                onChange={(e) => {
                  setNaturalQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onClick={(e) => e.stopPropagation()}
                placeholder="Query with natural language... (e.g. 'Show me males over 30 from US')"
                className="w-full bg-white border border-[var(--color-dash-line)] py-4 pl-12 pr-4 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
              />
              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-[var(--color-dash-line)] shadow-xl overflow-hidden"
                  >
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setNaturalQuery(s);
                          setShowSuggestions(false);
                          handleNaturalQuery(null, s);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-0 border-gray-100 transition-colors flex items-center justify-between group"
                      >
                        <span className="font-mono text-xs">{s}</span>
                        <TrendingUp className="w-3 h-3 opacity-0 group-hover:opacity-30" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {isQuerying && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <RefreshCcw className="w-4 h-4 animate-spin opacity-40" />
              </div>
            )}
          </form>
        </div>
      </header>

      {/* Stats Board */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Indices', value: stats?.total_profiles ?? '...', icon: Users },
          { label: 'Global Delta', value: '+12.4%', icon: TrendingUp },
          { label: 'Market Reach', value: stats?.top_countries?.length ?? '...', icon: Globe },
          { label: 'System Health', value: stats ? 'OPTIMAL' : 'DEGRADED', icon: BarChart3 },
        ].map((stat, i) => (
          <div key={i} className="technical-panel p-5 flex items-start justify-between">
            <div>
              <p className="micro-label mb-1">{stat.label}</p>
              <h3 className="font-mono text-2xl font-bold">{stat.value}</h3>
            </div>
            <stat.icon className="w-5 h-5 opacity-30 mt-1" />
          </div>
        ))}
      </section>

      {/* Main Data View */}
      <main className="technical-panel overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between border-b border-[var(--color-dash-line)]">
          <div className="flex flex-1">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-6 py-4 border-r border-[var(--color-dash-line)] transition-colors ${showFilters ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'}`}
            >
              <Filter className={`w-4 h-4 ${showFilters ? 'text-white' : ''}`} />
              <span className="font-serif italic text-sm">Filters</span>
            </button>
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30" />
              <input 
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Filter by subject name..."
                className="w-full h-full pl-10 pr-4 font-mono text-xs focus:outline-none"
              />
            </div>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-3 px-6 py-4 bg-[var(--color-dash-ink)] text-[var(--color-dash-bg)] hover:bg-black/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="micro-label text-white">Generate Registry</span>
          </button>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-b border-[var(--color-dash-line)] bg-white/30"
            >
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="micro-label block mb-2">Gender Classification</label>
                  <select 
                    value={gender}
                    onChange={(e) => { setGender(e.target.value); setPage(1); }}
                    className="w-full border border-[var(--color-dash-line)] p-2 font-mono text-xs focus:outline-none bg-white"
                  >
                    <option value="">ALL_GENDERS</option>
                    <option value="male">MALE</option>
                    <option value="female">FEMALE</option>
                    <option value="non-binary">NON_BINARY</option>
                  </select>
                </div>

                <div>
                  <label className="micro-label block mb-2">Geographic Filter</label>
                  <select 
                    value={country}
                    onChange={(e) => { setCountry(e.target.value); setPage(1); }}
                    className="w-full border border-[var(--color-dash-line)] p-2 font-mono text-xs focus:outline-none bg-white"
                  >
                    <option value="">GLOBAL_ORIGIN</option>
                    {stats?.top_countries?.map(c => (
                      <option key={c.country_id} value={c.country_id}>{c.country_id} // {c.count} INDEXED</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="micro-label block mb-2">Age Vector Range</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number"
                      value={ageMin}
                      onChange={(e) => { setAgeMin(e.target.value); setPage(1); }}
                      placeholder="MIN"
                      className="w-full border border-[var(--color-dash-line)] p-2 font-mono text-xs focus:outline-none bg-white"
                    />
                    <span className="opacity-40">-</span>
                    <input 
                      type="number"
                      value={ageMax}
                      onChange={(e) => { setAgeMax(e.target.value); setPage(1); }}
                      placeholder="MAX"
                      className="w-full border border-[var(--color-dash-line)] p-2 font-mono text-xs focus:outline-none bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="micro-label block mb-2">Sort Parameters</label>
                  <div className="flex items-center gap-2">
                    <select 
                      value={sortBy}
                      onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                      className="w-full border border-[var(--color-dash-line)] p-2 font-mono text-xs focus:outline-none bg-white"
                    >
                      <option value="created_at">TIMESTAMP</option>
                      <option value="name">IDENTITY</option>
                      <option value="age">AGE_VAL</option>
                    </select>
                    <button 
                      onClick={() => setOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                      className="px-3 py-2 border border-[var(--color-dash-line)] hover:bg-gray-100 transition-colors font-mono text-[10px]"
                    >
                      {order.toUpperCase()}
                    </button>
                  </div>
                </div>
              </div>
              <div className="px-6 pb-6 flex justify-end">
                <button 
                  onClick={handleResetFilters}
                  className="flex items-center gap-2 micro-label opacity-50 hover:opacity-100 transition-opacity"
                >
                  <RefreshCcw className="w-3 h-3" />
                  Reset Filter Stack
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/50">
                <th className="col-header min-w-[100px]">Index ID</th>
                <th className="col-header min-w-[200px]">Identity</th>
                <th className="col-header">Gender</th>
                <th className="col-header">Age</th>
                <th className="col-header">Origin</th>
                <th className="col-header text-right">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="data-row animate-pulse">
                    <td colSpan={6} className="py-8 px-6 text-center opacity-20 font-mono text-xs">SCANNING_DATA_STREAM...</td>
                  </tr>
                ))
              ) : profiles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-20 px-6 text-center opacity-40 font-serif italic">No entities found in current vector space</td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {profiles.map((profile, i) => (
                    <motion.tr 
                      key={profile.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05 }}
                      className="data-row"
                    >
                      <td className="data-value uppercase opacity-50">{profile.id.slice(0, 8)}</td>
                      <td className="data-value font-bold">{profile.name}</td>
                      <td className="data-value">
                        <span className={`px-2 py-0.5 border text-[10px] tracking-widest font-bold ${
                          profile.gender === 'male' ? 'border-blue-500/30 text-blue-600' : 
                          profile.gender === 'female' ? 'border-pink-500/30 text-pink-600' : 'border-gray-500/30 text-gray-600'
                        }`}>
                          {profile.gender?.toUpperCase() || 'UNKNOWN'}
                        </span>
                      </td>
                      <td className="data-value">{profile.age} <span className="opacity-40 text-[10px]">{profile.age_group}</span></td>
                      <td className="data-value flex items-center gap-2">
                        {profile.country_id ? (
                          <img 
                            src={`https://flagcdn.com/w20/${profile.country_id.toLowerCase()}.png`}
                            alt={profile.country_id}
                            className="w-5 h-3 shadow-sm border border-black/10 transition-transform hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="w-5 h-3 bg-gray-200 border border-black/10 inline-block"></span>
                        )}
                        {profile.country_name}
                      </td>
                      <td className="data-value text-right font-bold text-emerald-600">
                        {Math.round(profile.country_probability * 100)}%
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--color-dash-line)] bg-white/50">
          <p className="micro-label">Page {page} of {totalPages}</p>
          <div className="flex gap-1">
            <button 
              disabled={page === 1 || loading}
              onClick={() => setPage(prev => Math.max(1, prev - 1))}
              className="p-2 border border-[var(--color-dash-line)] hover:bg-black hover:text-white disabled:opacity-20 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button 
              disabled={page === totalPages || loading}
              onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
              className="p-2 border border-[var(--color-dash-line)] hover:bg-black hover:text-white disabled:opacity-20 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 pt-8 border-t border-[var(--color-dash-line)] flex items-center justify-between opacity-40">
        <div className="flex gap-8">
          <p className="micro-label">© 2026 Insighta Labs</p>
          <p className="micro-label">Encryption: AES-256</p>
          <p className="micro-label">Query Latency: 42ms</p>
        </div>
        <p className="micro-label">System: OPERATIONAL</p>
      </footer>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[var(--color-dash-bg)]/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="technical-panel w-full max-w-md bg-white p-8 relative"
            >
              <button 
                onClick={() => setShowCreateModal(false)}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <h2 className="font-serif italic text-xl mb-2">Initialize Profile Index</h2>
              <p className="micro-label mb-8">External API synthesis required for population.</p>

              <form onSubmit={handleCreateProfile}>
                <div className="mb-6">
                  <label className="micro-label block mb-2">Subject Name</label>
                  <input 
                    autoFocus
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Enter full name..."
                    className="w-full border border-[var(--color-dash-line)] p-4 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={isCreating}
                  className="w-full bg-[var(--color-dash-ink)] text-[var(--color-dash-bg)] py-4 flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:opacity-50"
                >
                  {isCreating ? (
                    <RefreshCcw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span className="micro-label !text-white">Start Synthesis</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
