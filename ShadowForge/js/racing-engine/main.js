/**
 * SHADOWFORGE Racing Game - Main Entry Point
 * Orchestrates all game systems
 */

// Global game state
const gameState = {
    currentScreen: 'loading', // loading, carSelection, playing
    selectedCar: null,
    playerCar: null,
    scene: null,
    camera: null,
    renderer: null,
    gameLoop: null,
    controls: null,
    cameraSystem: null,
    hudSystem: null,
    sceneBuilder: null,
    trafficManager: null,
    gameObjectsManager: null,
    previewCar: null,
    carPreviewRenderer: null,
    assets: {
        loaded: 0,
        total: 10
    }
};

// Initialize game on page load
window.addEventListener('DOMContentLoaded', initGame);

async function initGame() {
    // Show loading screen
    const loadingScreen = document.getElementById('loadingScreen');
    const loadingBar = loadingScreen.querySelector('.loading-bar');
    const loadingPercent = loadingScreen.querySelector('.loading-percent');
    const loadingText = loadingScreen.querySelector('.loading-text');

    // Simulate loading
    for (let i = 1; i <= 100; i++) {
        await new Promise(resolve => setTimeout(resolve, 300));
        loadingBar.style.width = i + '%';
        loadingPercent.textContent = i + '%';

        if (i <= 30) loadingText.textContent = 'LOADING ASSETS...';
        else if (i <= 60) loadingText.textContent = 'INITIALIZING ENGINE...';
        else if (i <= 90) loadingText.textContent = 'SETTING UP WORLD...';
        else loadingText.textContent = 'READY TO RACE!';
    }

    // Transition to car selection
    await new Promise(resolve => setTimeout(resolve, 500));
    loadingScreen.classList.add('hidden');

    // Initialize 3D scene
    initializeScene();
    createCarPreview();
    showCarSelection();
}

function initializeScene() {
    const canvas = document.getElementById('gameCanvas');

    // Three.js Setup
    gameState.scene = new THREE.Scene();
    gameState.camera = new THREE.PerspectiveCamera(
        GAME_CONFIG.camera.fieldOfView,
        window.innerWidth / window.innerHeight,
        GAME_CONFIG.camera.nearPlane,
        GAME_CONFIG.camera.farPlane
    );

    gameState.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: GAME_CONFIG.performance.antialiasing,
        powerPreference: 'high-performance'
    });

    gameState.renderer.setSize(window.innerWidth, window.innerHeight);
    gameState.renderer.setPixelRatio(GAME_CONFIG.performance.pixelRatio);
    gameState.renderer.shadowMap.enabled = GAME_CONFIG.graphics.shadows;
    gameState.renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    gameState.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Build scene
    gameState.sceneBuilder = new SceneBuilder(gameState.scene);
    gameState.sceneBuilder.buildScene();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);
}

function createCarPreview() {
    const canvas = document.getElementById('carPreviewCanvas');
    if (!canvas) return;

    // Create separate scene for car preview
    const previewScene = new THREE.Scene();
    previewScene.background = new THREE.Color(0x1a2a3a);

    const previewCamera = new THREE.PerspectiveCamera(
        75,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        1000
    );
    previewCamera.position.set(0, 2, 8);

    const previewRenderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true
    });
    previewRenderer.setSize(canvas.clientWidth, canvas.clientHeight);
    previewRenderer.shadowMap.enabled = true;

    // Lighting for preview
    const light1 = new THREE.DirectionalLight(0xffffff, 1);
    light1.position.set(5, 5, 5);
    light1.castShadow = true;
    previewScene.add(light1);

    const light2 = new THREE.AmbientLight(0xffffff, 0.5);
    previewScene.add(light2);

    gameState.carPreviewRenderer = previewRenderer;
    gameState.previewScene = previewScene;
    gameState.previewCamera = previewCamera;

    // Start preview animation loop
    animateCarPreview();
}

function animateCarPreview() {
    requestAnimationFrame(animateCarPreview);

    if (gameState.previewCar) {
        gameState.previewCar.rotation.y += 0.005;
        gameState.previewScene.rotation.y -= 0.001;
    }

    gameState.carPreviewRenderer.render(gameState.previewScene, gameState.previewCamera);
}

function showCarSelection() {
    gameState.currentScreen = 'carSelection';
    const screen = document.getElementById('carSelectionScreen');
    screen.classList.remove('hidden');

    // Create car selector buttons
    const selectorContainer = document.getElementById('carSelector');
    selectorContainer.innerHTML = '';

    CAR_MODELS.forEach((car, index) => {
        const btn = document.createElement('button');
        btn.className = 'car-selector-btn' + (index === 0 ? ' active' : '');
        btn.textContent = index + 1;
        btn.onclick = () => selectCar(index);
        selectorContainer.appendChild(btn);
    });

    // Show first car
    selectCar(0);
}

