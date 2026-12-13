import { EventEmitter } from 'events';

class RealtimeEventBus extends EventEmitter {}

const eventBus = new RealtimeEventBus();
eventBus.setMaxListeners(100);

const clients = new Set();

/**
 * Broadcast a domain event to all connected SSE clients.
 * Channels: 'appointments', 'patients', 'beds', 'consultations', 'laboratory', 'billing', 'emergency'
 */
export const emitRealtimeEvent = (channel, payload = {}) => {
  const eventPayload = {
    channel,
    timestamp: new Date().toISOString(),
    ...payload
  };

  const serialized = `event: ${channel}\ndata: ${JSON.stringify(eventPayload)}\n\n`;
  for (const res of clients) {
    try {
      res.write(serialized);
    } catch {
      clients.delete(res);
    }
  }
};

/**
 * Express SSE handler for /api/v1/events/stream
 */
export const sseStreamHandler = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  clients.add(res);

  // Send immediate connection confirmation event
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, clients: clients.size, timestamp: new Date().toISOString() })}\n\n`);

  // Keep-alive heartbeat every 25s
  const heartbeat = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(heartbeat);
      clients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
};

export const getActiveRealtimeClientsCount = () => clients.size;
