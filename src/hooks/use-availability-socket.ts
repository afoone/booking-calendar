'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { format } from 'date-fns';

interface RoomInfo {
  slug: string;
  date: string; // YYYY-MM-DD
  serviceId: string;
}

interface SlotEvent {
  slot: string;
  timestamp: string;
}

interface AvailabilityUpdateEvent {
  slots: string[];
  timestamp: string;
}

type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

interface UseAvailabilitySocketOptions {
  slug: string | null;
  date: Date | null;
  serviceId: string | null;
  onSlotBooked?: (slot: string) => void;
  onSlotReleased?: (slot: string) => void;
  onAvailabilityUpdated?: (slots: string[]) => void;
}

/**
 * Hook para conexión WebSocket de disponibilidad en tiempo real
 * - Conexión al WebSocket
 * - Actualización de cache de React Query
 * - Estado de conexión
 */
export function useAvailabilitySocket(options: UseAvailabilitySocketOptions) {
  const {
    slug,
    date,
    serviceId,
    onSlotBooked,
    onSlotReleased,
    onAvailabilityUpdated,
  } = options;

  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [lastEvent, setLastEvent] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const currentRoomRef = useRef<string | null>(null);
  const callbacksRef = useRef({ onSlotBooked, onSlotReleased, onAvailabilityUpdated });

  // Keep callbacks ref updated
  useEffect(() => {
    callbacksRef.current = { onSlotBooked, onSlotReleased, onAvailabilityUpdated };
  }, [onSlotBooked, onSlotReleased, onAvailabilityUpdated]);

  // Create room ID
  const dateStr = date ? format(date, 'yyyy-MM-dd') : null;
  const roomId = slug && dateStr && serviceId
    ? `${slug}:${dateStr}:${serviceId}`
    : null;

  // Track if we should be connected
  const shouldConnect = !!(slug && dateStr && serviceId);

  // Initialize socket connection
  useEffect(() => {
    // Only connect if we have valid params
    if (!shouldConnect) {
      // Clean up existing connection if params became invalid
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        currentRoomRef.current = null;
      }
      return;
    }

    // Connect to websocket server
    // IMPORTANT: Never use PORT in the URL, always use XTransformPort query param
    // DO NOT change the path, it is used by Caddy to forward the request to the correct port
    const socketInstance = io('/?XTransformPort=3003', {
      transports: ['websocket', 'polling'],
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    socketRef.current = socketInstance;

    // Set connecting status after socket is created
    socketInstance.on('connect', () => {
      console.log('[Socket] Connected:', socketInstance.id);
      setConnectionStatus('connected');
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
      setConnectionStatus('disconnected');
    });

    socketInstance.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error);
      setConnectionStatus('error');
    });

    socketInstance.on('reconnect', (attemptNumber) => {
      console.log('[Socket] Reconnected after', attemptNumber, 'attempts');
      setConnectionStatus('connected');
      // Re-join room if needed
      if (currentRoomRef.current) {
        const parts = currentRoomRef.current.split(':');
        if (parts.length === 3) {
          socketInstance.emit('join-availability', {
            slug: parts[0],
            date: parts[1],
            serviceId: parts[2],
          });
        }
      }
    });

    // Test event handler
    socketInstance.on('test-response', (data) => {
      console.log('[Socket] Test response:', data);
    });

    // Handle slot booked event
    socketInstance.on('slot-booked', (data: SlotEvent) => {
      console.log('[Socket] Slot booked:', data.slot);
      setLastEvent(`booked:${data.slot}`);
      callbacksRef.current.onSlotBooked?.(data.slot);
    });

    // Handle slot released event
    socketInstance.on('slot-released', (data: SlotEvent) => {
      console.log('[Socket] Slot released:', data.slot);
      setLastEvent(`released:${data.slot}`);
      callbacksRef.current.onSlotReleased?.(data.slot);
    });

    // Handle full availability update
    socketInstance.on('availability-updated', (data: AvailabilityUpdateEvent) => {
      console.log('[Socket] Availability updated:', data.slots.length, 'slots');
      setLastEvent('availability-updated');
      callbacksRef.current.onAvailabilityUpdated?.(data.slots);
    });

    // Handle joined room confirmation
    socketInstance.on('joined-availability', (data: { roomId: string; membersCount: number }) => {
      console.log('[Socket] Joined room:', data.roomId, 'Members:', data.membersCount);
    });

    return () => {
      console.log('[Socket] Cleaning up connection');
      if (currentRoomRef.current && socketInstance.connected) {
        const parts = currentRoomRef.current.split(':');
        if (parts.length === 3) {
          socketInstance.emit('leave-availability', {
            slug: parts[0],
            date: parts[1],
            serviceId: parts[2],
          });
        }
      }
      socketInstance.disconnect();
      socketRef.current = null;
      currentRoomRef.current = null;
      setConnectionStatus('disconnected');
    };
  }, [shouldConnect]); // Re-connect when shouldConnect changes

  // Join/leave room when roomId changes
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !roomId) return;

    // Leave current room if different
    if (currentRoomRef.current && currentRoomRef.current !== roomId) {
      const parts = currentRoomRef.current.split(':');
      if (parts.length === 3) {
        socket.emit('leave-availability', {
          slug: parts[0],
          date: parts[1],
          serviceId: parts[2],
        });
      }
    }

    // Join new room if connected
    if (socket.connected && roomId !== currentRoomRef.current) {
      const parts = roomId.split(':');
      if (parts.length === 3) {
        socket.emit('join-availability', {
          slug: parts[0],
          date: parts[1],
          serviceId: parts[2],
        });
        currentRoomRef.current = roomId;
      }
    } else if (!socket.connected) {
      // Will join when connected (handled in reconnect handler)
      currentRoomRef.current = roomId;
    }
  }, [roomId]);

  // Function to manually join room
  const joinRoom = useCallback((roomInfo: RoomInfo) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('join-availability', roomInfo);
      currentRoomRef.current = `${roomInfo.slug}:${roomInfo.date}:${roomInfo.serviceId}`;
    }
  }, []);

  // Function to manually leave room
  const leaveRoom = useCallback(() => {
    if (socketRef.current?.connected && currentRoomRef.current) {
      const parts = currentRoomRef.current.split(':');
      if (parts.length === 3) {
        socketRef.current.emit('leave-availability', {
          slug: parts[0],
          date: parts[1],
          serviceId: parts[2],
        });
      }
      currentRoomRef.current = null;
    }
  }, []);

  // Function to emit slot booked event (used by booking form)
  const emitSlotBooked = useCallback((slot: string) => {
    if (socketRef.current?.connected && slug && dateStr && serviceId) {
      socketRef.current.emit('slot-booked', {
        slug,
        date: dateStr,
        serviceId,
        slot,
      });
    }
  }, [slug, dateStr, serviceId]);

  // Function to emit slot released event (used by cancellation)
  const emitSlotReleased = useCallback((slot: string) => {
    if (socketRef.current?.connected && slug && dateStr && serviceId) {
      socketRef.current.emit('slot-released', {
        slug,
        date: dateStr,
        serviceId,
        slot,
      });
    }
  }, [slug, dateStr, serviceId]);

  // Test connection
  const testConnection = useCallback(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('test', { timestamp: new Date().toISOString() });
    }
  }, []);

  return {
    connectionStatus,
    isConnected: connectionStatus === 'connected',
    isConnecting: connectionStatus === 'connecting',
    lastEvent,
    roomId,
    joinRoom,
    leaveRoom,
    emitSlotBooked,
    emitSlotReleased,
    testConnection,
  };
}
