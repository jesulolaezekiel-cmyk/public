/**
 * Car Physics Engine
 * Handles realistic car movement, acceleration, steering, and physics
 */

class CarPhysics {
    constructor(initialPosition = { x: 0, y: 1, z: 0 }, carStats = {}) {
        // Position and rotation
        this.position = new THREE.Vector3(initialPosition.x, initialPosition.y, initialPosition.z);
        this.rotation = new THREE.Euler(0, 0, 0);
        this.quaternion = new THREE.Quaternion();

        // Velocity and acceleration
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.acceleration = new THREE.Vector3(0, 0, 0);
        this.angularVelocity = 0;

        // Car configuration
        this.mass = GAME_CONFIG.car.mass;
        this.maxSpeed = GAME_CONFIG.car.maxSpeed * (carStats.speed || 1);
        this.acceleration_rate = GAME_CONFIG.car.acceleration * (carStats.acceleration || 1);
        this.turnSpeed = GAME_CONFIG.car.turnSpeed * (carStats.handling || 1);
        this.friction = GAME_CONFIG.car.friction;
        this.damping = GAME_CONFIG.car.damping;
        this.handbrakeEffect = GAME_CONFIG.car.handbrakeEffect;

        // Nitro system
        this.nitroEnergy = 100;
        this.maxNitroEnergy = 100;
        this.nitroActive = false;
        this.nitroDuration = 0;

        // Input state
        this.inputForward = 0;
        this.inputRight = 0;
        this.inputHandbrake = 0;
        this.inputNitro = 0;

        // State tracking
        this.isGrounded = true;
        this.speed = 0;
        this.isAccelerating = false;
        this.currentGear = 'neutral'; // neutral, forward, reverse

        // Wheel positions for physics
        this.wheelBase = 3.0;
        this.trackWidth = 1.5;
    }

    update(deltaTime) {
        if (deltaTime <= 0) return;

        // Update nitro system
        this.updateNitro(deltaTime);

        // Calculate current forward direction
        const forwardDir = new THREE.Vector3(0, 0, -1)
            .applyEuler(this.rotation)
            .normalize();
        const rightDir = new THREE.Vector3(1, 0, 0)
            .applyEuler(this.rotation)
            .normalize();

        // Handle acceleration and braking
        let targetForce = 0;
        if (this.inputForward !== 0) {
            this.currentGear = this.inputForward > 0 ? 'forward' : 'reverse';
            targetForce = this.inputForward * this.acceleration_rate;

            // Nitro boost
            if (this.inputNitro && this.nitroEnergy > 0) {
                targetForce *= 1.5;
                this.nitroActive = true;
                this.nitroDuration += deltaTime;
            }
        }

        // Apply force
        const force = forwardDir.multiplyScalar(targetForce);
        this.acceleration.copy(force.divideScalar(this.mass));

        // Apply friction based on input
        if (this.inputForward === 0) {
            this.velocity.multiplyScalar(this.friction);
        }

        // Handbrake effect
        if (this.inputHandbrake) {
            this.velocity.multiplyScalar(this.handbrakeEffect);
        }

        // Update velocity
        this.velocity.add(this.acceleration.clone().multiplyScalar(deltaTime));

        // Cap maximum speed
        const currentSpeed = this.velocity.length();
        if (currentSpeed > this.maxSpeed) {
            this.velocity.normalize().multiplyScalar(this.maxSpeed);
        }

        this.speed = currentSpeed;

        // Update position
        this.position.add(this.velocity.clone().multiplyScalar(deltaTime));

        // Apply damping
        this.velocity.multiplyScalar(this.damping);

        // Handle steering
        if (this.inputRight !== 0) {
            const steerAmount = this.inputRight * this.turnSpeed;
            const speedFactor = Math.max(0.1, 1 - (currentSpeed / this.maxSpeed) * 0.5);
            this.angularVelocity = steerAmount * speedFactor;
            this.rotation.y += this.angularVelocity * deltaTime;
        } else {
            // Return to neutral steering
            this.angularVelocity *= 0.9;
        }

        // Update quaternion
        this.quaternion.setFromEuler(this.rotation);

        // Gravity (simplified - keep on ground)
        this.position.y = 1;

        // Boundary wrapping
        this.wrapPosition();
    }

    updateNitro(deltaTime) {
        if (this.inputNitro && this.nitroEnergy > 0) {
            this.nitroEnergy -= GAME_CONFIG.car.nitroRechargeRate * 100 * deltaTime;
            this.nitroActive = true;
        } else {
            this.nitroActive = false;
            this.nitroDuration = 0;
            // Recharge nitro
            if (this.nitroEnergy < this.maxNitroEnergy) {
                this.nitroEnergy += GAME_CONFIG.car.nitroRechargeRate * deltaTime * 50;
            }
        }

        this.nitroEnergy = Math.max(0, Math.min(this.nitroEnergy, this.maxNitroEnergy));
    }

    wrapPosition() {
        const worldSize = GAME_CONFIG.world.width;
        const threshold = worldSize / 2 + 100;

        if (Math.abs(this.position.x) > threshold || Math.abs(this.position.z) > threshold) {
            // Reset to track
            if (Math.abs(this.position.x) > threshold) {
                this.position.x = this.position.x > 0 ? -threshold : threshold;
            }
            if (Math.abs(this.position.z) > threshold) {
                this.position.z = this.position.z > 0 ? -threshold : threshold;
            }
        }
    }

    setInput(forward, right, handbrake, nitro) {
        this.inputForward = forward;
        this.inputRight = right;
        this.inputHandbrake = handbrake;
        this.inputNitro = nitro;
    }

    boostNitro() {
        if (this.nitroEnergy < this.maxNitroEnergy) {
            this.nitroEnergy = Math.min(this.nitroEnergy + 25, this.maxNitroEnergy);
        }
    }

    repairCar() {
        // Could add health system
    }

    getMatrix() {
        const matrix = new THREE.Matrix4();
        matrix.compose(this.position, this.quaternion, new THREE.Vector3(1, 1, 1));
        return matrix;
    }

    clone() {
        return Object.assign(Object.create(Object.getPrototypeOf(this)), this);
    }
}
