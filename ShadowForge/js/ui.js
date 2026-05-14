// UI Management

const CAR_DATA = [
    {
        id: 'ferrari',
        name: 'FERRARI 458',
        class: 'CLASS S',
        category: 'EXOTIC',
        price: { gold: 50000, stars: 50 },
        img: 'assets/images/ferrari_458.png',
        stats: { turbo: 60, grip: 70, brakes: 65, engine: 40 }
    },
    {
        id: 'mustang',
        name: 'MUSTANG GT',
        class: 'CLASS B',
        category: 'MUSCLE',
        price: { gold: 15000, stars: 0 },
        img: 'assets/images/car_lineup.png', 
        stats: { turbo: 45, grip: 55, brakes: 50, engine: 75 }
    },
    {
        id: 'lambo',
        name: 'LAMBO AVENTADOR',
        class: 'CLASS S',
        category: 'EXOTIC',
        price: { gold: 75000, stars: 100 },
        img: 'assets/images/car_lineup.png',
        stats: { turbo: 85, grip: 80, brakes: 75, engine: 90 }
    },
    {
        id: 'bmw',
        name: 'B.M.W M4',
        class: 'CLASS A',
        category: 'TUNER',
        price: { gold: 25000, stars: 20 },
        img: 'assets/images/car_lineup.png',
        stats: { turbo: 55, grip: 75, brakes: 70, engine: 60 }
    },
    {
        id: 'audi',
        name: 'AUDI R8',
        class: 'CLASS A',
        category: 'LUXURY',
        price: { gold: 35000, stars: 40 },
        img: 'assets/images/car_lineup.png',
        stats: { turbo: 65, grip: 85, brakes: 80, engine: 70 }
    },
    {
        id: 'bugatti',
        name: 'BUGATTI CHIRON',
        class: 'CLASS X',
        category: 'EXOTIC',
        price: { gold: 150000, stars: 250 },
        img: 'assets/images/car_lineup.png',
        stats: { turbo: 95, grip: 70, brakes: 85, engine: 100 }
    },
    {
        id: 'mclaren',
        name: 'MCLAREN 720S',
        class: 'CLASS S',
        category: 'EXOTIC',
        price: { gold: 60000, stars: 80 },
        img: 'assets/images/car_lineup.png',
        stats: { turbo: 80, grip: 90, brakes: 90, engine: 80 }
    },
    {
        id: 'skyline',
        name: 'SKYLINE GT-R',
        class: 'CLASS A',
        category: 'TUNER',
        price: { gold: 20000, stars: 10 },
        img: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800',
        stats: { turbo: 75, grip: 85, brakes: 80, engine: 85 }
    },
    {
        id: 'challenger',
        name: 'CHALLENGER SRT',
        class: 'CLASS B',
        category: 'MUSCLE',
        price: { gold: 18000, stars: 5 },
        img: 'https://images.unsplash.com/photo-1532581133568-393f048af964?auto=format&fit=crop&q=80&w=800',
        stats: { turbo: 50, grip: 45, brakes: 55, engine: 95 }
    },
    {
        id: 'porsche',
        name: 'PORSCHE 911',
        class: 'CLASS S',
        category: 'LUXURY',
        price: { gold: 45000, stars: 60 },
        img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800',
        stats: { turbo: 70, grip: 95, brakes: 95, engine: 75 }
    }
];

let currentCarIndex = 0;

function initGarage() {
    const thumbContainer = document.getElementById('carThumbnails');
    if (!thumbContainer) return;

    thumbContainer.innerHTML = '';
    CAR_DATA.forEach((car, index) => {
        const thumb = document.createElement('div');
        thumb.className = `thumb-card ${index === currentCarIndex ? 'active' : ''}`;
        thumb.onclick = () => selectCarThumb(index);
        thumb.innerHTML = `
            <img src="${car.img}" alt="${car.name}">
            <span>${car.name.split(' ')[0]}</span>
        `;
        thumbContainer.appendChild(thumb);
    });

    updateGarageDisplay();
}

function cycleCar(direction) {
    currentCarIndex = (currentCarIndex + direction + CAR_DATA.length) % CAR_DATA.length;
    updateGarageDisplay();
    updateThumbnails();
}

function selectCarThumb(index) {
    currentCarIndex = index;
    updateGarageDisplay();
    updateThumbnails();
}

function updateThumbnails() {
    const thumbs = document.querySelectorAll('.thumb-card');
    thumbs.forEach((thumb, index) => {
        thumb.classList.toggle('active', index === currentCarIndex);
    });
}

