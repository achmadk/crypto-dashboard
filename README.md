# Crypto Market Dashboard

A real-time cryptocurrency market dashboard built with Next.js, powered by CoinGecko API. Features a modern UI with Server-Sent Events (SSE) for live data updates, PWA support, and a comprehensive feature set.

## ✨ Features

### Data & Updates
- **Real-time updates** via Server-Sent Events (SSE) - no polling required
- **Configurable refresh interval** - 15s, 30s, 1m, 5m options (persisted)
- **Web Worker** - SSE handling runs off the main thread for better performance

### UI/UX
- **Dark/Light theme** - Toggle with persistence
- **Search & Filter** - Search by coin name/symbol, filter by rank
- **Sortable columns** - Click headers to sort by rank, price, market cap, 24h%
- **Pagination** - 15 items per page with keyboard navigation (←/→)
- **Sparkline charts** - 7-day price visualization with gradient fill
- **Coin detail modal** - Click any row to see ATH, ATL, dates, volume
- **Loading skeleton** - Shimmer effect while data loads

### Interactivity
- **Favorites** - Pin coins to watch list (persisted to localStorage)
- **CSV Export** - Download filtered data
- **Back to top** - Floating button for long lists

### PWA & Offline
- **Installable** - Add to Home Screen on mobile
- **Offline support** - Service worker caches static assets and API responses
- **Offline indicator** - Shows when browser is disconnected

### Accessibility
- **ARIA labels** - All interactive elements labeled
- **Keyboard navigation** - Arrow keys for pagination, Enter to open modal
- **Cursor pointers** - Visual feedback on all clickable elements

## 🏗️ Project Structure

```
src/
├── app/
│   ├── api/sse/route.ts          # SSE endpoint for CoinGecko data
│   ├── utils/
│   │   └── integration/
│   │       └── coingecko.ts      # CoinGecko API client
│   ├── layout.tsx                # Root layout with PWA meta
│   └── page.tsx                  # Main page
├── components/
│   ├── ExchangeDashboard.tsx     # Main dashboard component
│   ├── worker.ts                 # Web Worker for SSE
│   └── ServiceWorkerRegistration.tsx
└── public/
    ├── manifest.json              # PWA manifest
    ├── sw.js                      # Service worker
    └── icon.svg                   # App icon
```

### Key Files

| File | Description |
|------|-------------|
| `ExchangeDashboard.tsx` | Main component with all UI logic |
| `route.ts` | Next.js API route for SSE streaming |
| `worker.ts` | Web Worker handling EventSource |
| `sw.js` | Service Worker for caching/offline |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
cd coingecko-sse-nextjs

# Install dependencies
npm install

# Add your CoinGecko API key (optional, for higher rate limits)
# Create .env.local file:
COINGECKO_API_KEY=your_api_key_here
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
npm start
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `COINGECKO_API_KEY` | CoinGecko API key (optional) | Demo mode |

### API Configuration

The SSE endpoint fetches from CoinGecko with:
- Currency: IDR
- Sparkline data: enabled
- Update interval: 30 seconds (default)

To change these, edit `src/app/api/sse/route.ts`.

## 📱 PWA Usage

1. Open the app in a browser
2. **Chrome/Edge**: DevTools → Application → PWA → "Install"
3. **iOS**: Share button → "Add to Home Screen"
4. **Android**: Menu → "Install App" or "Add to Home Screen"

The app works offline with cached data.

## 🧪 Testing

This project uses:
- **Vitest** with **Testing Library** for unit testing
- **Playwright** for end-to-end (E2E) testing

### Unit Testing

Setup:
```bash
npm install
```

Run unit tests:
```bash
npm test           # watch mode
npm run test:run   # single run
```

### E2E Testing

Setup:
```bash
# Install Playwright browsers
npx playwright install chromium
```

Run E2E tests:
```bash
npm run test:e2e         # headless
npm run test:e2e:ui      # with UI mode
npm run test:e2e:headed   # headed mode
```

### E2E Test Files

| File | Description |
|------|-------------|
| `e2e/dashboard.spec.ts` | Dashboard feature tests |
| `playwright.config.ts` | Playwright configuration |

### E2E Test Coverage

- Page loads correctly
- Search and filter functionality
- Theme toggle
- Favorites toggle
- CSV export
- Table sorting
- Responsive design
- PWA manifest and service worker
- Accessibility (ARIA labels, keyboard nav)

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **API**: CoinGecko v3 API
- **PWA**: Service Worker + Web App Manifest
- **Testing**: Vitest + Testing Library + Playwright

## 📄 License

MIT

## 🙏 Acknowledgments

- [CoinGecko API](https://www.coingecko.com/en/api) for cryptocurrency data
- [Next.js](https://nextjs.org) for the framework
- [Tailwind CSS](https://tailwindcss.com) for styling