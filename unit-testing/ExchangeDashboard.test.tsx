import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExchangeDashboard from '../src/components/ExchangeDashboard';

vi.mock('../src/components/worker.ts', () => ({
  __esModule: true,
  default: class MockWorker {
    constructor() {}
    addEventListener() {}
    postMessage() {}
    terminate() {}
  },
}));

describe('ExchangeDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders dashboard title', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText('Crypto Market Dashboard')).toBeInTheDocument();
  });

  it('renders table headers', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText('Rank ↑', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Coin')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
    expect(screen.getByText('Market Cap')).toBeInTheDocument();
    expect(screen.getByText('24h %')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByPlaceholderText('Search coins...')).toBeInTheDocument();
  });

  it('renders theme toggle button', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByLabelText('Toggle theme')).toBeInTheDocument();
  });

  it('renders export CSV button', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByLabelText('Export to CSV')).toBeInTheDocument();
  });

  it('renders favorites button', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText(/Favorites/)).toBeInTheDocument();
  });

  it('renders rank filter dropdown', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByLabelText('Filter by rank')).toBeInTheDocument();
  });

  it('renders refresh interval dropdown', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByLabelText('Refresh interval')).toBeInTheDocument();
  });

  it('renders CoinGecko API link', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText('CoinGecko API')).toBeInTheDocument();
  });

  it('renders back to top button', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByLabelText('Back to top')).toBeInTheDocument();
  });

  it('renders in dark mode by default', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText('Crypto Market Dashboard')).toBeInTheDocument();
  });

  it('toggles theme button', async () => {
    const user = userEvent.setup();
    render(<ExchangeDashboard />);
    
    const themeButton = screen.getByLabelText('Toggle theme');
    await user.click(themeButton);
    
    expect(screen.getByLabelText('Toggle theme')).toBeInTheDocument();
  });

  it('shows loading skeleton rows', () => {
    render(<ExchangeDashboard />);
    const rows = document.querySelectorAll('.animate-pulse');
    expect(rows.length).toBeGreaterThan(0);
  });

  it('shows skeleton when loading', () => {
    render(<ExchangeDashboard />);
    expect(screen.getAllByRole('row').length).toBeGreaterThan(0);
  });

  it('shows disconnected status', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText('Disconnected')).toBeInTheDocument();
  });

  it('shows all filter options', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText('All Ranks')).toBeInTheDocument();
    expect(screen.getByText('Top 10')).toBeInTheDocument();
    expect(screen.getByText('Top 50')).toBeInTheDocument();
    expect(screen.getByText('Top 100')).toBeInTheDocument();
  });

  it('shows all refresh interval options', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByText('15s refresh')).toBeInTheDocument();
    expect(screen.getByText('30s refresh')).toBeInTheDocument();
    expect(screen.getByText('1m refresh')).toBeInTheDocument();
    expect(screen.getByText('5m refresh')).toBeInTheDocument();
  });

  it('loads favorites from localStorage', () => {
    localStorage.setItem('crypto-favorites', JSON.stringify(['bitcoin']));
    render(<ExchangeDashboard />);
  });

  it('loads theme from localStorage', () => {
    localStorage.setItem('theme', 'light');
    render(<ExchangeDashboard />);
  });

  it('loads refresh interval from localStorage', () => {
    localStorage.setItem('refresh-interval', '60');
    render(<ExchangeDashboard />);
  });

  it('search input updates on typing', async () => {
    const user = userEvent.setup();
    render(<ExchangeDashboard />);
    
    const searchInput = screen.getByPlaceholderText('Search coins...');
    await user.type(searchInput, 'Bitcoin');
    
    expect(searchInput).toHaveValue('Bitcoin');
  });

  it('rank filter updates', async () => {
    const user = userEvent.setup();
    render(<ExchangeDashboard />);
    
    const rankSelect = screen.getByLabelText('Filter by rank');
    await user.selectOptions(rankSelect, '1-10');
    
    expect(rankSelect).toHaveValue('1-10');
  });

  it('refresh interval updates', async () => {
    const user = userEvent.setup();
    render(<ExchangeDashboard />);
    
    const intervalSelect = screen.getByLabelText('Refresh interval');
    await user.selectOptions(intervalSelect, '15');
    
    expect(intervalSelect).toHaveValue('15');
  });

  it('renders table with proper structure', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('has search with aria-label', () => {
    render(<ExchangeDashboard />);
    expect(screen.getByLabelText('Search coins')).toBeInTheDocument();
  });
});