function updateGarageDisplay() {
    const car = CAR_DATA[currentCarIndex];
    
    // Update Text & Image
    document.getElementById('carName').textContent = car.name;
    document.getElementById('carClass').textContent = car.class;
    
    const mainImg = document.getElementById('mainCarImg');
    mainImg.style.opacity = 0;
    
    setTimeout(() => {
        mainImg.src = car.img;
        mainImg.style.opacity = 1;
    }, 200);

    // Update Stats
    updateStatBar('statTurbo', car.stats.turbo);
    updateStatBar('statGrip', car.stats.grip);
    updateStatBar('statBrakes', car.stats.brakes);
    updateStatBar('statEngine', car.stats.engine);

    // Update global state
    if (typeof gameState !== 'undefined') {
        gameState.playerCar.model = car.id;
    }
}

function updateStatBar(id, value) {
    const bar = document.getElementById(`${id}Bar`);
    const valText = document.getElementById(`${id}Value`);
    if (bar) bar.style.width = `${value}%`;
    if (valText) valText.textContent = `${value}%`;
}

// Global exposure
window.cycleCar = cycleCar;
window.initGarage = initGarage;
window.startSinglePlayer = startSinglePlayer;
window.goToMultiplayer = goToMultiplayer;
window.goToGarage = goToGarage;
window.goToLeaderboard = goToLeaderboard;
window.goToSettings = goToSettings;
window.backToMenu = backToMenu;

function startSinglePlayer() {
    console.log('🎮 Starting Single Player mode...');
    showScreen('modeSelection');
}

function goToMultiplayer() {
    showScreen('multiplayerLobby');
    loadMultiplayerLobby();
}

function goToGarage() {
    showScreen('garage');
    updateCarPreview();
}

function goToLeaderboard() {
    showScreen('leaderboard');
    updateLeaderboard();
}

function goToSettings() {
    showScreen('settings');
    loadSettings();
}

function backToMenu() {
    stopGameLoop();
    if (gameEngine) gameEngine.stop();
    showScreen('mainMenu');
    gameState.currentScreen = CONFIG.STATE.MENU;
}

function startCampaign() {
    showScreen('trackSelection');
    displayTracks('campaign');
}

function startTimeAttack() {
    showScreen('trackSelection');
    displayTracks('timeattack');
}

function startFreeRace() {
    showScreen('trackSelection');
    displayTracks('freerace');
}

function backToMode() {
    showScreen('modeSelection');
}

