import { render, screen, fireEvent } from '@testing-library/react';
import FeedbackList from '../components/company/FeedbackList';

const mockFeedback = [
  { id: 1, title: 'Bug A', description: 'Desc A', category: 'Bug', status: 'Open', votes: 5, createdAt: new Date().toISOString() },
  { id: 2, title: 'Feature B', description: 'Desc B', category: 'Feature', status: 'In Progress', votes: 3, createdAt: new Date().toISOString() },
  { id: 3, title: 'Improvement C', description: 'Desc C', category: 'Improvement', status: 'Resolved', votes: 8, createdAt: new Date().toISOString() },
];

describe('FeedbackList bulk mode', () => {
  it('renders feedback items normally', () => {
    render(<FeedbackList feedback={mockFeedback} />);
    expect(screen.getByText('Bug A')).toBeInTheDocument();
    expect(screen.getByText('Feature B')).toBeInTheDocument();
    expect(screen.getByText('Improvement C')).toBeInTheDocument();
  });

  it('shows checkboxes in bulk mode', () => {
    render(<FeedbackList feedback={mockFeedback} bulkMode={true} selectedIds={[]} onToggleSelect={() => {}} />);
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBe(3);
  });

  it('does not show checkboxes in normal mode', () => {
    render(<FeedbackList feedback={mockFeedback} bulkMode={false} />);
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('shows checked state for selected items', () => {
    render(<FeedbackList feedback={mockFeedback} bulkMode={true} selectedIds={[1]} onToggleSelect={() => {}} />);
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();
    expect(checkboxes[2]).not.toBeChecked();
  });

  it('calls onToggleSelect when checkbox clicked', () => {
    const onToggle = vi.fn();
    render(<FeedbackList feedback={mockFeedback} bulkMode={true} selectedIds={[]} onToggleSelect={onToggle} />);
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(onToggle).toHaveBeenCalledWith(1);
  });

  it('calls onSelect when item clicked in normal mode', () => {
    const onSelect = vi.fn();
    render(<FeedbackList feedback={mockFeedback} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Bug A'));
    expect(onSelect).toHaveBeenCalledWith(mockFeedback[0]);
  });

  it('does not call onSelect when item clicked in bulk mode', () => {
    const onSelect = vi.fn();
    render(<FeedbackList feedback={mockFeedback} onSelect={onSelect} bulkMode={true} selectedIds={[]} onToggleSelect={() => {}} />);
    fireEvent.click(screen.getByText('Bug A'));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('hides vote button in bulk mode', () => {
    render(<FeedbackList feedback={mockFeedback} bulkMode={true} selectedIds={[]} onToggleSelect={() => {}} onVote={() => {}} votedItems={[]} />);
    expect(screen.queryByText('5')).not.toBeInTheDocument();
  });
});
