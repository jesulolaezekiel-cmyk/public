// Multiplayer System
class MultiplayerManager {
    constructor() {
        this.players = [];
        this.currentRoom = null;
        this.isConnected = false;
        this.socket = null;
    }

    connect(serverUrl) {
        try {
            // WebSocket connection simulation
            console.log(`Connecting to multiplayer server: ${serverUrl}`);
            this.isConnected = true;
            return true;
        } catch (error) {
            console.error('Failed to connect to multiplayer:', error);
            return false;
        }
    }

    createRoom(roomData) {
        this.currentRoom = {
            id: Math.random().toString(36).substr(2, 9),
            name: roomData.name,
            maxPlayers: roomData.maxPlayers || 8,
            players: [roomData.host],
            track: roomData.track,
            gameMode: roomData.gameMode,
            status: 'waiting'
        };
        return this.currentRoom;
    }

    joinRoom(roomId, playerName) {
        if (this.currentRoom && this.currentRoom.id === roomId) {
            if (this.currentRoom.players.length < this.currentRoom.maxPlayers) {
                this.currentRoom.players.push({
                    name: playerName,
                    id: Math.random().toString(36).substr(2, 9),
                    ready: false
                });
                return true;
            }
        }
        return false;
    }

    leaveRoom() {
        this.currentRoom = null;
    }

    startGame() {
        if (this.currentRoom) {
            this.currentRoom.status = 'playing';
            return true;
        }
        return false;
    }

    sendPlayerUpdate(playerData) {
        // Send player position and state to server
        return {
            playerId: playerData.id,
            position: { x: playerData.x, y: playerData.y },
            rotation: playerData.angle,
            speed: playerData.speed,
            timestamp: Date.now()
        };
    }

    receivePlayerUpdates() {
        // Receive other players' data
        return [];
    }

    disconnect() {
        this.isConnected = false;
        this.currentRoom = null;
    }
}

// Create global multiplayer manager
let multiplayerManager = new MultiplayerManager();

// Multiplayer Game Engine Extension
class MultiplayerGameEngine extends GameEngine {
    constructor() {
        super();
        this.remoteePlayers = [];
        this.networkTickRate = 60; // Network updates per second
        this.lastNetworkUpdate = 0;
    }

    initialize(mode, track, roomId) {
        super.initialize(mode, track);
        
        if (multiplayerManager.isConnected && roomId) {
            // Load remote players if in multiplayer
            this.loadRemotePlayers(roomId);
        }
    }

    loadRemotePlayers(roomId) {
        // Simulate loading remote players
        if (multiplayerManager.currentRoom) {
            for (const player of multiplayerManager.currentRoom.players) {
                if (player.name !== gameState.playerName) {
                    const remoteCar = new Car(
                        this.track.startLine.x + Math.random() * 100,
                        this.track.startLine.y - 40,
                        'sport',
                        '#' + Math.floor(Math.random() * 16777215).toString(16)
                    );
                    this.remoteePlayers.push({
                        playerInfo: player,
                        car: remoteCar,
                        lastUpdate: 0
                    });
                }
            }
        }
    }

    update(dt) {
        super.update(dt);

        // Update remote players
        this.updateRemotePlayers(dt);

        // Send network updates
        this.lastNetworkUpdate += dt;
        if (this.lastNetworkUpdate >= 1000 / this.networkTickRate) {
            this.sendNetworkUpdate();
            this.lastNetworkUpdate = 0;
        }
    }

    updateRemotePlayers(dt) {
        for (const remote of this.remoteePlayers) {
            // Simulate AI movement for remote players
            remote.car.velocity = remote.car.velocity.multiply(0.98);
            remote.car.update(dt);
        }
    }

    sendNetworkUpdate() {
        if (multiplayerManager.isConnected && this.player) {
            multiplayerManager.sendPlayerUpdate({
                id: gameState.playerName,
                x: this.player.x,
                y: this.player.y,
                angle: this.player.angle,
                speed: this.player.speed
            });
        }
    }

    draw() {
        super.draw();

        // Draw remote players
        this.remoteePlayers.forEach(remote => {
            remote.car.draw(this.ctx);
        });
    }
}

// Lobby management
function setupMultiplayerLobby() {
    const rooms = [
        {
            id: 'room1',
            name: 'City Racing',
            host: 'Speed Demon',
            players: 4,
            maxPlayers: 8,
            track: 'City Streets',
            gameMode: 'race'
        },
        {
            id: 'room2',
            name: 'Mountain Challenge',
            host: 'Sky Rider',
            players: 3,
            maxPlayers: 6,
            track: 'Mountain Pass',
            gameMode: 'timeattack'
        },
        {
            id: 'room3',
            name: 'Desert Dash',
            host: 'Sand Runner',
            players: 7,
            maxPlayers: 8,
            track: 'Desert Highway',
            gameMode: 'race'
        }
    ];

    return rooms;
}

function connectToMultiplayer() {
    const playerName = document.getElementById('playerName').value;
    if (!playerName) {
        alert('Please enter your player name');
        return false;
    }

    gameState.playerName = playerName;
    const connected = multiplayerManager.connect(CONFIG.SERVER.SOCKET_URL);
    
    if (connected) {
        console.log(`Player ${playerName} connected to multiplayer`);
        return true;
    }
    return false;
}

function startMultiplayerGame(roomId) {
    if (!connectToMultiplayer()) return;

    const room = multiplayerManager.currentRoom || setupMultiplayerLobby().find(r => r.id === roomId);
    if (!room) return;

    showScreen('loadingScreen');

    setTimeout(() => {
        let track;
        switch (room.track) {
            case 'City Streets':
                track = new CityStreetsTrack();
                break;
            case 'Mountain Pass':
                track = new MountainPassTrack();
                break;
            case 'Desert Highway':
                track = new DesertHighwayTrack();
                break;
            default:
                track = new CityStreetsTrack();
        }

        gameEngine = new MultiplayerGameEngine();
        gameEngine.initialize(room.gameMode, track, roomId);

        showScreen('gameScreen');
        document.getElementById('gameScreen').classList.add('active');

        startGameLoop();
        gameState.currentScreen = CONFIG.STATE.PLAYING;
    }, 500);
}

// RaceNet protocol (simplified)
class RaceNetMessage {
    constructor(type, payload) {
        this.type = type; // 'position', 'collision', 'finish', 'chat'
        this.payload = payload;
        this.timestamp = Date.now();
        this.sender = gameState.playerName;
    }

    serialize() {
        return JSON.stringify(this);
    }

    static deserialize(json) {
        const data = JSON.parse(json);
        return new RaceNetMessage(data.type, data.payload);
    }
}

// Chat system
class ChatManager {
    constructor() {
        this.messages = [];
        this.maxMessages = 50;
    }

    addMessage(player, text) {
        this.messages.push({
            player: player,
            text: text,
            timestamp: Date.now()
        });

        if (this.messages.length > this.maxMessages) {
            this.messages.shift();
        }
    }

    getRecentMessages(count = 10) {
        return this.messages.slice(-count);
    }

    clear() {
        this.messages = [];
    }
}

let chatManager = new ChatManager();
