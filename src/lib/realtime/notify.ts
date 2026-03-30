/**
 * Utilidad para notificar al servidor WebSocket sobre cambios en disponibilidad
 *
 * Esta función es llamada desde las APIs de backend cuando:
 * - Se hace una reserva (slot-booked)
 * - Se cancela una reserva (slot-released)
 * - Hay una actualización completa de disponibilidad (availability-updated)
 */

export type RealtimeEvent = 'slot-booked' | 'slot-released' | 'availability-updated';

interface NotifyPayload {
  event: RealtimeEvent;
  slug: string;
  date: string; // YYYY-MM-DD
  serviceId: string;
  slot?: string; // Required for slot-booked and slot-released
  slots?: string[]; // Required for availability-updated
}

interface NotifyResult {
  success: boolean;
  error?: string;
}

const WS_PORT = 3003;

/**
 * Notifica al servidor WebSocket sobre un cambio en disponibilidad
 *
 * @param payload - Datos del evento a notificar
 * @returns Resultado de la notificación
 *
 * @example
 * // Notificar que un slot fue reservado
 * await notifyRealtime({
 *   event: 'slot-booked',
 *   slug: 'mi-negocio',
 *   date: '2024-01-15',
 *   serviceId: 'abc123',
 *   slot: '10:00'
 * });
 *
 * @example
 * // Notificar que un slot fue liberado (cancelación)
 * await notifyRealtime({
 *   event: 'slot-released',
 *   slug: 'mi-negocio',
 *   date: '2024-01-15',
 *   serviceId: 'abc123',
 *   slot: '10:00'
 * });
 */
export async function notifyRealtime(payload: NotifyPayload): Promise<NotifyResult> {
  try {
    // Validate required fields
    if (!payload.event || !payload.slug || !payload.date || !payload.serviceId) {
      return {
        success: false,
        error: 'Missing required fields: event, slug, date, serviceId',
      };
    }

    // Validate event-specific fields
    if ((payload.event === 'slot-booked' || payload.event === 'slot-released') && !payload.slot) {
      return {
        success: false,
        error: 'slot field is required for slot-booked and slot-released events',
      };
    }

    if (payload.event === 'availability-updated' && !payload.slots) {
      return {
        success: false,
        error: 'slots field is required for availability-updated event',
      };
    }

    // Send notification to WebSocket server
    // Using localhost since this is server-to-server communication
    const response = await fetch(`http://localhost:${WS_PORT}/notify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: errorData.error || `HTTP ${response.status}`,
      };
    }

    return { success: true };
  } catch (error) {
    console.error('[RealtimeNotify] Error sending notification:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Notifica que un slot ha sido reservado
 *
 * @param slug - Slug del negocio
 * @param date - Fecha en formato YYYY-MM-DD
 * @param serviceId - ID del servicio
 * @param slot - Hora del slot en formato HH:mm
 */
export async function notifySlotBooked(
  slug: string,
  date: string,
  serviceId: string,
  slot: string
): Promise<NotifyResult> {
  return notifyRealtime({
    event: 'slot-booked',
    slug,
    date,
    serviceId,
    slot,
  });
}

/**
 * Notifica que un slot ha sido liberado (por cancelación)
 *
 * @param slug - Slug del negocio
 * @param date - Fecha en formato YYYY-MM-DD
 * @param serviceId - ID del servicio
 * @param slot - Hora del slot en formato HH:mm
 */
export async function notifySlotReleased(
  slug: string,
  date: string,
  serviceId: string,
  slot: string
): Promise<NotifyResult> {
  return notifyRealtime({
    event: 'slot-released',
    slug,
    date,
    serviceId,
    slot,
  });
}

/**
 * Notifica una actualización completa de disponibilidad
 *
 * @param slug - Slug del negocio
 * @param date - Fecha en formato YYYY-MM-DD
 * @param serviceId - ID del servicio
 * @param slots - Lista de todos los slots disponibles
 */
export async function notifyAvailabilityUpdated(
  slug: string,
  date: string,
  serviceId: string,
  slots: string[]
): Promise<NotifyResult> {
  return notifyRealtime({
    event: 'availability-updated',
    slug,
    date,
    serviceId,
    slots,
  });
}
