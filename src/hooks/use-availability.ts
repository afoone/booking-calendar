'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

export interface AvailabilityResponse {
  slots: string[];
  timezone: string;
}

export interface AvailabilityParams {
  slug: string;
  date: Date | null;
  serviceId: string | null;
}

/**
 * Hook para obtener disponibilidad de citas con React Query
 * - Caching con staleTime 10s
 * - Polling cada 60s como fallback
 * - Retry automático con backoff
 */
export function useAvailability(params: AvailabilityParams) {
  const { slug, date, serviceId } = params;
  const queryClient = useQueryClient();

  const dateStr = date ? format(date, 'yyyy-MM-dd') : null;

  const queryKey = ['availability', slug, dateStr, serviceId];

  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<AvailabilityResponse> => {
      if (!dateStr || !serviceId) {
        return { slots: [], timezone: 'UTC' };
      }

      const url = `/api/public/${slug}/availability?date=${dateStr}&serviceId=${serviceId}`;
      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al obtener disponibilidad');
      }

      return response.json();
    },
    enabled: !!dateStr && !!serviceId && !!slug,
    staleTime: 10 * 1000, // 10 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
    refetchInterval: 60 * 1000, // Polling cada 60s como fallback
    refetchIntervalInBackground: false,
    retry: (failureCount, error) => {
      // No reintentar si es un error 404
      if (error.message.includes('no encontrado')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000), // Backoff exponencial
  });

  // Función para invalidar manualmente el cache
  const invalidateAvailability = () => {
    queryClient.invalidateQueries({ queryKey });
  };

  // Función para actualizar el cache directamente (usado por WebSocket)
  const setAvailability = (newSlots: string[]) => {
    queryClient.setQueryData<AvailabilityResponse>(queryKey, (old) => {
      if (!old) return { slots: newSlots, timezone: 'UTC' };
      return { ...old, slots: newSlots };
    });
  };

  // Función para remover un slot del cache (cuando alguien reserva)
  const removeSlot = (slot: string) => {
    queryClient.setQueryData<AvailabilityResponse>(queryKey, (old) => {
      if (!old) return old;
      return {
        ...old,
        slots: old.slots.filter((s) => s !== slot),
      };
    });
  };

  // Función para agregar un slot al cache (cuando alguien cancela)
  const addSlot = (slot: string) => {
    queryClient.setQueryData<AvailabilityResponse>(queryKey, (old) => {
      if (!old) return { slots: [slot], timezone: 'UTC' };
      if (old.slots.includes(slot)) return old;
      return {
        ...old,
        slots: [...old.slots, slot].sort(),
      };
    });
  };

  return {
    ...query,
    slots: query.data?.slots ?? [],
    timezone: query.data?.timezone ?? 'UTC',
    invalidateAvailability,
    setAvailability,
    removeSlot,
    addSlot,
  };
}
