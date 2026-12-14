import { render, screen } from '@testing-library/react';
import TimelineView from '../components/company/TimelineView';

const mockFeatures = [
  { id: 1, title: 'Feature A', status: 'PENDING', targetDate: null },
  { id: 2, title: 'Feature B', status: 'IN_PROGRESS', targetDate: new Date(Date.now() + 30 * 86400000).toISOString() },
  { id: 3, title: 'Feature C', status: 'COMPLETED', targetDate: new Date(Date.now() + 60 * 86400000).toISOString() },
  { id: 4, title: 'Feature D', status: 'RELEASED', targetDate: null },
];

describe('TimelineView', () => {
  it('renders timeline with features', () => {
    render(<TimelineView features={mockFeatures} />);
    expect(screen.getByText('Roadmap Timeline')).toBeInTheDocument();
    expect(screen.getByText('Feature A')).toBeInTheDocument();
    expect(screen.getByText('Feature B')).toBeInTheDocument();
    expect(screen.getByText('Feature C')).toBeInTheDocument();
  });

  it('filters out RELEASED features', () => {
    render(<TimelineView features={mockFeatures} />);
    expect(screen.queryByText('Feature D')).not.toBeInTheDocument();
  });

  it('shows status legend', () => {
    render(<TimelineView features={mockFeatures} />);
    expect(screen.getAllByText('PENDING').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('PLANNED').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('IN PROGRESS').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('COMPLETED').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('RELEASED').length).toBeGreaterThanOrEqual(1);
  });

  it('shows empty state when no features', () => {
    render(<TimelineView features={[]} />);
    expect(screen.getByText('No features to show in timeline')).toBeInTheDocument();
  });

  it('shows empty state when all features are released', () => {
    const released = [{ id: 1, title: 'Done', status: 'RELEASED' }];
    render(<TimelineView features={released} />);
    expect(screen.getByText('No features to show in timeline')).toBeInTheDocument();
  });
});
