// Main Application Entry Point
window.onerror = function(msg, url, lineNo, columnNo, error) {
    console.error('❌ GLOBAL ERROR:', msg, 'at', url, ':', lineNo, ':', columnNo);
    return false;
};
console.log('🚗 ShadowForge Racing Game initialized');

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    console.log('Game engine starting...');
    loadSettings();
    initializeUI();
});

function initializeUI() {
    // Start splash screen sequence
    startSplashScreen();

    // Load and display player stats if available
    const stats = performanceTracker.getStats();
    if (stats.totalRaces > 0) {
        console.log(`Player Stats - Wins: ${stats.totalWins}, Total Races: ${stats.totalRaces}`);
    }
}

function startSplashScreen() {
    const splashScreen = document.getElementById('splashScreen');
    const splashProgress = document.getElementById('splashProgress');
    const splashPercent = document.getElementById('splashPercent');
    const splashText = document.getElementById('splashText');
    
    let progress = 0;
    const duration = 3000; // 3 seconds total
    const interval = 50; 
    const step = 100 / (duration / interval);

    const loadingInterval = setInterval(() => {
        progress += step;
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadingInterval);
            
            splashText.textContent = 'Ready to Race!';
            
            setTimeout(() => {
                // Fade out splash
                splashScreen.classList.add('hidden');
                
                // Show main menu
                setTimeout(() => {
                    showScreen('mainMenu');
                    gameState.currentScreen = CONFIG.STATE.MENU;
                    initGarage(); // Initialize the new Garage UI
                }, 1000);
            }, 800);
        }

        const displayPercent = Math.floor(progress);
        splashPercent.textContent = `${displayPercent}%`;
        splashProgress.style.width = `${displayPercent}%`;

        // Dynamic text based on progress
        if (displayPercent < 10) splashText.textContent = 'Initializing core engines...';
        else if (displayPercent < 30) splashText.textContent = 'Loading Garage...';
        else if (displayPercent < 50) splashText.textContent = 'Preparing Engines...';
        else if (displayPercent < 70) splashText.textContent = 'Tuning mechanics...';
        else if (displayPercent < 90) splashText.textContent = 'Polishing aerodynamics...';
        else splashText.textContent = 'Igniting the asphalt!';
    }, interval);
}

// Carousel Logic
let currentSlide = 0;
function initCarousel() {
    const slides = document.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;
    
    // Auto slide
    setInterval(() => {
        moveCarousel(1);
    }, 5000);
}

function moveCarousel(direction) {
    const slides = document.querySelectorAll('.carousel-slide');
    if (slides.length === 0) return;

    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
}

// Car Selection
function selectCar(type) {
    console.log(`Car selected: ${type}`);
    // Save to state
    gameState.playerCar.model = type;
    
    // Play sound if possible
    // playClickSound();
    
    // Provide feedback
    const cards = document.querySelectorAll('.car-card');
    cards.forEach(card => card.style.borderColor = 'rgba(255, 255, 255, 0.05)');
    
    const selectedCard = event.currentTarget;
    selectedCard.style.borderColor = '#ff0033';
    
    showNotification(`Machine Selected: ${type.toUpperCase()}`);
}

window.moveCarousel = moveCarousel;
window.selectCar = selectCar;

// Global keyboard event listeners
const keysPressed = {};

document.addEventListener('keydown', (e) => {
    keysPressed[e.key] = true;

    // Global shortcuts
    if (e.key === 'Escape') {
        if (gameState.currentScreen === CONFIG.STATE.PLAYING) {
            togglePause();
        }
    }

    // F11 for fullscreen
    if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
    }
});

document.addEventListener('keyup', (e) => {
    keysPressed[e.key] = false;
});

function toggleFullscreen() {
    const elem = document.documentElement;
    if (!document.fullscreenElement) {
        elem.requestFullscreen?.();
    } else {
        document.exitFullscreen?.();
    }
}

// Debug helpers
function getGameInfo() {
    return {
        gameState: gameState,
        gameEngine: gameEngine,
        leaderboard: leaderboardManager.entries,
        achievements: achievementManager.getUnlockedAchievements()
    };
}

function logGameInfo() {
    console.log('%cGame Info:', 'font-size: 14px; font-weight: bold; color: #ff006e;');
    console.log(getGameInfo());
}

function simulateRaceResult() {
    if (!gameEngine) {
        console.log('No active game engine');
        return;
    }

    const trackName = gameEngine.track?.name || 'Unknown Track';
    const time = 45000; // 45 seconds
    
    leaderboardManager.addEntry(gameState.playerName, trackName, time);
    performanceTracker.recordRace(gameEngine.position, time, gameEngine.player);
    
    console.log(`Race result saved: ${gameState.playerName} - ${formatTime(time)}`);
}

// Performance monitoring
class GameMetrics {
    constructor() {
        this.fps = 0;
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.avgFrameTime = 0;
    }

    update() {
        this.frameCount++;
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;

        if (deltaTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastTime = currentTime;
        }

        this.avgFrameTime = deltaTime;
    }

    getMetrics() {
        return {
            fps: this.fps,
            frameTime: this.avgFrameTime.toFixed(2),
            timestamp: new Date().toISOString()
        };
    }
}

let gameMetrics = new GameMetrics();

// Version info
const GAME_VERSION = '1.0.0';
const BUILD_DATE = new Date().toISOString();

console.log(`%c⚡ ShadowForge Racing v${GAME_VERSION}`, 'font-size: 16px; font-weight: bold; color: #ff006e;');
console.log(`%cBuild: ${BUILD_DATE}`, 'font-size: 12px; color: #8338ec;');
console.log('%cWebsite: https://shadowforge-racing.com', 'font-size: 12px; color: #aaa;');

// Export functions for console debugging
window.debug = {
    gameInfo: getGameInfo,
    logInfo: logGameInfo,
    simulateRace: simulateRaceResult,
    togglePause: () => { if (gameEngine) togglePause(); },
    showLeaderboard: () => { leaderboardManager.entries.forEach((e, i) => console.log(`${i + 1}. ${e.playerName} - ${formatTime(e.time)}`)); },
    metrics: () => gameMetrics.getMetrics()
};

console.log('%cDebug functions available: window.debug.*', 'color: #aaa; font-style: italic;');

// Save game state periodically
setInterval(() => {
    saveSettings();
}, 60000); // Every minute
