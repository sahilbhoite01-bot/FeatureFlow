import { render, screen, fireEvent } from '@testing-library/react';
import ExportHub from '../components/company/ExportHub';

const mockFeedback = [
  { id: 1, title: 'Bug report', description: 'Something broke', category: 'Bug', status: 'Open', votes: 5, createdAt: new Date().toISOString() },
  { id: 2, title: 'Feature request', description: 'Add dark mode', category: 'Feature', status: 'Open', votes: 3, createdAt: new Date().toISOString() },
];

const mockFeatures = [
  { id: 1, title: 'Export', votes: 10, status: 'COMPLETED' },
];

describe('ExportHub', () => {
  it('does not render when closed', () => {
    render(<ExportHub feedback={mockFeedback} features={mockFeatures} companyName="TestCo" isOpen={false} onClose={() => {}} />);
    expect(screen.queryByText('Export Data')).not.toBeInTheDocument();
  });

  it('renders when open', () => {
    render(<ExportHub feedback={mockFeedback} features={mockFeatures} companyName="TestCo" isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('Export Data')).toBeInTheDocument();
  });

  it('shows export options', () => {
    render(<ExportHub feedback={mockFeedback} features={mockFeatures} companyName="TestCo" isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('Export CSV')).toBeInTheDocument();
    expect(screen.getByText('Summary Report')).toBeInTheDocument();
  });

  it('calls onClose from the named close button', () => {
    const onClose = vi.fn();
    render(
      <ExportHub feedback={mockFeedback} features={mockFeatures} companyName="TestCo" isOpen={true} onClose={onClose} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close export' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('renders with empty data', () => {
    render(<ExportHub feedback={[]} features={[]} companyName="EmptyCo" isOpen={true} onClose={() => {}} />);
    expect(screen.getByText('Export Data')).toBeInTheDocument();
  });
});
