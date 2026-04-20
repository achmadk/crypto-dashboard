'use client';

import { useEffect, useState, useRef, useMemo, useCallback, useState as useState2 } from 'react';

interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
  sparkline_in_7d?: { price: number[] };
  high_24h: number;
  low_24h: number;
  ath?: number;
  ath_change_percentage?: number;
  ath_date?: string;
  atl?: number;
  atl_change_percentage?: number;
  atl_date?: string;
}

interface MarketData {
  exchanges: CoinMarket[];
  timestamp: number;
}

type WorkerMessage = 
  | { type: 'DATA'; payload: MarketData }
  | { type: 'STATUS'; payload: { connected: boolean } }
  | { type: 'ERROR'; payload: { message: string } }
  | { type: 'RECONNECT' };

type SortKey = 'market_cap_rank' | 'current_price' | 'market_cap' | 'price_change_percentage_24h';
type SortDir = 'asc' | 'desc';

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  if (!data || data.length === 0) return null;
  
  const width = 80;
  const height = 24;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  });

  const areaPoints = `${points.join(' ')}, ${width},${height}, 0,${height}`;
  const color = positive ? '#10b981' : '#ef4444';

  return (
    <svg width={width} height={height} className="opacity-90">
      <defs>
        <linearGradient id={`grad-${positive ? 'up' : 'down'}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#grad-${positive ? 'up' : 'down'})`} />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-gray-800">
      <td className="py-3 px-4"><div className="h-4 w-8 bg-gray-700 rounded animate-pulse" /></td>
      <td className="py-3 px-4"><div className="flex items-center gap-3"><div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse" /><div className="h-4 w-24 bg-gray-700 rounded animate-pulse" /></div></td>
      <td className="py-3 px-4"><div className="h-4 w-20 bg-gray-700 rounded animate-pulse" /></td>
      <td className="py-3 px-4 hidden md:table-cell"><div className="h-4 w-16 bg-gray-700 rounded animate-pulse" /></td>
      <td className="py-3 px-4 hidden lg:table-cell"><div className="h-6 w-16 bg-gray-700 rounded animate-pulse" /></td>
      <td className="py-3 px-4 hidden sm:table-cell"><div className="h-6 w-20 bg-gray-700 rounded animate-pulse" /></td>
      <td className="py-3 px-4"><div className="h-6 w-6 bg-gray-700 rounded animate-pulse mx-auto" /></td>
    </tr>
  );
}

