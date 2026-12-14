import { render, screen, fireEvent } from '@testing-library/react';
import SavedFilterViews from '../components/company/SavedFilterViews';

const STORAGE_KEY = 'savedFilterViews-1';

beforeEach(() => {
  localStorage.clear();
});

describe('SavedFilterViews', () => {
  const currentFilters = { searchTerm: 'test', statusFilter: 'Open', categoryFilter: 'All', sortBy: 'newest' };

  it('renders saved views button', () => {
    render(<SavedFilterViews companyId={1} currentFilters={currentFilters} onApply={() => {}} />);
    expect(screen.getByText('Saved Views')).toBeInTheDocument();
  });

  it('shows empty state when no saved views', () => {
    render(<SavedFilterViews companyId={1} currentFilters={currentFilters} onApply={() => {}} />);
    fireEvent.click(screen.getByText('Saved Views'));
    expect(screen.getByText('No saved views yet')).toBeInTheDocument();
  });

  it('saves a new view', () => {
    render(<SavedFilterViews companyId={1} currentFilters={currentFilters} onApply={() => {}} />);
    fireEvent.click(screen.getByText('Saved Views'));
    fireEvent.click(screen.getByText('Save Current View'));
    const input = screen.getByPlaceholderText('View name...');
    fireEvent.change(input, { target: { value: 'Open Bugs' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save view' }));
    expect(screen.getByText('Open Bugs')).toBeInTheDocument();
  });

  it('applies a saved view', () => {
    const onApply = vi.fn();
    render(<SavedFilterViews companyId={1} currentFilters={currentFilters} onApply={onApply} />);
    fireEvent.click(screen.getByText('Saved Views'));
    fireEvent.click(screen.getByText('Save Current View'));
    const input = screen.getByPlaceholderText('View name...');
    fireEvent.change(input, { target: { value: 'Open Bugs' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save view' }));
    fireEvent.click(screen.getByText('Open Bugs'));
    expect(onApply).toHaveBeenCalledWith(currentFilters);
  });

  it('deletes a saved view', () => {
    render(<SavedFilterViews companyId={1} currentFilters={currentFilters} onApply={() => {}} />);
    fireEvent.click(screen.getByText('Saved Views'));
    fireEvent.click(screen.getByText('Save Current View'));
    const input = screen.getByPlaceholderText('View name...');
    fireEvent.change(input, { target: { value: 'Test View' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save view' }));
    expect(screen.getByText('Test View')).toBeInTheDocument();
    const deleteBtn = screen.getByRole('button', { name: 'Delete view Test View' });
    fireEvent.click(deleteBtn);
    expect(screen.queryByText('Test View')).not.toBeInTheDocument();
  });

  it('persists views in localStorage', () => {
    const { unmount } = render(<SavedFilterViews companyId={1} currentFilters={currentFilters} onApply={() => {}} />);
    fireEvent.click(screen.getByText('Saved Views'));
    fireEvent.click(screen.getByText('Save Current View'));
    const input = screen.getByPlaceholderText('View name...');
    fireEvent.change(input, { target: { value: 'Persisted View' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save view' }));
    unmount();

    render(<SavedFilterViews companyId={1} currentFilters={currentFilters} onApply={() => {}} />);
    fireEvent.click(screen.getByText('Saved Views'));
    expect(screen.getByText('Persisted View')).toBeInTheDocument();
  });
});
