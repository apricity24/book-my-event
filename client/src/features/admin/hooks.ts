import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addSeats, createEvent, deleteEvent, updateEvent } from '../../api/events';
import type { EventInput } from '../../api/types';
import { eventKeys } from '../events/hooks';

function useEventMutation<TVars, TResult>(fn: (vars: TVars) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventKeys.all }),
  });
}

export const useCreateEvent = () => useEventMutation((input: EventInput) => createEvent(input));

export const useUpdateEvent = (id: number) =>
  useEventMutation((input: Partial<Omit<EventInput, 'seats'>>) => updateEvent(id, input));

export const useAddSeats = (id: number) => useEventMutation((seats: number) => addSeats(id, seats));

export const useDeleteEvent = () => useEventMutation((id: number) => deleteEvent(id));