function CoinModal({ coin, darkMode, onClose }: { coin: CoinMarket; darkMode: boolean; onClose: () => void }) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const formatDate = (dateStr?: string) => dateStr ? new Date(dateStr).toLocaleDateString() : '-';
  const formatPrice = (price: number) => `IDR ${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className={`max-w-md w-full rounded-xl p-6 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4 mb-6">
          <img src={coin.image} alt={coin.name} className="w-12 h-12 rounded-full" />
          <div>
            <h2 id="modal-title" className="text-xl font-bold">{coin.name}</h2>
            <span className="text-gray-500 uppercase">{coin.symbol}</span>
          </div>
          <button onClick={onClose} className="ml-auto text-2xl cursor-pointer" aria-label="Close modal">×</button>
        </div>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <div className="text-gray-500 text-sm">Current Price</div>
              <div className="font-mono font-bold">{formatPrice(coin.current_price)}</div>
            </div>
            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <div className="text-gray-500 text-sm">24h Change</div>
              <div className={`font-mono font-bold ${coin.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {coin.price_change_percentage_24h >= 0 ? '+' : ''}{coin.price_change_percentage_24h?.toFixed(2)}%
              </div>
            </div>
            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <div className="text-gray-500 text-sm">All-Time High</div>
              <div className="font-mono font-bold">{formatPrice(coin.ath || 0)}</div>
              <div className="text-xs text-red-400">{coin.ath_change_percentage?.toFixed(1)}% from ATH</div>
            </div>
            <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <div className="text-gray-500 text-sm">All-Time Low</div>
              <div className="font-mono font-bold">{formatPrice(coin.atl || 0)}</div>
              <div className="text-xs text-green-400">+{coin.atl_change_percentage?.toFixed(1)}% from ATL</div>
            </div>
          </div>
          
          <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <div className="text-gray-500 text-sm mb-2">7-Day Price Chart</div>
            {coin.sparkline_in_7d?.price && (
              <Sparkline data={coin.sparkline_in_7d.price} positive={coin.price_change_percentage_24h >= 0} />
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">ATH Date:</span>
              <span className="ml-2">{formatDate(coin.ath_date)}</span>
            </div>
            <div>
              <span className="text-gray-500">ATL Date:</span>
              <span className="ml-2">{formatDate(coin.atl_date)}</span>
            </div>
            <div>
              <span className="text-gray-500">24h Volume:</span>
              <span className="ml-2 font-mono">{formatPrice(coin.total_volume)}</span>
            </div>
            <div>
              <span className="text-gray-500">Market Cap:</span>
              <span className="ml-2 font-mono">{formatPrice(coin.market_cap)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExchangeDashboard() {
  const [data, setData] = useState<CoinMarket[]>([]);
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [rankFilter, setRankFilter] = useState<{ min: number; max: number } | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [page, setPage] = useState(1);
  const [countdown, setCountdown] = useState(30);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [sortKey, setSortKey] = useState<SortKey>('market_cap_rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [isOffline, setIsOffline] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState<CoinMarket | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const workerRef = useRef<Worker | null>(null);
  const itemsPerPage = 20;

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }, []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const exportCSV = () => {
    const headers = ['Rank', 'Name', 'Symbol', 'Price', 'Market Cap', '24h %', 'Volume'];
    const rows = filteredCoins.map((c) => [
      c.market_cap_rank,
      c.name,
      c.symbol,
      c.current_price,
      c.market_cap,
      c.price_change_percentage_24h,
      c.total_volume,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crypto-market-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scrollToTop = () => {
    tableRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredCoins = useMemo(() => {
    let coins = [...data];
    
    if (showFavoritesOnly) {
      coins = coins.filter((c) => favorites.includes(c.id));
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      coins = coins.filter((c) => 
        c.name.toLowerCase().includes(q) || 
        c.symbol.toLowerCase().includes(q)
      );
    }
    
    if (rankFilter) {
      coins = coins.filter((c) => 
        c.market_cap_rank >= rankFilter.min && 
        c.market_cap_rank <= rankFilter.max
      );
    }

    coins.sort((a, b) => {
      const aVal = a[sortKey] ?? 0;
      const bVal = b[sortKey] ?? 0;
      return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });
    
    return coins;
  }, [data, searchQuery, rankFilter, showFavoritesOnly, favorites, sortKey, sortDir]);

  const paginatedCoins = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredCoins.slice(start, start + itemsPerPage);
  }, [filteredCoins, page]);

  const totalPages = Math.ceil(filteredCoins.length / itemsPerPage);

  const formatPrice = (price: number) => {
    if (price >= 1) return `IDR ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return `IDR ${price.toFixed(6)}`;
  };

  const formatMarketCap = (cap: number) => {
    if (cap >= 1e15) return `IDR ${(cap / 1e15).toFixed(2)}P`;
    if (cap >= 1e12) return `IDR ${(cap / 1e12).toFixed(2)}T`;
    if (cap >= 1e9) return `IDR ${(cap / 1e9).toFixed(2)}B`;
    if (cap >= 1e6) return `IDR ${(cap / 1e6).toFixed(2)}M`;
    return `IDR ${cap.toLocaleString()}`;
  };

  useEffect(() => {
    const savedFavorites = localStorage.getItem('crypto-favorites');
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) setDarkMode(savedTheme === 'dark');

    const savedInterval = localStorage.getItem('refresh-interval');
    if (savedInterval) setRefreshInterval(Number(savedInterval));
  }, []);

  useEffect(() => {
    localStorage.setItem('crypto-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('refresh-interval', String(refreshInterval));
  }, [refreshInterval]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOffline(!navigator.onLine);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url));
    workerRef.current = worker;

    worker.addEventListener('message', (event: MessageEvent<WorkerMessage>) => {
      // @ts-expect-error
      const { type, payload } = event.data;

      switch (type) {
        case 'DATA':
          setData(payload.exchanges);
          setLastUpdate(payload.timestamp);
          setLoading(false);
          setError(null);
          break;
        case 'STATUS':
          setConnected(payload.connected);
          if (!payload.connected) setError('Connection lost');
          break;
        case 'ERROR':
          setError(payload.message);
          setLoading(false);
          break;
        case 'RECONNECT':
          worker.postMessage({ type: 'CONNECT' });
          break;
      }
    });

    worker.postMessage({ type: 'CONNECT' });

    return () => {
      worker.postMessage({ type: 'DISCONNECT' });
      worker.terminate();
    };
  }, []);

  useEffect(() => {
    if (!connected || !lastUpdate) return;
    setCountdown(refreshInterval);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) return refreshInterval;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lastUpdate, connected, refreshInterval]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setPage((p) => Math.max(1, p - 1));
      if (e.key === 'ArrowRight') setPage((p) => Math.min(totalPages, p + 1));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalPages]);

  return (
    <div className={`min-h-screen p-4 transition-colors ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Crypto Market Dashboard</h1>
          <p 
            className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-600'}`}
          >
            Powered by <a href="https://www.coingecko.com/en/api"
              target="_blank"
              rel="noopener noreferrer"
              className={`hover:underline ${darkMode ? 'hover:text-gray-400' : 'hover:text-gray-700'}`}
              >CoinGecko API</a>
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className={`px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'}`}
            aria-label="Export to CSV"
          >
            📥 CSV
          </button>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'}`}
            aria-label="Toggle theme"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {connected ? `Connected • ${countdown}s` : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {isOffline && (
        <div className="mb-4 p-3 bg-yellow-500/20 border border-yellow-500 rounded-lg flex items-center gap-2">
          <span>📡</span>
          <span className="text-yellow-400">You are offline. Showing cached data.</span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Search coins..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'}`}
            aria-label="Search coins"
          />
        </div>
        
        <select
          value={rankFilter ? `${rankFilter.min}-${rankFilter.max}` : ''}
          onChange={(e) => {
            if (!e.target.value) {
              setRankFilter(null);
            } else {
              const [min, max] = e.target.value.split('-').map(Number);
              setRankFilter({ min, max });
            }
            setPage(1);
          }}
          className={`px-3 py-2 rounded-lg border cursor-pointer ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300'}`}
          aria-label="Filter by rank"
        >
          <option value="">All Ranks</option>
          <option value="1-10">Top 10</option>
          <option value="1-50">Top 50</option>
          <option value="1-100">Top 100</option>
        </select>

        <select
          value={refreshInterval}
          onChange={(e) => setRefreshInterval(Number(e.target.value))}
          className={`px-3 py-2 rounded-lg border cursor-pointer ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300'}`}
          aria-label="Refresh interval"
        >
          <option value={15}>15s refresh</option>
          <option value={30}>30s refresh</option>
          <option value={60}>1m refresh</option>
          <option value={300}>5m refresh</option>
        </select>

        <button
          onClick={() => { setShowFavoritesOnly(!showFavoritesOnly); setPage(1); }}
          className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${showFavoritesOnly ? 'bg-yellow-500 text-white' : darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'}`}
          aria-pressed={showFavoritesOnly}
        >
          ⭐ Favorites ({favorites.length})
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-lg flex justify-between items-center">
          <span className="text-red-400">{error}</span>
          <button 
            onClick={() => workerRef.current?.postMessage({ type: 'CONNECT' })}
            className="px-3 py-1 bg-red-500 text-white rounded cursor-pointer hover:bg-red-600 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      <div 
        ref={tableRef}
        className={`overflow-auto rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-white shadow'}`} 
        style={{ maxHeight: 'calc(100vh - 320px)' }}
      >
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <th 
                className={`py-3 px-4 font-medium text-sm sticky top-0 cursor-pointer hover:bg-gray-700 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} z-10`}
                onClick={() => handleSort('market_cap_rank')}
              >
                Rank {sortKey === 'market_cap_rank' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th className={`py-3 px-4 font-medium text-sm sticky top-0 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} z-10`}>Coin</th>
              <th 
                className={`py-3 px-4 font-medium text-sm sticky top-0 cursor-pointer hover:bg-gray-700 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} z-10`}
                onClick={() => handleSort('current_price')}
              >
                Price {sortKey === 'current_price' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th 
                className={`py-3 px-4 font-medium text-sm sticky top-0 cursor-pointer hover:bg-gray-700 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} z-10 hidden md:table-cell`}
                onClick={() => handleSort('market_cap')}
              >
                Market Cap {sortKey === 'market_cap' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th 
                className={`py-3 px-4 font-medium text-sm sticky top-0 cursor-pointer hover:bg-gray-700 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} z-10 hidden lg:table-cell`}
                onClick={() => handleSort('price_change_percentage_24h')}
              >
                24h % {sortKey === 'price_change_percentage_24h' && (sortDir === 'asc' ? '↑' : '↓')}
              </th>
              <th className={`py-3 px-4 font-medium text-sm sticky top-0 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} z-10 hidden sm:table-cell`}>7D Chart</th>
              <th className={`py-3 px-4 font-medium text-sm sticky top-0 ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'} z-10`}>⭐</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
            ) : paginatedCoins.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-gray-500">
                  {showFavoritesOnly ? 'No favorites yet. Click ⭐ to add!' : 'No coins found'}
                </td>
              </tr>
            ) : (
              paginatedCoins.map((coin) => (
                <tr 
                  key={coin.id} 
                  className={`border-b cursor-pointer transition-colors ${darkMode ? 'border-gray-700 hover:bg-gray-700/50' : 'border-gray-100 hover:bg-gray-50'}`}
                  onClick={() => setSelectedCoin(coin)}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedCoin(coin)}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${coin.name}`}
                >
                  <td className="py-3 px-4">
                    <span className={`font-mono text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{coin.market_cap_rank}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" loading="lazy" />
                      <div>
                        <div className="font-medium">{coin.name}</div>
                        <div className={`text-xs uppercase ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{coin.symbol}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono">{formatPrice(coin.current_price)}</td>
                  <td className={`py-3 px-4 font-mono hidden md:table-cell`}>{formatMarketCap(coin.market_cap)}</td>
                  <td className="py-3 px-4 hidden lg:table-cell">
                    {coin.price_change_percentage_24h !== null ? (
                      <span className={`font-mono ${coin.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {coin.price_change_percentage_24h >= 0 ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}%
                      </span>
                    ) : '-'}
                  </td>
                  <td className="py-3 px-4 hidden sm:table-cell">
                    {coin.sparkline_in_7d?.price && (
                      <Sparkline data={coin.sparkline_in_7d.price} positive={coin.price_change_percentage_24h >= 0} />
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFavorite(coin.id); }}
                      className="text-xl hover:scale-110 transition-transform cursor-pointer"
                      aria-label={favorites.includes(coin.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {favorites.includes(coin.id) ? '⭐' : '☆'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && filteredCoins.length > itemsPerPage && (
        <div className="mt-4 flex justify-center items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1 rounded bg-gray-700 text-white cursor-pointer disabled:opacity-50"
            aria-label="Previous page"
          >
            ←
          </button>
          <span className="text-sm">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1 rounded bg-gray-700 text-white cursor-pointer disabled:opacity-50"
            aria-label="Next page"
          >
            →
          </button>
        </div>
      )}

      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 p-3 bg-blue-500 text-white rounded-full shadow-lg cursor-pointer hover:bg-blue-600 transition-colors"
        aria-label="Back to top"
      >
        ↑
      </button>

      {selectedCoin && (
        <CoinModal coin={selectedCoin} darkMode={darkMode} onClose={() => setSelectedCoin(null)} />
      )}
    </div>
  );
}