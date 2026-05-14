/**
 * ShadowForge 3D Engine
 * Uses Three.js for realistic AAA racing visuals
 */

class RacingEngine {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.car = null;
        this.clock = new THREE.Clock();
        this.isInitialized = false;
        this.opponents = [];
        
        // Game State
        this.speed = 0;
        this.nitro = 100;
        this.isNitroActive = false;
        this.cameraMode = 'TPS'; // TPS, FPS, CINEMATIC

        // Speed Boosts and Traps
        this.speedBoosts = [];
        this.traps = [];
    }

    init(containerId) {
        if (this.isInitialized) return;
        
        const container = document.getElementById(containerId);
        if (!container) return;

        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x222233); // Moody dark sky
        this.scene.fog = new THREE.FogExp2(0x222233, 0.002);

        // Camera (GTA Style)
        this.camera = new THREE.PerspectiveCamera(85, window.innerWidth / window.innerHeight, 0.1, 20000);
        this.camera.position.set(0, 3, -8);

        // Initialize Renderer
        try {
            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            this.renderer.setPixelRatio(window.devicePixelRatio);
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.toneMapping = THREE.ReinhardToneMapping;
            this.renderer.toneMappingExposure = 2.3;
            this.renderer.shadowMap.enabled = true;
        } catch (e) {
            console.error("WebGL Initialization Failed:", e);
            return;
        }
        this.renderer.toneMapping = THREE.ReinhardToneMapping;
        this.renderer.toneMappingExposure = 2.3;
        
        // Clear container and append
        container.innerHTML = ''; 
        container.appendChild(this.renderer.domElement);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);

        const sunLight = new THREE.DirectionalLight(0xffffff, 2.0); // Boosted sun
        sunLight.position.set(100, 100, 50);
        sunLight.castShadow = true;
        this.scene.add(sunLight);

        // Add a ground glow/hemisphere light for better visibility
        const hemiLight = new THREE.HemisphereLight(0xbc13fe, 0x00f3ff, 0.8);
        this.scene.add(hemiLight);

        // Starfield background
        this.createStarfield();

        // Create Environment
        this.createEnvironment();

        // Create Rain System
        this.createRain();

        // Create Car
        this.createCar();

        // Create AI Opponents
        this.createOpponents();

        // Handle Resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        this.isInitialized = true;
        this.setupHUDListeners();
        this.setupKeyboardListeners();
        this.animate();
    }

    setupKeyboardListeners() {
        window.addEventListener('keydown', (e) => {
            switch(e.key.toLowerCase()) {
                case 'arrowup': case 'w': this.isAccelerating = true; break;
                case 'arrowdown': case 's': this.isBraking = true; break;
                case 'arrowleft': case 'a': this.steer = -1; break;
                case 'arrowright': case 'd': this.steer = 1; break;
                case ' ': this.triggerNitro(); break;
            }
        });

        window.addEventListener('keyup', (e) => {
            switch(e.key.toLowerCase()) {
                case 'arrowup': case 'w': this.isAccelerating = false; break;
                case 'arrowdown': case 's': this.isBraking = false; break;
                case 'arrowleft': case 'a': if (this.steer === -1) this.steer = 0; break;
                case 'arrowright': case 'd': if (this.steer === 1) this.steer = 0; break;
            }
        });
    }

    setupHUDListeners() {
        const gasBtn = document.getElementById('gasPedal');
        const brakeBtn = document.getElementById('brakePedal');
        const steerLeft = document.getElementById('steerLeftBtn');
        const steerRight = document.getElementById('steerRightBtn');
        const nitroBtn = document.getElementById('nitroActionBtn');

        if (gasBtn) gasBtn.onpointerdown = () => this.isAccelerating = true;
        if (gasBtn) gasBtn.onpointerup = () => this.isAccelerating = false;
        if (brakeBtn) brakeBtn.onpointerdown = () => this.isBraking = true;
        if (brakeBtn) brakeBtn.onpointerup = () => this.isBraking = false;
        
        if (steerLeft) steerLeft.onpointerdown = () => this.steer = -1;
        if (steerLeft) steerLeft.onpointerup = () => this.steer = 0;
        if (steerRight) steerRight.onpointerdown = () => this.steer = 1;
        if (steerRight) steerRight.onpointerup = () => this.steer = 0;

        if (nitroBtn) nitroBtn.onclick = () => this.triggerNitro();

        const camBtn = document.getElementById('cameraModeBtn');
        if (camBtn) camBtn.onclick = () => this.toggleCamera();
    }

    createStarfield() {
        const starGeo = new THREE.BufferGeometry();
        const starCoords = [];
        for (let i = 0; i < 5000; i++) {
            starCoords.push((Math.random() - 0.5) * 5000, (Math.random() - 0.5) * 5000, (Math.random() - 0.5) * 5000);
        }
        starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starCoords, 3));
        const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5 });
        const stars = new THREE.Points(starGeo, starMat);
        this.scene.add(stars);
    }

    createRain() {
        const rainGeo = new THREE.BufferGeometry();
        const rainCount = 10000;
        const positions = new Float32Array(rainCount * 3);
        for (let i = 0; i < rainCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 200;
            positions[i + 1] = Math.random() * 100;
            positions[i + 2] = (Math.random() - 0.5) * 1000;
        }
        rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const rainMat = new THREE.PointsMaterial({
            color: 0xaaaaaa,
            size: 0.1,
            transparent: true
        });
        this.rain = new THREE.Points(rainGeo, rainMat);
        this.scene.add(this.rain);
    }

    createEnvironment() {
        // Wet Road (GTA Style)
        const roadGeo = new THREE.PlaneGeometry(60, 20000);
        const roadMat = new THREE.MeshStandardMaterial({ 
            color: 0x111111,
            roughness: 0.1, // Shiny when wet
            metalness: 0.2
        });
        const road = new THREE.Mesh(roadGeo, roadMat);
        road.rotation.x = -Math.PI / 2;
        road.receiveShadow = true;
        this.scene.add(road);

        // Houses / City Buildings (Improved Detail)
        for (let i = 0; i < 200; i++) {
            const side = i % 2 === 0 ? 1 : -1;
            const w = 15 + Math.random() * 20;
            const h = 20 + Math.random() * 150;
            const boxGeo = new THREE.BoxGeometry(w, h, w);
            
            const buildingColor = Math.random() > 0.5 ? 0x333333 : 0x222222;
            const boxMat = new THREE.MeshStandardMaterial({ color: buildingColor });
            const building = new THREE.Mesh(boxGeo, boxMat);
            
            // Add "Windows" (Emissive cubes)
            const windowRows = Math.floor(h / 5);
            for (let j = 0; j < windowRows; j++) {
                const winGeo = new THREE.PlaneGeometry(w - 2, 1);
                const winMat = new THREE.MeshStandardMaterial({ 
                    color: 0x000000, 
                    emissive: 0xffffaa, 
                    emissiveIntensity: Math.random() * 5 + 1 
                });
                const win = new THREE.Mesh(winGeo, winMat);
                win.position.set(0, (j * 5) - h/2 + 2, w/2 + 0.1);
                building.add(win);
            }

            building.position.set(side * (50 + Math.random() * 50), h/2, (Math.random() - 0.5) * 10000);
            this.scene.add(building);
        }

        // Speed Boosts
        for (let i = 0; i < 20; i++) {
            const boostGeo = new THREE.PlaneGeometry(4, 4);
            const boostMat = new THREE.MeshStandardMaterial({
                color: 0x00ffff,
                emissive: 0x00ffff,
                emissiveIntensity: 0.5,
                transparent: true,
                opacity: 0.7
            });
            const boost = new THREE.Mesh(boostGeo, boostMat);
            boost.rotation.x = -Math.PI / 2;
            boost.position.set((Math.random() - 0.5) * 40, 0.1, Math.random() * 1000 + 50);
            this.scene.add(boost);
            this.speedBoosts.push(boost);
        }

        // Traps
        for (let i = 0; i < 10; i++) {
            const trapGeo = new THREE.PlaneGeometry(6, 6);
            const trapMat = new THREE.MeshStandardMaterial({
                color: 0xff0000,
                emissive: 0xff0000,
                emissiveIntensity: 0.8,
                transparent: true,
                opacity: 0.6,
                wireframe: true
            });
            const trap = new THREE.Mesh(trapGeo, trapMat);
            trap.rotation.x = -Math.PI / 2;
            trap.position.set((Math.random() - 0.5) * 40, 0.2, Math.random() * 1000 + 100);
            this.scene.add(trap);
            this.traps.push(trap);
        }
    }

    createCar() {
        this.carGroup = new THREE.Group();

        // Car Body (Stylized Cyberpunk)
        const bodyGeo = new THREE.BoxGeometry(2, 0.8, 4);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8, roughness: 0.2 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.castShadow = true;
        this.carGroup.add(body);

        // Cabin
        const cabGeo = new THREE.BoxGeometry(1.6, 0.5, 2);
        const cabMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.7 });
        const cab = new THREE.Mesh(cabGeo, cabMat);
        cab.position.set(0, 0.6, -0.2);
        this.carGroup.add(cab);

        // Neon Glow Under-car
        const glowGeo = new THREE.PlaneGeometry(2.5, 4.5);
        const glowMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.5 });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        glow.rotation.x = -Math.PI / 2;
        glow.position.y = 0.05;
        this.carGroup.add(glow);

        // Headlights
        const lightGeo = new THREE.BoxGeometry(0.5, 0.2, 0.1);
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const lightL = new THREE.Mesh(lightGeo, lightMat);
        lightL.position.set(0.6, 0, 2);
        this.carGroup.add(lightL);
        const lightR = lightL.clone();
        lightR.position.set(-0.6, 0, 2);
        this.carGroup.add(lightR);

        // Brake Lights
        const brakeMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const brakeL = new THREE.Mesh(lightGeo, brakeMat);
        brakeL.position.set(0.6, 0, -2);
        this.carGroup.add(brakeL);
        const brakeR = brakeL.clone();
        brakeR.position.set(-0.6, 0, -2);
        this.carGroup.add(brakeR);

        // Nitro Glow (Rear)
        const nitroGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
        const nitroMat = new THREE.MeshBasicMaterial({ color: 0xff8a00, transparent: true, opacity: 0 });
        this.nitroGlow = new THREE.Mesh(nitroGeo, nitroMat);
        this.nitroGlow.rotation.x = Math.PI / 2;
        this.nitroGlow.position.set(0, 0, -2.5);
        this.carGroup.add(this.nitroGlow);

        this.scene.add(this.carGroup);
        this.car = this.carGroup;

        // Customize based on selection
        if (window.gameState && window.gameState.playerCar) {
            const selectedModel = window.gameState.playerCar.model;
            // Apply different colors or scales based on model
            if (selectedModel === 'ferrari') bodyMat.color.set(0xff0000);
            if (selectedModel === 'lambo') bodyMat.color.set(0xffff00);
            if (selectedModel === 'bugatti') bodyMat.color.set(0x0000ff);
        }
    }

    createOpponents() {
        for (let i = 0; i < 14; i++) {
            const oppGroup = new THREE.Group();
            const bodyGeo = new THREE.BoxGeometry(2, 0.8, 4);
            const bodyMat = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff });
            const body = new THREE.Mesh(bodyGeo, bodyMat);
            oppGroup.add(body);
            
            // Random offset
            oppGroup.position.set((Math.random() - 0.5) * 30, 0, (i + 1) * 20);
            
            this.scene.add(oppGroup);
            this.opponents.push({
                mesh: oppGroup,
                speed: 150 + Math.random() * 50
            });
        }
    }

    animate() {
        if (!this.isInitialized) return;
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();
        
        // Handle Input
        if (this.isAccelerating) {
            this.speed = Math.min(this.speed + 50 * delta, this.isNitroActive ? 350 : 250);
        } else if (this.isBraking) {
            this.speed = Math.max(this.speed - 100 * delta, 0);
        } else {
            this.speed = Math.max(this.speed - 20 * delta, 0);
        }

        if (this.steer !== 0) {
            this.car.position.x += this.steer * this.speed * 0.05 * delta;
            this.car.rotation.y = THREE.MathUtils.lerp(this.car.rotation.y, -this.steer * 0.2, 0.1);
        } else {
            this.car.rotation.y = THREE.MathUtils.lerp(this.car.rotation.y, 0, 0.1);
        }

        // Move Car
        this.car.position.z += this.speed * delta;
        document.getElementById('speedValue').textContent = Math.floor(this.speed);

        // Update Rain
        if (this.rain) {
            const positions = this.rain.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] -= 2; // Rain speed
                if (positions[i + 1] < 0) {
                    positions[i + 1] = 100;
                    positions[i + 2] = this.car.position.z + (Math.random() - 0.5) * 1000;
                }
            }
            this.rain.geometry.attributes.position.needsUpdate = true;
        }

        // Update Road/Environment (Tiling effect)
        this.scene.children.forEach(child => {
            if (child.type === 'Mesh' && child.position.z < this.car.position.z - 500) {
                child.position.z += 2000;
            }
        });

        // Update AI Opponents
        this.opponents.forEach(opp => {
            opp.mesh.position.z += opp.speed * delta;
            
            // If they get too far behind, respawn ahead to simulate a dense race
            if (opp.mesh.position.z < this.car.position.z - 100) {
                opp.mesh.position.z = this.car.position.z + 500 + Math.random() * 500;
                opp.mesh.position.x = (Math.random() - 0.5) * 40;
            }
        });

        // Nitro Visuals
        if (this.nitroGlow) {
            this.nitroGlow.visible = this.isNitroActive;
            this.nitroGlow.material.opacity = 0.5 + Math.sin(Date.now() * 0.01) * 0.5;
        }

        // Pulse Speed Boosts
        const pulse = Math.sin(Date.now() * 0.005) * 0.5 + 0.5;
        this.speedBoosts.forEach(boost => {
            boost.material.emissiveIntensity = 0.5 + pulse * 0.5;
        });

        // Pulse Traps
        this.traps.forEach(trap => {
            trap.material.emissiveIntensity = 0.8 + Math.sin(Date.now() * 0.01) * 0.2;
        });

        // Camera follow (GTA Style Low Angle)
        if (this.cameraMode === 'TPS') {
            const targetPos = new THREE.Vector3(
                this.car.position.x,
                this.car.position.y + 2.5,
                this.car.position.z - 8
            );
            this.camera.position.lerp(targetPos, 0.2);
            this.camera.lookAt(this.car.position.x, this.car.position.y + 1.2, this.car.position.z + 15);
            this.camera.fov = 85 + (this.speed / 8);
        } else if (this.cameraMode === 'FPS') {
            const targetPos = new THREE.Vector3(
                this.car.position.x,
                this.car.position.y + 1.2,
                this.car.position.z + 0.5
            );
            this.camera.position.copy(targetPos);
            this.camera.lookAt(this.car.position.x, this.car.position.y + 1, this.car.position.z + 20);
            this.camera.fov = 90 + (this.speed / 5);
        } else if (this.cameraMode === 'CINEMATIC') {
            const time = Date.now() * 0.001;
            this.camera.position.set(
                Math.sin(time) * 15 + this.car.position.x,
                5,
                this.car.position.z + 20
            );
            this.camera.lookAt(this.car.position);
            this.camera.fov = 60;
        }

        this.camera.updateProjectionMatrix();

        this.renderer.render(this.scene, this.camera);
    }

    updateSpeed(newSpeed) {
        this.speed = newSpeed;
        document.getElementById('speedValue').textContent = Math.floor(newSpeed);
    }

    triggerNitro() {
        if (this.isNitroActive) return;
        this.isNitroActive = true;
        
        const nitroBar = document.getElementById('nitroFill');
        nitroBar.style.width = '0%';
        nitroBar.style.transition = 'width 2s linear';

        }, 2000);
    }

    toggleCamera() {
        const modes = ['TPS', 'FPS', 'CINEMATIC'];
        const nextIndex = (modes.indexOf(this.cameraMode) + 1) % modes.length;
        this.cameraMode = modes[nextIndex];
        if (typeof showNotification === 'function') {
            showNotification(`CAMERA: ${this.cameraMode}`);
        }
    }
}

const engine = new RacingEngine();
window.racingEngine = engine;
