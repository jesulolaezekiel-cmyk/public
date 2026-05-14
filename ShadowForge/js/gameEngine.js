// Main Game Engine
class GameEngine {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.running = false;
        this.paused = false;
        this.lastTime = 0;

        // Game objects
        this.player = null;
        this.aiCars = [];
        this.track = null;
        this.particleSystem = new ParticleSystem();

        // Game state
        this.gameMode = CONFIG.MODES.RACE;
        this.raceTimer = new Timer();
        this.lapTimes = [];
        this.currentLap = 1;
        this.maxLaps = 3;
        this.position = 1;

        // Input
        this.keys = {};
        this.setupInputListeners();

        // Minimap
        this.minimapCanvas = document.getElementById('minimap');
        this.minimapCtx = this.minimapCanvas.getContext('2d');
    }

    setupInputListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // Device Orientation for mobile tilt steering
        this.tilt = 0;
        window.addEventListener('deviceorientation', (e) => {
            if (e.gamma !== null) {
                // Gamma is left/right tilt [-90, 90]
                // We normalize it to a steering value
                this.tilt = e.gamma / 30; 
                this.tilt = Math.max(-1, Math.min(1, this.tilt));
            }
        });
    }

    initialize(mode, track) {
        this.gameMode = mode;
        this.track = track;
        this.currentLap = 1;
        this.maxLaps = 3;
        this.lapTimes = [];

        // Create player car
        const carColor = document.getElementById('carColor')?.value || '#ff0000';
        const carModel = document.getElementById('carModel')?.value || 'sport';
        this.player = new Car(
            this.track.startLine.x + this.track.startLine.width / 2,
            this.track.startLine.y - 40,
            carModel,
            carColor
        );

        // Create AI cars
        this.createAICars();

        // Start race timer
        this.raceTimer.start();

        this.running = true;
    }

    createAICars() {
        this.aiCars = [];
        const difficulty = gameState.difficulty || 'medium';
        const aiDifficulty = CONFIG.DIFFICULTY[difficulty.toUpperCase()];
        const aiCount = 3; // Number of AI opponents

        for (let i = 0; i < aiCount; i++) {
            const car = new Car(
                this.track.startLine.x + this.track.startLine.width / 2 + (i + 1) * 50,
                this.track.startLine.y - 40,
                ['sport', 'truck', 'suv', 'formula'][i % 4],
                ['#ff0000', '#00ff00', '#0000ff', '#ffff00'][i]
            );
            car.maxSpeed *= aiDifficulty.aiSpeed;
            this.aiCars.push(car);
        }
    }

    update(dt) {
        if (!this.running || this.paused) return;

        // Update player
        this.player.setInputState(this.keys);

        // Apply tilt steering if available
        if (Math.abs(this.tilt) > 0.1) {
            if (this.tilt < 0) {
                this.player.input.left = true;
            } else {
                this.player.input.right = true;
            }
        }

        this.player.update(dt);

        // Update AI
        this.aiCars.forEach(car => {
            this.updateAI(car);
            car.update(dt);
        });

        // Check collisions with track
        this.track.checkCollisions(this.player);
        this.aiCars.forEach(car => this.track.checkCollisions(car));

        // Check checkpoints
        const checkpoints = this.track.checkCheckpoints(this.player);
        if (checkpoints.length > 0) {
            // Checkpoint hit
            this.onCheckpointHit(checkpoints[0]);
        }

        // Update particle system
        this.particleSystem.update(dt);

        // Calculate position
        this.updatePosition();

        // Update HUD
        this.updateHUD();

        // Check race end
        this.checkRaceEnd();
    }

    updateAI(car) {
        // Simple AI that follows waypoints
        if (this.track.waypoints.length === 0) return;

        const currentWaypoint = this.track.waypoints[Math.floor(Math.random() * this.track.waypoints.length)];
        const dx = currentWaypoint.x - car.x;
        const dy = currentWaypoint.y - car.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);

        // Steer towards waypoint
        const angleToTarget = angle - car.angle;
        if (Math.abs(angleToTarget) > 0.1) {
            if (angleToTarget > 0) {
                car.input.right = true;
                car.input.left = false;
            } else {
                car.input.left = true;
                car.input.right = false;
            }
        }

        // Accelerate towards waypoint
        if (distance > 50) {
            car.input.forward = true;
        } else {
            car.input.forward = false;
        }
    }

    updatePosition() {
        const allCars = [this.player, ...this.aiCars];
        allCars.sort((a, b) => {
            // Simple distance-based positioning
            const distA = Math.abs(a.x - 640) + Math.abs(a.y - 50);
            const distB = Math.abs(b.x - 640) + Math.abs(b.y - 50);
            return distA - distB;
        });

        this.position = allCars.indexOf(this.player) + 1;
    }

    updateHUD() {
        document.getElementById('speedometer').textContent = Math.floor(this.player.speed * 10);
        document.getElementById('lapCounter').textContent = this.currentLap;
        document.getElementById('positionCounter').textContent = this.position;
        document.getElementById('raceTime').textContent = this.raceTimer.toString();

        // Update nitro bar (could be visual indicator)
        const nitroPercent = (this.player.nitroFuel / this.player.maxNitroFuel) * 100;
    }

    onCheckpointHit(checkpointIndex) {
        // Lap complete
        if (checkpointIndex === 1) {
            this.lapTimes.push(this.raceTimer.getElapsed());
            this.currentLap++;
            this.track.collider.resetCheckpoints();
        }
    }

    checkRaceEnd() {
        if (this.currentLap > this.maxLaps) {
            this.endRace();
        }
    }

    endRace() {
        this.running = false;
        this.raceTimer.stop();
        this.showResults();
    }

    showResults() {
        const bestLap = this.lapTimes.length > 0 ? Math.min(...this.lapTimes) : this.raceTimer.getElapsed();
        const totalTime = this.raceTimer.getElapsed();

        const resultsHTML = `
            <div class="result-item">
                <span class="result-label">Final Position:</span>
                <span class="result-value">${this.position} / ${this.aiCars.length + 1}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Total Time:</span>
                <span class="result-value">${formatTime(totalTime)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Best Lap:</span>
                <span class="result-value">${formatTime(bestLap)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Average Lap:</span>
                <span class="result-value">${formatTime(totalTime / this.maxLaps)}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Max Speed:</span>
                <span class="result-value">${Math.floor(this.player.carStats.topSpeed * 10)} km/h</span>
            </div>
        `;

        document.getElementById('resultsContent').innerHTML = resultsHTML;
        showScreen('resultsScreen');

        // Update leaderboard
        if (this.position === 1) {
            document.getElementById('resultTitle').textContent = '🏆 Victory!';
        }
    }

    draw() {
        if (!this.canvas) return;

        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw track
        if (this.track) {
            this.track.draw(this.ctx);
        }

        // Draw particles
        this.particleSystem.draw(this.ctx);

        // Draw AI cars
        this.aiCars.forEach(car => car.draw(this.ctx));

        // Draw player car
        if (this.player) {
            this.player.draw(this.ctx);
        }

        // Draw minimap
        this.drawMinimap();
    }

    drawMinimap() {
        if (!this.minimapCanvas) return;

        const scale = 150 / CONFIG.CANVAS_WIDTH;

        // Background
        this.minimapCtx.fillStyle = '#000';
        this.minimapCtx.fillRect(0, 0, this.minimapCanvas.width, this.minimapCanvas.height);

        // Track waypoints
        this.minimapCtx.strokeStyle = '#333';
        this.minimapCtx.lineWidth = 1;
        if (this.track && this.track.waypoints.length > 0) {
            this.minimapCtx.beginPath();
            this.minimapCtx.moveTo(this.track.waypoints[0].x * scale, this.track.waypoints[0].y * scale);
            for (let i = 1; i < this.track.waypoints.length; i++) {
                this.minimapCtx.lineTo(this.track.waypoints[i].x * scale, this.track.waypoints[i].y * scale);
            }
            this.minimapCtx.stroke();
        }

        // Player car
        this.minimapCtx.fillStyle = '#ff006e';
        this.minimapCtx.fillRect(this.player.x * scale - 2, this.player.y * scale - 2, 4, 4);

        // AI cars
        this.minimapCtx.fillStyle = '#aaa';
        this.aiCars.forEach(car => {
            this.minimapCtx.fillRect(car.x * scale - 2, car.y * scale - 2, 4, 4);
        });
    }

    pause() {
        this.paused = true;
        this.raceTimer.stop();
    }

    resume() {
        this.paused = false;
        this.raceTimer.start();
    }

    stop() {
        this.running = false;
        this.paused = false;
    }
}

// Game Loop
let gameEngine = null;
let animationId = null;
let lastFrameTime = 0;

function gameLoop(currentTime) {
    if (!lastFrameTime) lastFrameTime = currentTime;
    const dt = currentTime - lastFrameTime;
    lastFrameTime = currentTime;

    if (gameEngine) {
        gameEngine.update(dt);
        gameEngine.draw();
    }

    animationId = requestAnimationFrame(gameLoop);
}

function startGameLoop() {
    if (!animationId) {
        lastFrameTime = 0;
        animationId = requestAnimationFrame(gameLoop);
    }
}

function stopGameLoop() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}