function displayTracks(mode) {
    const trackList = document.getElementById('trackList');
    if (!trackList) return;
    trackList.innerHTML = '';

    const locations = [
        { id: 'track1', name: 'NEO TOKYO', desc: 'Shatter the night in the neon-drenched streets of the cyber-capital.', img: 'assets/images/track_neo.png', length: '4.2km', difficulty: 'EASY' },
        { id: 'track2', name: 'GRAND CANYON', desc: 'A brutal high-altitude sprint along the desert ridge.', img: 'assets/images/track_canyon.png', length: '6.8km', difficulty: 'MEDIUM' },
        { id: 'track3', name: 'INDUSTRIAL DEPOT', desc: 'Technical circuits through high-risk industrial zones.', img: 'https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&q=80&w=800', length: '3.5km', difficulty: 'HARD' },
        { id: 'track4', name: 'DUBAI SANDS', desc: 'Opulent city streets meeting the shifting desert dunes.', img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800', length: '5.1km', difficulty: 'MEDIUM' },
        { id: 'track5', name: 'LONDON NIGHT', desc: 'Tight corners and rain-slicked asphalt near the Thames.', img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&q=80&w=800', length: '3.9km', difficulty: 'HARD' },
        { id: 'track6', name: 'NYC HEIGHTS', desc: 'Vertical racing through the heart of Manhattan.', img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&q=80&w=800', length: '5.5km', difficulty: 'MEDIUM' }
    ];

    locations.forEach(loc => {
        const card = document.createElement('div');
        card.className = 'location-card';
        card.innerHTML = `
            <img src="${loc.img}" class="location-img" alt="${loc.name}">
            <div class="location-content">
                <div class="location-header">
                    <h3>${loc.name}</h3>
                    <div class="location-difficulty">${loc.difficulty}</div>
                </div>
                <p class="location-desc">${loc.desc}</p>
                <div class="location-footer">
                    <span class="location-stat">LENGTH: ${loc.length}</span>
                    <button class="select-track-btn" onclick="selectTrack('${loc.id}', '${mode}')">SELECT</button>
                </div>
            </div>
        `;
        trackList.appendChild(card);
    });
}

function selectTrack(trackId, mode) {
    // Show high-fidelity loading screen
    const loadingScreen = document.getElementById('raceLoadingScreen');
    loadingScreen.style.display = 'flex';
    
    startRaceLoadingFlow(() => {
        initializeGame(trackId, mode);
    });
}

function startRaceLoadingFlow(callback) {
    const progressFill = document.getElementById('raceLoadProgress');
    const statusText = document.getElementById('raceLoadStatus');
    const titleText = document.querySelector('.loading-title');
    
    let progress = 0;
    const duration = 5000; // 5 seconds
    const interval = 100;
    const step = (interval / duration) * 100;

    const messages = [
        { threshold: 0, title: "PREPARING RACE...", status: "WARMING UP TYRES..." },
        { threshold: 30, title: "LOADING CITY...", status: "STREAMING NEON STREETS..." },
        { threshold: 60, title: "INITIALIZING CARS...", status: "SYNCING AI OPPONENTS..." },
        { threshold: 90, title: "READY TO DRIVE...", status: "ALL SYSTEMS GO!" }
    ];

    const timer = setInterval(() => {
        progress += step;
        if (progress >= 100) {
            progress = 100;
            clearInterval(timer);
            setTimeout(() => {
                document.getElementById('raceLoadingScreen').style.display = 'none';
                callback();
            }, 500);
        }

        progressFill.style.width = `${progress}%`;
        
        const msg = messages.filter(m => progress >= m.threshold).pop();
        if (msg) {
            titleText.textContent = msg.title;
            statusText.textContent = msg.status;
        }
    }, interval);
}

function initializeGame(trackId, mode) {
    // Show HUD
    document.getElementById('gameHUD').classList.add('active');
    
    // Initialize 3D Engine
    if (window.racingEngine) {
        window.racingEngine.init('threeCanvasContainer');
        window.racingEngine.updateSpeed(0);
    }

    // Show game screen
    showScreen('gameScreen');
    document.getElementById('gameScreen').classList.add('active');

    // Trigger Race Start Countdown
    triggerRaceStart();

    gameState.currentScreen = CONFIG.STATE.PLAYING;
}

function triggerRaceStart() {
    const overlay = document.getElementById('countdownOverlay');
    let count = 3;
    
    overlay.classList.add('active');
    overlay.textContent = count;

    const timer = setInterval(() => {
        count--;
        if (count === 0) {
            overlay.textContent = "GO!";
            clearInterval(timer);
            
            // Start the engine movement
            let currentSpeed = 0;
            const accel = setInterval(() => {
                currentSpeed += 5;
                if (window.racingEngine) window.racingEngine.updateSpeed(currentSpeed);
                if (currentSpeed >= 120) clearInterval(accel);
            }, 100);

            setTimeout(() => {
                overlay.classList.remove('active');
            }, 1000);
        } else {
            overlay.textContent = count;
        }
    }, 1000);
}

function togglePause() {
    if (gameState.currentScreen === CONFIG.STATE.PLAYING) {
        gameEngine.pause();
        gameState.currentScreen = CONFIG.STATE.PAUSED;
        showOverlay('pauseMenu');
    }
}

function resumeGame() {
    gameEngine.resume();
    gameState.currentScreen = CONFIG.STATE.PLAYING;
    hideOverlay('pauseMenu');
}

function returnToMenu() {
    backToMenu();
}

// Garage Functions
function updateCarPreview() {
    const canvas = document.getElementById('carPreview');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const carModel = document.getElementById('carModel')?.value || 'sport';
    const carColor = document.getElementById('carColor')?.value || '#ff0000';

    // Clear canvas
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw preview car
    const car = new Car(150, 150, carModel, carColor);
    car.draw(ctx);

    // Draw labels
    ctx.fillStyle = '#aaa';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(carModel.toUpperCase(), 150, 280);
}

function saveCarSetup() {
    const carModel = document.getElementById('carModel').value;
    const carColor = document.getElementById('carColor').value;
    const upgrades = [];

    document.querySelectorAll('.upgrade:checked').forEach(checkbox => {
        upgrades.push(checkbox.parentElement.textContent.trim());
    });

    gameState.playerCar = {
        model: carModel,
        color: carColor,
        upgrades: upgrades
    };

    saveSettings();
    showNotification('Car setup saved!');
}

// Leaderboard Functions
function updateLeaderboard() {
    const leaderboardBody = document.getElementById('leaderboardBody');
    leaderboardBody.innerHTML = '';

    // Sample leaderboard data
    const leaderboardData = [
        { rank: 1, player: 'Shadow Racer', track: 'City Streets', time: '03:45.32', date: '2024-01-15' },
        { rank: 2, player: 'Speed Demon', track: 'City Streets', time: '03:52.18', date: '2024-01-15' },
        { rank: 3, player: 'Drift King', track: 'City Streets', time: '03:58.45', date: '2024-01-14' },
        { rank: 4, player: 'Thunder', track: 'Mountain Pass', time: '05:12.67', date: '2024-01-15' },
        { rank: 5, player: 'Phoenix', track: 'Desert Highway', time: '02:34.89', date: '2024-01-15' },
    ];

    leaderboardData.forEach(entry => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><span class="rank-${entry.rank}">#${entry.rank}</span></td>
            <td>${entry.player}</td>
            <td>${entry.track}</td>
            <td>${entry.time}</td>
            <td>${entry.date}</td>
        `;
        leaderboardBody.appendChild(row);
    });
}

// Multiplayer Functions
function loadMultiplayerLobby() {
    const roomsList = document.getElementById('roomsList');
    roomsList.innerHTML = '';

    // Sample rooms
    const rooms = [
        { name: 'City Racing', players: '4/8', track: 'City Streets' },
        { name: 'Mountain Challenge', players: '3/6', track: 'Mountain Pass' },
        { name: 'Desert Dash', players: '7/8', track: 'Desert Highway' },
    ];

    rooms.forEach(room => {
        const roomCard = document.createElement('div');
        roomCard.className = 'room-card';
        roomCard.innerHTML = `
            <div class="room-name">${room.name}</div>
            <div class="room-players">👥 ${room.players}</div>
            <div class="room-track">🏁 ${room.track}</div>
        `;
        roomCard.onclick = () => joinRoom(room.name);
        roomsList.appendChild(roomCard);
    });
}

function createRoom() {
    const roomName = prompt('Enter room name:');
    if (roomName) {
        showNotification(`Room "${roomName}" created!`);
        loadMultiplayerLobby();
    }
}

function joinRoom(roomName) {
    const playerName = document.getElementById('playerName').value || 'Player';
    showNotification(`Joined room: ${roomName} as ${playerName}`);
}

// Settings Functions
function loadSettings() {
    document.getElementById('masterVolume').value = gameState.volume.master;
    document.getElementById('musicVolume').value = gameState.volume.music;
    document.getElementById('sfxVolume').value = gameState.volume.sfx;
    document.getElementById('difficulty').value = gameState.difficulty;
    document.getElementById('steeringMode').value = gameState.settings.steeringMode;
    document.getElementById('shadowsEnabled').checked = gameState.settings.shadows;
    document.getElementById('particlesEnabled').checked = gameState.settings.particles;
}

function updateSettings() {
    gameState.volume.master = parseInt(document.getElementById('masterVolume').value);
    gameState.volume.music = parseInt(document.getElementById('musicVolume').value);
    gameState.volume.sfx = parseInt(document.getElementById('sfxVolume').value);
    gameState.difficulty = document.getElementById('difficulty').value;
    gameState.settings.steeringMode = document.getElementById('steeringMode').value;
    gameState.settings.shadows = document.getElementById('shadowsEnabled').checked;
    gameState.settings.particles = document.getElementById('particlesEnabled').checked;
}

function saveSettings() {
    updateSettings();
    localStorage.setItem('ShadowForgeSettings', JSON.stringify(gameState));
    showNotification('Settings saved!');
}

// Shop Logic
function renderShop(categoryFilter = 'ALL') {
    const shopGrid = document.getElementById('shopGrid');
    if (!shopGrid) return;
    shopGrid.innerHTML = '';

    const filteredCars = categoryFilter === 'ALL' 
        ? CAR_DATA 
        : CAR_DATA.filter(car => car.category === categoryFilter);

    filteredCars.forEach(car => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-category">${car.category}</div>
            <img src="${car.img}" class="product-img" alt="${car.name}">
            <div class="product-info">
                <h3>${car.name}</h3>
                <div class="product-stats">
                    <div class="product-stat">
                        <span>TURBO</span>
                        <div class="bar"><div class="fill" style="width: ${car.stats.turbo}%"></div></div>
                    </div>
                    <div class="product-stat">
                        <span>GRIP</span>
                        <div class="bar"><div class="fill" style="width: ${car.stats.grip}%"></div></div>
                    </div>
                    <div class="product-stat">
                        <span>ENGINE</span>
                        <div class="bar"><div class="fill" style="width: ${car.stats.engine}%"></div></div>
                    </div>
                </div>
                <div class="product-footer">
                    <div class="product-price">
                        <div class="price-item gold">🪙 ${car.price.gold.toLocaleString()}</div>
                        ${car.price.stars > 0 ? `<div class="price-item stars">⭐ ${car.price.stars}</div>` : ''}
                    </div>
                    <button class="buy-btn" onclick="buyCar('${car.id}')">BUY NOW</button>
                </div>
            </div>
        `;
        shopGrid.appendChild(card);
    });
}

function filterShop(category) {
    document.querySelectorAll('.shop-tab').forEach(tab => {
        tab.classList.toggle('active', tab.textContent === category);
    });
    renderShop(category);
}

function buyCar(carId) {
    const car = CAR_DATA.find(c => c.id === carId);
    showNotification(`UNLOCKED: ${car.name}!`);
}

function goToShop() {
    showScreen('shop');
    renderShop();
}

window.filterShop = filterShop;
window.buyCar = buyCar;
window.goToShop = goToShop;
