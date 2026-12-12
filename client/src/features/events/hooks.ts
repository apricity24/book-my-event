import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchEvent, searchEvents } from '../../api/events';
import type { EventFilters } from '../../api/types';

export const eventKeys = {
  all: ['events'] as const,
  list: (filters: EventFilters, includePast: boolean) =>
    ['events', 'list', filters, includePast] as const,
  detail: (id: number) => ['events', 'detail', id] as const,
};

export const useEvents = (filters: EventFilters, includePast = false) =>
  useQuery({
    queryKey: eventKeys.list(filters, includePast),
    queryFn: () => searchEvents({ ...filters, includePast }),
    placeholderData: keepPreviousData,
  });

export const useEvent = (id: number) =>
  useQuery({
    queryKey: eventKeys.detail(id),
    queryFn: () => fetchEvent(id),
    enabled: Number.isFinite(id),
  });
