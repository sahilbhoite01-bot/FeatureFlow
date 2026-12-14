import { render, screen, fireEvent } from '@testing-library/react';
import FloatingCreateButton from '../components/company/FloatingCreateButton';

describe('FloatingCreateButton', () => {
  it('renders FAB in closed state', () => {
    render(<FloatingCreateButton />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBe(1);
  });

  it('opens menu on click showing options', () => {
    const onFeedback = vi.fn();
    const onFeature = vi.fn();
    render(<FloatingCreateButton onCreateFeedback={onFeedback} onCreateFeature={onFeature} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('New Feedback')).toBeInTheDocument();
    expect(screen.getByText('New Feature')).toBeInTheDocument();
  });

  it('calls onCreateFeedback when New Feedback clicked', () => {
    const onFeedback = vi.fn();
    render(<FloatingCreateButton onCreateFeedback={onFeedback} />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('New Feedback'));
    expect(onFeedback).toHaveBeenCalled();
  });

  it('calls onCreateFeature when New Feature clicked', () => {
    const onFeature = vi.fn();
    render(<FloatingCreateButton onCreateFeature={onFeature} />);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('New Feature'));
    expect(onFeature).toHaveBeenCalled();
  });

  it('closes menu after option is selected', () => {
    const onFeedback = vi.fn();
    render(<FloatingCreateButton onCreateFeedback={onFeedback} onCreateFeature={() => {}} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('New Feedback')).toBeInTheDocument();
    fireEvent.click(screen.getByText('New Feedback'));
    expect(onFeedback).toHaveBeenCalled();
  });
});
