import { render, screen, fireEvent } from '@testing-library/react';
import QuickStatsBar from '../components/company/QuickStatsBar';

const mockFeedback = [
  { id: 1, status: 'Open', category: 'Bug', createdAt: new Date().toISOString() },
  { id: 2, status: 'Open', category: 'Feature', createdAt: new Date().toISOString() },
  { id: 3, status: 'In Progress', category: 'Improvement', createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 4, status: 'Resolved', category: 'Bug', createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
];

const mockFeatures = [
  { id: 1, status: 'PLANNED', votes: 5 },
  { id: 2, status: 'IN_PROGRESS', votes: 3 },
  { id: 3, status: 'COMPLETED', votes: 8 },
];

describe('QuickStatsBar', () => {
  it('renders collapsed state by default', () => {
    render(<QuickStatsBar feedback={mockFeedback} features={mockFeatures} />);
    expect(screen.getByText('Quick Stats')).toBeInTheDocument();
    expect(screen.queryByText('Total Feedback')).not.toBeInTheDocument();
  });

  it('expands and shows stats on click', () => {
    render(<QuickStatsBar feedback={mockFeedback} features={mockFeatures} />);
    fireEvent.click(screen.getByText('Quick Stats'));
    expect(screen.getByText('Total Feedback')).toBeInTheDocument();
    expect(screen.getAllByText('4').length).toBe(2);
    expect(screen.getByText('Total Features')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('calculates correct stat values', () => {
    render(<QuickStatsBar feedback={mockFeedback} features={mockFeatures} />);
    fireEvent.click(screen.getByText('Quick Stats'));
    expect(screen.getByText('Total Votes')).toBeInTheDocument();
    expect(screen.getByText('16')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getAllByText('2').length).toBeGreaterThanOrEqual(1);
  });

  it('handles empty feedback and features', () => {
    render(<QuickStatsBar feedback={[]} features={[]} />);
    fireEvent.click(screen.getByText('Quick Stats'));
    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Total Feedback')).toBeInTheDocument();
    expect(screen.getByText('Top Category')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