function selectCar(index) {
    gameState.selectedCar = CAR_MODELS[index];

    // Update buttons
    document.querySelectorAll('.car-selector-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i === index);
    });

    // Update stats
    document.getElementById('carNameDisplay').textContent = gameState.selectedCar.name;
    document.getElementById('speedStat').style.width = (gameState.selectedCar.stats.speed * 100) + '%';
    document.getElementById('accelStat').style.width = (gameState.selectedCar.stats.acceleration * 100) + '%';
    document.getElementById('handlingStat').style.width = (gameState.selectedCar.stats.handling * 100) + '%';
    document.getElementById('boostStat').style.width = (gameState.selectedCar.stats.boost * 100) + '%';

    // Update preview
    if (gameState.previewScene) {
        if (gameState.previewCar) {
            gameState.previewScene.remove(gameState.previewCar);
        }
        gameState.previewCar = CarModelFactory.createPreviewCar(gameState.selectedCar);
        gameState.previewScene.add(gameState.previewCar);
    }
}

function startGame() {
    if (!gameState.selectedCar) {
        alert('Please select a car first!');
        return;
    }

    gameState.currentScreen = 'playing';
    document.getElementById('carSelectionScreen').classList.add('hidden');

    // Initialize player car
    const spawnPoint = gameState.sceneBuilder.getRandomSpawnPoint();
    gameState.playerCar = new CarPhysics(spawnPoint, gameState.selectedCar.stats);

    // Create player car mesh
    const playerCarModel = CarModelFactory.createCar(gameState.selectedCar, gameState.scene);
    gameState.playerCar.mesh = playerCarModel.mesh;
    gameState.playerCar.wheels = playerCarModel.wheels;
    gameState.scene.add(gameState.playerCar.mesh);

    // Initialize game systems
    gameState.controls = new ControlsSystem();
    gameState.cameraSystem = new CameraSystem(gameState.camera, gameState.playerCar);
    gameState.hudSystem = new HUDSystem(gameState.playerCar);
    gameState.trafficManager = new AITrafficManager(gameState.scene);
    gameState.gameObjectsManager = new GameObjectsManager(gameState.scene);

    // Create world objects
    gameState.trafficManager.createTrafficCars();
    gameState.trafficManager.createOpponents(3);
    gameState.gameObjectsManager.createGameObjects();

    // Set HUD scene objects
    gameState.hudSystem.setSceneObjects({
        traffic: gameState.trafficManager.trafficCars.map(c => c.physics)
    });

    // Show HUD
    document.querySelectorAll('.game-hud').forEach(el => el.style.display = 'block');
    document.querySelector('.pause-btn').style.display = 'block';

    // Start game loop
    gameState.gameLoop = new GameLoop(gameState.renderer, gameState.scene, gameState.camera);
    gameState.gameLoop.start(updateGame, renderGame);
}

function updateGame(deltaTime) {
    if (!gameState.playerCar) return;

    // Get player input
    const input = gameState.controls.getInput();
    gameState.playerCar.setInput(input.forward, input.right, input.handbrake, input.nitro);

    // Update player car
    gameState.playerCar.update(deltaTime);
    gameState.playerCar.mesh.position.copy(gameState.playerCar.position);
    gameState.playerCar.mesh.quaternion.copy(gameState.playerCar.quaternion);

    // Update wheel rotation
    if (gameState.playerCar.wheels) {
        gameState.playerCar.wheels.forEach(wheel => {
            wheel.rotation.z += gameState.playerCar.speed * deltaTime * 0.1;
        });
    }

    // Update AI traffic
    gameState.trafficManager.update(deltaTime, gameState.playerCar);

    // Update camera
    gameState.cameraSystem.update();

    // Update HUD
    gameState.hudSystem.update();

    // Check game object collisions
    const collected = gameState.gameObjectsManager.checkCollisions(gameState.playerCar.position);
    if (collected.coins > 0) {
        gameState.hudSystem.addCoins(collected.coins);
    }
    if (collected.boost) {
        gameState.playerCar.boostNitro();
    }

    // Update game objects
    gameState.gameObjectsManager.update(deltaTime);

    // Check opponent positions for leaderboard
    const allCars = [gameState.playerCar, ...gameState.trafficManager.opponentCars.map(c => c.physics)];
    const sorted = allCars.sort((a, b) => b.position.length() - a.position.length());
    const playerPosition = sorted.findIndex(car => car === gameState.playerCar) + 1;
    gameState.hudSystem.setPosition(playerPosition);
}

function renderGame(deltaTime) {
    gameState.renderer.render(gameState.scene, gameState.camera);
}

function togglePause() {
    if (gameState.currentScreen !== 'playing') return;

    const pauseMenu = document.getElementById('pauseMenu');
    if (pauseMenu.classList.contains('show')) {
        resumeGame();
    } else {
        pauseGame();
    }
}

function pauseGame() {
    gameState.gameLoop.pause();
    document.getElementById('pauseMenu').classList.add('show');
}

function resumeGame() {
    document.getElementById('pauseMenu').classList.remove('show');
    gameState.gameLoop.resume();
}

function returnToMenu() {
    location.reload();
}

function onWindowResize() {
    if (!gameState.camera || !gameState.renderer) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    gameState.camera.aspect = width / height;
    gameState.camera.updateProjectionMatrix();
    gameState.renderer.setSize(width, height);
}

// Mobile detection
window.addEventListener('load', () => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                     window.innerWidth < 768;

    if (isMobile) {
        GAME_CONFIG.mobile.controlsVisible = true;
        document.querySelector('.mobile-controls').style.display = 'flex';
    }
});
