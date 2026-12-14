import { render, screen, fireEvent } from '@testing-library/react';
import ActivityFeed from '../components/company/ActivityFeed';

const mockFeedback = [
  { id: 1, title: 'Login bug', createdAt: new Date().toISOString(), status: 'Open' },
  { id: 2, title: 'Dark mode', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'In Progress', updatedAt: new Date().toISOString() },
];

const mockFeatures = [
  { id: 1, title: 'Export CSV', createdAt: new Date().toISOString() },
];

describe('ActivityFeed', () => {
  it('does not render when closed', () => {
    render(<ActivityFeed feedback={mockFeedback} features={mockFeatures} isOpen={false} onClose={() => {}} />);
    expect(screen.queryByText('Activity Feed')).not.toBeInTheDocument();
  });

  it('renders when open', () => {
    render(<ActivityFeed feedback={mockFeedback} features={mockFeatures} isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('Activity Feed')).toBeInTheDocument();
  });

  it('shows feedback and feature activities', () => {
    render(<ActivityFeed feedback={mockFeedback} features={mockFeatures} isOpen={true} onClose={() => {}} />);
    expect(screen.getAllByText('Login bug').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Dark mode').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Export CSV')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(<ActivityFeed feedback={[]} features={[]} isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('No activity yet')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const onClose = vi.fn();
    render(<ActivityFeed feedback={mockFeedback} features={mockFeatures} isOpen={true} onClose={onClose} />);
    const closeBtn = screen.getByRole('button');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });
});
