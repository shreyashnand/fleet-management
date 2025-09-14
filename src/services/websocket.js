let ws;
let listeners = [];

const WS_URL = 'wss://case=study-26cf.onrender.com/ws/vehicles';

export function connectWebSocket(onMessage) {
  ws = new WebSocket(WS_URL);
  ws.onmessage = event => {
    const data = JSON.parse(event.data);
    listeners.forEach(cb => cb(data));
    if (onMessage) onMessage(data);
  };

  ws.onclose = () => {
    setTimeout(() => connectWebSocket(onMessage), 2000); // Reconnect
  };
}

export function addWebSocketListener(cb) {
  listeners.push(cb);
}

export function removeWebSocketListener(cb) {
  listeners = listeners.filter(l => l !== cb);
}
