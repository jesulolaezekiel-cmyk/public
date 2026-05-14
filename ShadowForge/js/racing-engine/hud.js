/**
 * HUD System - Handles all UI elements during gameplay
 */

class HUDSystem {
    constructor(playerCar) {
        this.playerCar = playerCar;
        this.coins = 0;
        this.position = 1;
        this.lapCounter = 1;
        this.minimapCanvas = document.getElementById('minimapCanvas');
        this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;
        this.sceneObjects = [];
    }

    setSceneObjects(objects) {
        this.sceneObjects = objects;
    }

    update() {
        this.updateSpeedometer();
        this.updateNitroMeter();
        this.updateCoins();
        this.updatePosition();
        this.updateMinimap();
    }

    updateSpeedometer() {
        const speed = Math.round(this.playerCar.speed * 3.6); // Convert to km/h
        document.getElementById('speedometer').textContent = speed;
    }

    updateNitroMeter() {
        const percentage = (this.playerCar.nitroEnergy / this.playerCar.maxNitroEnergy) * 100;
        document.getElementById('nitroFill').style.width = percentage + '%';
    }

    updateCoins() {
        document.getElementById('coinsCount').textContent = this.coins;
    }

    addCoins(amount) {
        this.coins += amount;
        this.coins = Math.min(this.coins, 99999);
    }

    updatePosition() {
        document.getElementById('position').textContent = this.position;
    }

    setPosition(pos) {
        this.position = Math.max(1, Math.min(4, pos));
    }

    updateMinimap() {
        if (!this.minimapCtx) return;

        const size = 200;
        const scale = size / 500; // World units to canvas units
        const centerX = size / 2;
        const centerY = size / 2;

        // Clear canvas
        this.minimapCtx.fillStyle = '#0a0a1a';
        this.minimapCtx.fillRect(0, 0, size, size);

        // Draw boundary
        this.minimapCtx.strokeStyle = '#64c8ff';
        this.minimapCtx.lineWidth = 2;
        this.minimapCtx.strokeRect(0, 0, size, size);

        // Draw roads
        this.minimapCtx.strokeStyle = '#555555';
        this.minimapCtx.lineWidth = 3;
        this.minimapCtx.beginPath();
        this.minimapCtx.arc(centerX, centerY, 150 * scale, 0, Math.PI * 2);
        this.minimapCtx.stroke();

        // Draw player car
        const playerX = centerX + (this.playerCar.position.x * scale);
        const playerY = centerY + (this.playerCar.position.z * scale);

        this.minimapCtx.fillStyle = '#64c8ff';
        this.minimapCtx.beginPath();
        this.minimapCtx.arc(playerX, playerY, 4, 0, Math.PI * 2);
        this.minimapCtx.fill();

        // Draw direction indicator
        const forwardDir = new THREE.Vector3(0, 0, -1)
            .applyEuler(this.playerCar.rotation);
        this.minimapCtx.strokeStyle = '#64c8ff';
        this.minimapCtx.lineWidth = 2;
        this.minimapCtx.beginPath();
        this.minimapCtx.moveTo(playerX, playerY);
        this.minimapCtx.lineTo(
            playerX + forwardDir.x * 15,
            playerY + forwardDir.z * 15
        );
        this.minimapCtx.stroke();

        // Draw other cars if available
        if (this.sceneObjects && this.sceneObjects.traffic) {
            this.minimapCtx.fillStyle = 'rgba(255, 100, 100, 0.7)';
            this.sceneObjects.traffic.forEach(car => {
                const x = centerX + (car.position.x * scale);
                const y = centerY + (car.position.z * scale);
                this.minimapCtx.beginPath();
                this.minimapCtx.arc(x, y, 3, 0, Math.PI * 2);
                this.minimapCtx.fill();
            });
        }
    }

    displayCollectible(type, position) {
        // Visual feedback for collecting items
        console.log(`Collected ${type} at`, position);
    }

    showNotification(message, duration = 2000) {
        // Could add toast notifications
        console.log(`Notification: ${message}`);
    }
}
