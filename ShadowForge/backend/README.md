# ShadowForge Backend Setup Guide

## Prerequisites

- Node.js v14 or higher
- npm (comes with Node.js)
- Basic knowledge of terminal/command line

## Installation

### 1. Install Dependencies

```bash
cd backend
npm install
```

This will install:
- **express**: Web framework
- **ws**: WebSocket library
- **cors**: Cross-Origin Resource Sharing
- **uuid**: Unique ID generation

### 2. Environment Variables (Optional)

Create a `.env` file in the backend folder:

```env
PORT=3000
WS_PORT=3001
NODE_ENV=production
LOG_LEVEL=info
```

### 3. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Expected output:
```
🏁 ShadowForge Racing Backend Server
HTTP API running on http://localhost:3000
WebSocket server running on ws://localhost:3001

✅ Server ready for connections!
```

## API Endpoints

### Health Check
```
GET /health
```
Response: Server status and version

### Rooms Management

**Get all rooms:**
```
GET /api/rooms
```

**Create new room:**
```
POST /api/rooms
Content-Type: application/json

{
    "name": "City Racing",
    "maxPlayers": 8,
    "track": "City Streets"
}
```

### Leaderboard

**Get leaderboard:**
```
GET /api/leaderboard?track=City+Streets
```

**Submit race result:**
```
POST /api/submit-result
Content-Type: application/json

{
    "playerName": "Shadow Racer",
    "track": "City Streets",
    "time": 45000,
    "gameMode": "race"
}
```

### Player Stats

**Get player stats:**
```
GET /api/player/PlayerName
```

## WebSocket Events

### Client → Server

**Connect:**
```json
{
    "type": "connect",
    "playerName": "YourName"
}
```

**Join Room:**
```json
{
    "type": "join-room",
    "roomId": "room-uuid"
}
```

**Player Update:**
```json
{
    "type": "player-update",
    "position": { "x": 100, "y": 200 },
    "rotation": 0.5,
    "speed": 15
}
```

**Chat Message:**
```json
{
    "type": "chat",
    "text": "Let's race!"
}
```

**Race Result:**
```json
{
    "type": "race-result",
    "position": 1,
    "time": 45000,
    "track": "City Streets"
}
```

### Server → Client

**Connected:**
```json
{
    "type": "connected",
    "clientId": "client-uuid",
    "message": "Welcome, PlayerName!"
}
```

**Player Position:**
```json
{
    "type": "player-position",
    "clientId": "client-uuid",
    "playerName": "PlayerName",
    "position": { "x": 100, "y": 200 },
    "rotation": 0.5,
    "speed": 15,
    "timestamp": 1234567890
}
```

**Room Update:**
```json
{
    "type": "room-update",
    "roomId": "room-uuid",
    "room": { /* room data */ }
}
```

## Testing

### Using cURL

```bash
# Check health
curl http://localhost:3000/health

# Get rooms
curl http://localhost:3000/api/rooms

# Create room
curl -X POST http://localhost:3000/api/rooms \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Room",
    "maxPlayers": 8,
    "track": "City Streets"
  }'

# Submit result
curl -X POST http://localhost:3000/api/submit-result \
  -H "Content-Type: application/json" \
  -d '{
    "playerName": "Test Player",
    "track": "City Streets",
    "time": 50000
  }'
```

### Using WebSocket (Node.js)

```javascript
const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:3001');

ws.on('open', () => {
    ws.send(JSON.stringify({
        type: 'connect',
        playerName: 'Test Player'
    }));
});

ws.on('message', (data) => {
    console.log('Server:', JSON.parse(data));
});
```

## Deployment

### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000 3001

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t shadowforge-backend .
docker run -p 3000:3000 -p 3001:3001 shadowforge-backend
```

### Cloud Deployment

#### Heroku
```bash
heroku create shadowforge-racing
heroku config:set PORT=3000
git push heroku main
```

#### AWS (EC2)
```bash
# SSH into instance
ssh -i key.pem ubuntu@your-instance.amazonaws.com

# Clone repo and setup
git clone your-repo
cd shadowforge/backend
npm install
pm2 start server.js
```

#### Google Cloud / Azure
Refer to their Node.js deployment guides

## Monitoring & Logging

### Enable Logging

```javascript
// In server.js
const logLevel = process.env.LOG_LEVEL || 'info';

wss.on('connection', (ws) => {
    if (logLevel === 'debug') {
        console.log(`[DEBUG] New connection: ${ws.url}`);
    }
});
```

### Performance Monitoring

```javascript
// Track active connections
setInterval(() => {
    const clientCount = wss.clients.size;
    const roomCount = rooms.size;
    console.log(`Active connections: ${clientCount}, Rooms: ${roomCount}`);
}, 60000);
```

## Troubleshooting

### Port already in use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Connection refused

- Make sure server is running
- Check firewall settings
- Verify ports 3000 and 3001 are open
- Check if proxy is blocking WebSocket

### High latency

- Check network conditions
- Monitor server CPU/memory
- Consider load balancing
- Optimize message size

## Production Checklist

- [ ] Environment variables configured
- [ ] Database setup (if needed)
- [ ] HTTPS/WSS enabled
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation added
- [ ] Error handling comprehensive
- [ ] Logging configured
- [ ] Monitoring tools installed
- [ ] Backup strategy in place
- [ ] Security headers set
- [ ] SSL certificates installed

## Support

For issues or questions:
- Check the main README.md
- Review error logs
- Check Node.js/npm versions
- Contact support@shadowforge-racing.com

---

Happy deploying! 🚀
