import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookTickets, cancelBooking, fetchMyBookings } from '../../api/bookings';
import { eventKeys } from '../events/hooks';

export const bookingKeys = { mine: ['bookings', 'mine'] as const };

export const useMyBookings = () =>
  useQuery({ queryKey: bookingKeys.mine, queryFn: fetchMyBookings });

export function useBookTickets(eventId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tickets: number) => bookTickets(eventId, tickets),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      queryClient.invalidateQueries({ queryKey: bookingKeys.mine });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelBooking,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      queryClient.invalidateQueries({ queryKey: bookingKeys.mine });
    },
  });
}
