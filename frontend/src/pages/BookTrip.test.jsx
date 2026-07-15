import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import BookTrip from './BookTrip';
import { apiGetTrip } from '../services/api';
import { useAuth } from '../context/useAuth';

// Mock dependencies
vi.mock('../services/api', () => ({
  apiGetTrip: vi.fn(),
  apiCreateBooking: vi.fn(),
}));

vi.mock('../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

// Mock lucide-react to avoid issues with SVG components
vi.mock('lucide-react', () => ({
  ChevronLeft: () => <span data-testid="chevron-left" />,
  Info: () => <span data-testid="info" />,
  Calendar: () => <span data-testid="calendar" />,
  Clock: () => <span data-testid="clock" />,
  MapPin: () => <span data-testid="map-pin" />,
  Bus: () => <span data-testid="bus" />,
  ShieldCheck: () => <span data-testid="shield-check" />,
  Armchair: () => <span data-testid="armchair" />,
}));

const mockTrip = {
  id: 'trip123',
  source: 'City A',
  destination: 'City B',
  date: '2026-05-20',
  departureTime: '10:00 AM',
  fare: 500,
  bus: {
    totalSeats: 40,
    busNumber: 'KA-01-1234',
    busType: 'AC Sleeper',
  },
  bookedSeats: [5, 10, 15], // Seats 5, 10, and 15 are already booked
};

describe('BookTrip Page', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAuth.mockReturnValue({
      session: { user: { id: 'user1' } },
      isPassenger: true,
    });
  });

  it('should disable seats that are already booked', async () => {
    apiGetTrip.mockResolvedValue(mockTrip);

    render(
      <MemoryRouter initialEntries={['/book/trip123']}>
        <Routes>
          <Route path="/book/:tripId" element={<BookTrip />} />
        </Routes>
      </MemoryRouter>
    );

    // Wait for the trip data to load
    await waitFor(() => expect(screen.queryByText(/Preparing seat map.../i)).not.toBeInTheDocument());

    // Check if booked seats are disabled
    const seat5 = screen.getByText('5').closest('button');
    const seat10 = screen.getByText('10').closest('button');
    const seat15 = screen.getByText('15').closest('button');
    const seat1 = screen.getByText('1').closest('button');

    expect(seat5).toBeDisabled();
    expect(seat10).toBeDisabled();
    expect(seat15).toBeDisabled();
    expect(seat1).not.toBeDisabled();

    // Verify visual feedback for taken seat (checking class)
    expect(seat5).toHaveClass('cursor-not-allowed');
    expect(seat5).toHaveClass('bg-slate-200');
  });

  it('should allow selecting available seats', async () => {
    apiGetTrip.mockResolvedValue(mockTrip);

    render(
      <MemoryRouter initialEntries={['/book/trip123']}>
        <Routes>
          <Route path="/book/:tripId" element={<BookTrip />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.queryByText(/Preparing seat map.../i)).not.toBeInTheDocument());

    const seat1 = screen.getByText('1').closest('button');
    
    // Select seat 1
    fireEvent.click(seat1);
    
    // Check if it's selected (checking class for selected state)
    expect(seat1).toHaveClass('bg-primary-600');
    expect(screen.getByText('Seats Selected')).toBeInTheDocument();
  });
});
