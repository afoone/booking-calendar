import { createServer } from 'http';
import { Server, Socket } from 'socket.io';

const httpServer = createServer();
const io = new Server(httpServer, {
  // DO NOT change the path, it is used by Caddy to forward the request to the correct port
  path: '/',
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Types
interface SlotUpdate {
  slug: string;
  date: string; // YYYY-MM-DD
  serviceId: string;
  slot: string; // HH:mm
}

interface AvailabilityUpdate extends SlotUpdate {
  slots: string[]; // All available slots
}

interface RoomInfo {
  slug: string;
  date: string;
  serviceId: string;
}

// Store connected clients per business namespace
const businessRooms = new Map<string, Set<string>>();

// Generate room ID from business slug, date, and service
const getRoomId = (slug: string, date: string, serviceId: string): string => {
  return `${slug}:${date}:${serviceId}`;
};

// Parse room ID back to components
const parseRoomId = (roomId: string): RoomInfo | null => {
  const parts = roomId.split(':');
  if (parts.length !== 3) return null;
  return {
    slug: parts[0],
    date: parts[1],
    serviceId: parts[2],
  };
};

io.on('connection', (socket: Socket) => {
  console.log(`[WS] Client connected: ${socket.id}`);

  // Join a specific business/date/service room for availability updates
  socket.on('join-availability', (data: RoomInfo) => {
    const { slug, date, serviceId } = data;
    const roomId = getRoomId(slug, date, serviceId);

    socket.join(roomId);
    console.log(`[WS] Client ${socket.id} joined room: ${roomId}`);

    // Track room members
    if (!businessRooms.has(roomId)) {
      businessRooms.set(roomId, new Set());
    }
    businessRooms.get(roomId)!.add(socket.id);

    // Send acknowledgment
    socket.emit('joined-availability', {
      roomId,
      membersCount: businessRooms.get(roomId)?.size ?? 0,
    });
  });

  // Leave a specific room
  socket.on('leave-availability', (data: RoomInfo) => {
    const { slug, date, serviceId } = data;
    const roomId = getRoomId(slug, date, serviceId);

    socket.leave(roomId);
    console.log(`[WS] Client ${socket.id} left room: ${roomId}`);

    const room = businessRooms.get(roomId);
    if (room) {
      room.delete(socket.id);
      if (room.size === 0) {
        businessRooms.delete(roomId);
      }
    }
  });

  // Handle slot booked event (from booking API)
  socket.on('slot-booked', (data: SlotUpdate) => {
    const { slug, date, serviceId, slot } = data;
    const roomId = getRoomId(slug, date, serviceId);

    console.log(`[WS] Slot booked: ${slot} in room ${roomId}`);

    // Broadcast to all clients in the room (except sender)
    socket.to(roomId).emit('slot-booked', {
      slot,
      timestamp: new Date().toISOString(),
    });
  });

  // Handle slot released event (from cancellation API)
  socket.on('slot-released', (data: SlotUpdate) => {
    const { slug, date, serviceId, slot } = data;
    const roomId = getRoomId(slug, date, serviceId);

    console.log(`[WS] Slot released: ${slot} in room ${roomId}`);

    // Broadcast to all clients in the room (except sender)
    socket.to(roomId).emit('slot-released', {
      slot,
      timestamp: new Date().toISOString(),
    });
  });

  // Handle full availability update (from server-side events)
  socket.on('availability-updated', (data: AvailabilityUpdate) => {
    const { slug, date, serviceId, slots } = data;
    const roomId = getRoomId(slug, date, serviceId);

    console.log(`[WS] Availability updated in room ${roomId}: ${slots.length} slots`);

    // Broadcast to all clients in the room
    io.to(roomId).emit('availability-updated', {
      slots,
      timestamp: new Date().toISOString(),
    });
  });

  // Handle test event
  socket.on('test', (data) => {
    console.log('[WS] Received test message:', data);
    socket.emit('test-response', {
      message: 'Availability WS server received test message',
      data: data,
      timestamp: new Date().toISOString()
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`[WS] Client disconnected: ${socket.id}`);

    // Clean up room tracking
    businessRooms.forEach((members, roomId) => {
      if (members.has(socket.id)) {
        members.delete(socket.id);
        if (members.size === 0) {
          businessRooms.delete(roomId);
          console.log(`[WS] Room ${roomId} is now empty and removed`);
        }
      }
    });
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error(`[WS] Socket error (${socket.id}):`, error);
  });
});

// API endpoint for internal notifications (from Next.js API routes)
// This allows the Next.js backend to notify the WebSocket server
const notifyHandler = (req: any, res: any) => {
  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk: string) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const { event, slug, date, serviceId, slot, slots } = data;
        const roomId = getRoomId(slug, date, serviceId);

        switch (event) {
          case 'slot-booked':
            io.to(roomId).emit('slot-booked', { slot, timestamp: new Date().toISOString() });
            break;
          case 'slot-released':
            io.to(roomId).emit('slot-released', { slot, timestamp: new Date().toISOString() });
            break;
          case 'availability-updated':
            io.to(roomId).emit('availability-updated', { slots, timestamp: new Date().toISOString() });
            break;
          default:
            console.warn(`[WS] Unknown event: ${event}`);
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (error) {
        console.error('[WS] Error parsing notification:', error);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
  } else {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
  }
};

// Add internal notification endpoint on /notify path
httpServer.on('request', (req, res) => {
  if (req.url?.startsWith('/notify')) {
    notifyHandler(req, res);
  }
});

const PORT = 3003;
httpServer.listen(PORT, () => {
  console.log(`[WS] Availability WebSocket server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[WS] Received SIGTERM signal, shutting down server...');
  httpServer.close(() => {
    console.log('[WS] Availability WebSocket server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[WS] Received SIGINT signal, shutting down server...');
  httpServer.close(() => {
    console.log('[WS] Availability WebSocket server closed');
    process.exit(0);
  });
});

export { io };
