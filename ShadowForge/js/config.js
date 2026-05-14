// Game Configuration
const CONFIG = {
    // Canvas
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,

    // Game States
    STATE: {
        MENU: 'menu',
        TRACK_SELECT: 'trackSelect',
        GARAGE: 'garage',
        LEADERBOARD: 'leaderboard',
        MULTIPLAYER: 'multiplayer',
        LOADING: 'loading',
        PLAYING: 'playing',
        PAUSED: 'paused',
        RESULTS: 'results',
        SETTINGS: 'settings'
    },

    // Physics
    PHYSICS: {
        FRICTION: 0.95,
        ACCELERATION: 0.5,
        MAX_SPEED: 15,
        TURNING_SPEED: 0.15,
        DRIFT_FRICTION: 0.92
    },

    // Car
    CAR: {
        WIDTH: 40,
        HEIGHT: 60,
        START_X: 640,
        START_Y: 600
    },

    // Tracks
    TRACKS: [
        {
            id: 'track1',
            name: 'City Streets',
            difficulty: 'Medium',
            length: '5.2 km',
            laps: 3,
            maxPlayers: 8,
            emoji: '🏙️'
        },
        {
            id: 'track2',
            name: 'Mountain Pass',
            difficulty: 'Hard',
            length: '7.8 km',
            laps: 2,
            maxPlayers: 6,
            emoji: '⛰️'
        },
        {
            id: 'track3',
            name: 'Desert Highway',
            difficulty: 'Easy',
            length: '4.5 km',
            laps: 4,
            maxPlayers: 8,
            emoji: '🏜️'
        },
        {
            id: 'track4',
            name: 'Coastal Route',
            difficulty: 'Medium',
            length: '6.1 km',
            laps: 3,
            maxPlayers: 8,
            emoji: '🌊'
        }
    ],

    // Game Modes
    MODES: {
        RACE: 'race',
        TIME_ATTACK: 'timeAttack',
        FREE_RACE: 'freeRace',
        CAMPAIGN: 'campaign'
    },

    // Server
    SERVER: {
        URL: 'http://localhost:3000',
        SOCKET_URL: 'ws://localhost:3001'
    },

    // Audio
    AUDIO: {
        MASTER_VOLUME: 0.8,
        MUSIC_VOLUME: 0.6,
        SFX_VOLUME: 0.8
    },

    // Difficulty
    DIFFICULTY: {
        EASY: { aiSpeed: 0.7, handicap: 1.2 },
        MEDIUM: { aiSpeed: 0.85, handicap: 1.0 },
        HARD: { aiSpeed: 1.0, handicap: 0.85 }
    }
};

// Game State
let gameState = {
    currentScreen: CONFIG.STATE.MENU,
    gameMode: null,
    selectedTrack: null,
    playerCar: null,
    players: [],
    playerName: 'Player',
    difficulty: 'medium',
    volume: {
        master: 80,
        music: 60,
        sfx: 80
    },
    settings: {
        shadows: true,
        particles: true,
        steeringMode: 'keyboard'
    },
    stats: {
        totalWins: 0,
        totalRaces: 0,
        bestTimes: {}
    }
};

// Load saved settings
function loadSettings() {
    const saved = localStorage.getItem('ShadowForgeSettings');
    if (saved) {
        gameState = { ...gameState, ...JSON.parse(saved) };
    }
}

function saveSettings() {
    localStorage.setItem('ShadowForgeSettings', JSON.stringify(gameState));
}

loadSettings();
