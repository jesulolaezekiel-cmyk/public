// ShadowForge Racing Backend Server
// Express.js + WebSocket server for multiplayer gaming

const express = require('express');
const WebSocket = require('ws');
const cors = require('cors');
const http = require('http');
const { v4: uuidv4 } = require('uuid');

// Configuration
const PORT = process.env.PORT || 3000;
const WS_PORT = process.env.WS_PORT || 3001;

// Express app
const app = express();
app.use(cors());
app.use(express.json());

// HTTP server for REST API
const server = http.createServer(app);

// WebSocket server
const wss = new WebSocket.Server({ port: WS_PORT });

// Game state
const rooms = new Map();
const players = new Map();
const leaderboards = new Map();

// ============== REST API ==============

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Get all rooms
app.get('/api/rooms', (req, res) => {
    const roomsList = Array.from(rooms.values()).map(room => ({
        id: room.id,
        name: room.name,
        players: room.players.length,
        maxPlayers: room.maxPlayers,
        track: room.track,
        status: room.status
    }));

    res.json(roomsList);
});

// Create room
app.post('/api/rooms', (req, res) => {
    const { name, maxPlayers, track } = req.body;

    if (!name || !maxPlayers || !track) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const roomId = uuidv4();
    const room = {
        id: roomId,
        name: name,
        maxPlayers: maxPlayers,
        track: track,
        players: [],
        status: 'waiting',
        createdAt: new Date(),
        password: null
    };

    rooms.set(roomId, room);

    res.json({
        status: 'success',
        roomId: roomId,
        message: `Room "${name}" created successfully`
    });
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
    const { track } = req.query;

    let leaderboard = Array.from(leaderboards.values());

    if (track) {
        leaderboard = leaderboard.filter(entry => entry.track === track);
    }

    // Sort by score (lower is better)
    leaderboard.sort((a, b) => a.time - b.time);

    // Top 100
    leaderboard = leaderboard.slice(0, 100);

    res.json({
        leaderboard: leaderboard.map((entry, index) => ({
            rank: index + 1,
            ...entry
        }))
    });
});

// Submit race result
app.post('/api/submit-result', (req, res) => {
    const { playerName, track, time, gameMode } = req.body;

    if (!playerName || !track || !time) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const entryId = uuidv4();
    const entry = {
        id: entryId,
        playerName: playerName,
        track: track,
        time: time,
        gameMode: gameMode || 'race',
        timestamp: new Date().toISOString()
    };

    leaderboards.set(entryId, entry);

    res.json({
        status: 'success',
        message: 'Result submitted successfully',
        entryId: entryId
    });
});

// Get player stats
app.get('/api/player/:name', (req, res) => {
    const playerName = req.params.name;
    const playerData = players.get(playerName);

    if (!playerData) {
        return res.status(404).json({ error: 'Player not found' });
    }

    res.json(playerData);
});

// ============== WebSocket Events ==============

