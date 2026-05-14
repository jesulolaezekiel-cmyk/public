/**
 * SHADOWFORGE Racing Game Configuration
 * Central configuration for all game parameters
 */

const GAME_CONFIG = {
    // Camera settings
    camera: {
        distance: 25,
        height: 12,
        targetDistance: 22,
        fieldOfView: 85,
        nearPlane: 0.1,
        farPlane: 5000
    },

    // Car physics
    car: {
        mass: 1200,
        maxSpeed: 300,
        acceleration: 150,
        friction: 0.95,
        damping: 0.85,
        angularDamping: 0.8,
        turnSpeed: 4,
        handbrakeEffect: 0.6,
        nitroAcceleration: 300,
        nitroMaxDuration: 5000,
        nitroRechargeRate: 0.15
    },

    // Traffic AI
    traffic: {
        count: 12,
        maxSpeed: 80,
        acceleration: 40,
        stoppingDistance: 15,
        avoidanceRadius: 30,
        pathfindingUpdateInterval: 500
    },

    // Opponents
    opponents: {
        count: 3,
        difficulty: 'medium', // easy, medium, hard
        maxSpeed: 180,
        acceleration: 100,
        aiBraking: 0.7
    },

    // World
    world: {
        gravity: 9.81,
        width: 1000,
        height: 1000,
        roadWidth: 25
    },

    // Game mechanics
    gameplay: {
        coinValue: 10,
        maxFuel: 100,
        fuelConsumption: 0.05,
        nitroBoostPadRecharge: 0.3,
        minLaps: 3
    },

    // Graphics
    graphics: {
        shadows: true,
        reflections: true,
        ambientLightIntensity: 0.4,
        directionalLightIntensity: 1.0,
        timeOfDay: 'day', // day or night
        fogDistance: 3000
    },

    // Performance
    performance: {
        targetFPS: 60,
        enableVSync: true,
        pixelRatio: window.devicePixelRatio || 1,
        antialiasing: true,
        lodDistance: 500
    },

    // Mobile
    mobile: {
        touchSensitivity: 1.5,
        buttonSize: 70,
        controlsVisible: false
    }
};

// Car definitions with stats
const CAR_MODELS = [
    {
        id: 'sports',
        name: 'GT Sports',
        color: 0xff0000,
        stats: {
            speed: 0.85,
            acceleration: 0.75,
            handling: 0.80,
            boost: 0.65
        },
        size: { length: 4.5, width: 2.0, height: 1.3 }
    },
    {
        id: 'supercar',
        name: 'Vortex Supercar',
        color: 0xffaa00,
        stats: {
            speed: 0.95,
            acceleration: 0.70,
            handling: 0.70,
            boost: 0.90
        },
        size: { length: 4.8, width: 2.1, height: 1.2 }
    },
    {
        id: 'muscle',
        name: 'Titan Muscle',
        color: 0x00aa00,
        stats: {
            speed: 0.75,
            acceleration: 0.95,
            handling: 0.65,
            boost: 0.80
        },
        size: { length: 5.2, width: 2.3, height: 1.4 }
    },
    {
        id: 'hyper',
        name: 'Hyperdrive X',
        color: 0x00aaff,
        stats: {
            speed: 1.0,
            acceleration: 0.85,
            handling: 0.75,
            boost: 1.0
        },
        size: { length: 4.6, width: 2.0, height: 1.25 }
    }
];

// Export config
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GAME_CONFIG, CAR_MODELS };
}
