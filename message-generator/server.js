const express = require('express');
const http = require('http');
const cors = require('cors');
const { WebSocketServer, WebSocket } = require('ws');
const messagesRouter = require('./routes/messages');

const app = express();
const PORT = process.env.PORT || 3000;
const server = http.createServer(app);
const chatWss = new WebSocketServer({ noServer: true });
const botReplies = [
  'That makes sense.',
  'Thanks for the message.',
  'I am checking that now.',
  'Could you tell me a little more?',
  'Sounds good to me.'
];

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    name: 'message-generator',
    endpoint: '/messages?before=999951&limit=50',
    totalMessages: 1000000
  });
});

app.use('/messages', messagesRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

function createBotReply() {
  const index = Math.floor(Math.random() * botReplies.length);

  return {
    sender: 'bot',
    text: botReplies[index],
    timestamp: new Date().toISOString()
  };
}

chatWss.on('connection', (socket) => {
  console.log('Client connected');

  socket.on('message', (data) => {
    let message;

    try {
      message = JSON.parse(data.toString());
    } catch (error) {
      console.warn('Invalid JSON message received');

      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ error: 'Invalid JSON message' }));
      }

      return;
    }

    console.log('Received WebSocket message:', message);

    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(createBotReply()));
    }
  });

  socket.on('close', () => {
    console.log('Client disconnected');
  });
});

server.on('upgrade', (request, socket, head) => {
  const { pathname } = new URL(request.url, `http://${request.headers.host}`);

  if (pathname !== '/chat') {
    socket.destroy();
    return;
  }

  chatWss.handleUpgrade(request, socket, head, (ws) => {
    chatWss.emit('connection', ws, request);
  });
});

server.listen(PORT, () => {
  console.log(`Message generator server running on http://localhost:${PORT}`);
});