wss.on('connection', (ws) => {
    console.log(`New WebSocket connection: ${ws.url}`);

    const clientId = uuidv4();
    let playerData = null;

    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            handleWebSocketMessage(ws, clientId, message, playerData);
        } catch (error) {
            console.error('Error parsing message:', error);
            ws.send(JSON.stringify({
                type: 'error',
                error: 'Invalid message format'
            }));
        }
    });

    ws.on('close', () => {
        console.log(`Client disconnected: ${clientId}`);
        if (playerData) {
            players.delete(playerData.name);
            broadcastPlayerLeft(playerData.name);
        }
    });

    ws.on('error', (error) => {
        console.error(`WebSocket error: ${error.message}`);
    });

    function handleWebSocketMessage(ws, clientId, message, playerInfo) {
        switch (message.type) {
            case 'connect':
                handlePlayerConnect(ws, clientId, message, playerInfo);
                break;

            case 'join-room':
                handleJoinRoom(ws, clientId, message);
                break;

            case 'leave-room':
                handleLeaveRoom(ws, clientId);
                break;

            case 'player-update':
                handlePlayerUpdate(ws, clientId, message);
                break;

            case 'chat':
                handleChatMessage(ws, clientId, message);
                break;

            case 'start-game':
                handleStartGame(ws, clientId);
                break;

            case 'race-result':
                handleRaceResult(ws, clientId, message);
                break;

            default:
                ws.send(JSON.stringify({
                    type: 'error',
                    error: `Unknown message type: ${message.type}`
                }));
        }
    }

    function handlePlayerConnect(ws, clientId, message) {
        playerData = {
            id: clientId,
            name: message.playerName,
            connectedAt: new Date()
        };

        players.set(playerData.name, playerData);

        ws.send(JSON.stringify({
            type: 'connected',
            clientId: clientId,
            message: `Welcome, ${playerData.name}!`
        }));

        broadcastPlayerJoined(playerData.name);
    }

    function handleJoinRoom(ws, clientId, message) {
        const roomId = message.roomId;
        const room = rooms.get(roomId);

        if (!room) {
            ws.send(JSON.stringify({
                type: 'error',
                error: 'Room not found'
            }));
            return;
        }

        if (room.players.length >= room.maxPlayers) {
            ws.send(JSON.stringify({
                type: 'error',
                error: 'Room is full'
            }));
            return;
        }

        room.players.push({
            id: clientId,
            name: playerData.name,
            joinedAt: new Date()
        });

        ws.send(JSON.stringify({
            type: 'room-joined',
            roomId: roomId,
            room: room
        }));

        broadcastRoomUpdate(roomId, room);
    }

    function handleLeaveRoom(ws, clientId) {
        // Remove player from room
        for (const room of rooms.values()) {
            room.players = room.players.filter(p => p.id !== clientId);
        }
    }

    function handlePlayerUpdate(ws, clientId, message) {
        // Relay player position/state to other players
        const update = {
            type: 'player-position',
            clientId: clientId,
            playerName: playerData.name,
            position: message.position,
            rotation: message.rotation,
            speed: message.speed,
            timestamp: Date.now()
        };

        broadcastExcept(ws, JSON.stringify(update));
    }

    function handleChatMessage(ws, clientId, message) {
        const chatMessage = {
            type: 'chat',
            sender: playerData.name,
            text: message.text,
            timestamp: new Date().toISOString()
        };

        broadcast(JSON.stringify(chatMessage));
    }

    function handleStartGame(ws, clientId) {
        ws.send(JSON.stringify({
            type: 'game-start',
            message: 'Race started!'
        }));

        broadcastExcept(ws, JSON.stringify({
            type: 'player-started-game',
            playerName: playerData.name
        }));
    }

    function handleRaceResult(ws, clientId, message) {
        const result = {
            type: 'race-result',
            playerName: playerData.name,
            position: message.position,
            time: message.time,
            track: message.track,
            timestamp: new Date().toISOString()
        };

        // Store in leaderboard
        const entryId = uuidv4();
        leaderboards.set(entryId, {
            id: entryId,
            ...result
        });

        broadcast(JSON.stringify(result));
    }

    // Utility broadcast functions
    function broadcast(message) {
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }

    function broadcastExcept(sender, message) {
        wss.clients.forEach(client => {
            if (client !== sender && client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }

    function broadcastPlayerJoined(playerName) {
        broadcast(JSON.stringify({
            type: 'player-joined',
            playerName: playerName
        }));
    }

    function broadcastPlayerLeft(playerName) {
        broadcast(JSON.stringify({
            type: 'player-left',
            playerName: playerName
        }));
    }

    function broadcastRoomUpdate(roomId, room) {
        broadcast(JSON.stringify({
            type: 'room-update',
            roomId: roomId,
            room: room
        }));
    }
});

// ============== Server Startup ==============

server.listen(PORT, () => {
    console.log(`🏁 ShadowForge Racing Backend Server`);
    console.log(`HTTP API running on http://localhost:${PORT}`);
});

wss.on('listening', () => {
    console.log(`WebSocket server running on ws://localhost:${WS_PORT}`);
    console.log(`\n✅ Server ready for connections!\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
    wss.close(() => {
        console.log('WebSocket server closed');
        process.exit(0);
    });
});

module.exports = app;
