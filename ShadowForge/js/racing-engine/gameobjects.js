/**
 * Game Objects - Pickups, hazards, and collectibles
 */

class GameObjectsManager {
    constructor(scene) {
        this.scene = scene;
        this.boostPads = [];
        this.coins = [];
        this.fuelPickups = [];
        this.hazards = [];
    }

    createGameObjects() {
        this.createBoostPads();
        this.createCoins();
        this.createFuelPickups();
        this.createHazards();
    }

    createBoostPads() {
        const positions = [
            { x: 80, z: 0 },
            { x: -80, z: 0 },
            { x: 0, z: 80 },
            { x: 0, z: -80 }
        ];

        positions.forEach(pos => {
            const geometry = new THREE.CylinderGeometry(6, 6, 0.3, 32);
            const material = new THREE.MeshStandardMaterial({
                color: 0x00ff88,
                emissive: 0x00ff88,
                emissiveIntensity: 0.8
            });
            const pad = new THREE.Mesh(geometry, material);
            pad.position.set(pos.x, 0.2, pos.z);

            // Add glow animation
            pad.userData.time = 0;
            pad.userData.baseEmissive = 0.8;

            this.scene.add(pad);
            this.boostPads.push({
                mesh: pad,
                position: pad.position.clone(),
                active: true,
                rechargeTime: 0
            });
        });
    }

    createCoins() {
        const positions = [
            { x: 40, z: 40 }, { x: -40, z: 40 },
            { x: 40, z: -40 }, { x: -40, z: -40 },
            { x: 60, z: 0 }, { x: -60, z: 0 },
            { x: 0, z: 60 }, { x: 0, z: -60 }
        ];

        positions.forEach(pos => {
            const geometry = new THREE.CylinderGeometry(0.8, 0.8, 0.2, 16);
            const material = new THREE.MeshStandardMaterial({
                color: 0xffaa00,
                emissive: 0xffaa00,
                emissiveIntensity: 0.6,
                metalness: 0.8
            });
            const coin = new THREE.Mesh(geometry, material);
            coin.position.set(pos.x, 1.5, pos.z);
            coin.userData.time = Math.random() * Math.PI * 2;

            this.scene.add(coin);
            this.coins.push({
                mesh: coin,
                position: coin.position.clone(),
                collected: false,
                value: 10
            });
        });
    }

    createFuelPickups() {
        const positions = [
            { x: -100, z: 50 },
            { x: 100, z: -50 }
        ];

        positions.forEach(pos => {
            const geometry = new THREE.BoxGeometry(2, 1, 1);
            const material = new THREE.MeshStandardMaterial({
                color: 0xff6b00,
                emissive: 0xff6b00,
                emissiveIntensity: 0.5
            });
            const fuel = new THREE.Mesh(geometry, material);
            fuel.position.set(pos.x, 1, pos.z);

            this.scene.add(fuel);
            this.fuelPickups.push({
                mesh: fuel,
                position: fuel.position.clone(),
                collected: false,
                value: 50
            });
        });
    }

    createHazards() {
        // These are already created in the scene builder
        // This is for additional hazard management
    }

    checkCollisions(carPosition) {
        let collected = { coins: 0, boost: false, fuel: 0 };

        // Check coin collisions
        this.coins.forEach(coin => {
            if (!coin.collected && carPosition.distanceTo(coin.position) < 3) {
                coin.collected = true;
                this.scene.remove(coin.mesh);
                collected.coins += coin.value;
            }
        });

        // Check boost pad collisions
        this.boostPads.forEach(pad => {
            if (pad.active && carPosition.distanceTo(pad.position) < 8) {
                collected.boost = true;
                pad.active = false;
                pad.rechargeTime = 5; // 5 seconds to recharge
            }
        });

        // Check fuel collisions
        this.fuelPickups.forEach(fuel => {
            if (!fuel.collected && carPosition.distanceTo(fuel.position) < 2) {
                fuel.collected = true;
                this.scene.remove(fuel.mesh);
                collected.fuel += fuel.value;
            }
        });

        return collected;
    }

    update(deltaTime) {
        // Animate coins
        this.coins.forEach(coin => {
            coin.mesh.userData.time += deltaTime;
            coin.mesh.rotation.z += deltaTime * 2;
            coin.mesh.position.y = coin.position.y + Math.sin(coin.mesh.userData.time * 2) * 0.3;
        });

        // Animate boost pads
        this.boostPads.forEach(pad => {
            pad.mesh.userData.time = (pad.mesh.userData.time || 0) + deltaTime;
            if (pad.active) {
                pad.mesh.scale.y = 1 + Math.sin(pad.mesh.userData.time * 5) * 0.1;
                pad.mesh.userData.baseEmissive = 0.4 + Math.sin(pad.mesh.userData.time * 3) * 0.4;
                pad.mesh.material.emissiveIntensity = pad.mesh.userData.baseEmissive;
            } else {
                pad.rechargeTime -= deltaTime;
                if (pad.rechargeTime <= 0) {
                    pad.active = true;
                    pad.rechargeTime = 0;
                }
            }
        });

        // Animate fuel pickups
        this.fuelPickups.forEach(fuel => {
            fuel.mesh.rotation.x = (fuel.mesh.rotation.x || 0) + deltaTime;
            fuel.mesh.position.y = fuel.position.y + Math.sin(Date.now() * 0.003) * 0.2;
        });
    }
}
