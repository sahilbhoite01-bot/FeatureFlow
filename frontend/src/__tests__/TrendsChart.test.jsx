import { render, screen } from '@testing-library/react';
import TrendsChart from '../components/company/TrendsChart';

const mockTrends = {
  '2026-05-01': 5,
  '2026-05-08': 12,
  '2026-05-15': 8,
  '2026-05-22': 15,
  '2026-05-29': 10,
};

describe('TrendsChart', () => {
  it('renders with trend data', () => {
    render(<TrendsChart trends={mockTrends} period="weekly" />);
    expect(screen.getByText('Feedback Volume (Weekly)')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(<TrendsChart trends={{}} period="daily" />);
    expect(screen.getByText('No trend data available yet')).toBeInTheDocument();
  });

  it('renders daily label when period is daily', () => {
    render(<TrendsChart trends={mockTrends} period="daily" />);
    expect(screen.getByText('Feedback Volume (Daily)')).toBeInTheDocument();
  });

  it('renders correct number of bars', () => {
    render(<TrendsChart trends={mockTrends} period="weekly" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it('handles large values', () => {
    const large = { '2026-01-01': 1000, '2026-01-08': 500 };
    render(<TrendsChart trends={large} period="weekly" />);
    expect(screen.getByText('Feedback Volume (Weekly)')).toBeInTheDocument();
  });
});
