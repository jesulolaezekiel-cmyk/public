// Car Class
class Car {
    constructor(x, y, type = 'sport', color = '#ff0000') {
        // Position and rotation
        this.x = x;
        this.y = y;
        this.angle = 0;
        this.width = CONFIG.CAR.WIDTH;
        this.height = CONFIG.CAR.HEIGHT;

        // Velocity and acceleration
        this.velocity = new Vector2(0, 0);
        this.acceleration = new Vector2(0, 0);
        this.maxSpeed = CONFIG.PHYSICS.MAX_SPEED;
        this.accelerationRate = CONFIG.PHYSICS.ACCELERATION;

        // Car properties
        this.type = type;
        this.color = color;
        this.carStats = this.getCarStats(type);

        // Control
        this.input = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            drift: false,
            nitro: false
        };

        // Nitro system
        this.nitroFuel = 100;
        this.maxNitroFuel = 100;
        this.nitroActive = false;
        this.nitroRechargeRate = 5;

        // Drift system
        this.isDrifting = false;
        this.driftTime = 0;
        this.driftDirection = 0; // -1, 0, 1

        // Health and damage
        this.health = new HealthSystem(100);
        this.currentSurface = SurfaceTypes.ASPHALT;

        // Wheels
        this.wheelRotation = 0;
        this.wheelSteer = 0;

        // Performance
        this.speed = 0;
    }

    getCarStats(type) {
        const stats = {
            sport: { topSpeed: 18, acceleration: 0.6, handling: 0.18, weight: 1.0, nitroMultiplier: 1.5 },
            truck: { topSpeed: 12, acceleration: 0.4, handling: 0.1, weight: 1.5, nitroMultiplier: 1.2 },
            suv: { topSpeed: 15, acceleration: 0.5, handling: 0.12, weight: 1.2, nitroMultiplier: 1.3 },
            formula: { topSpeed: 20, acceleration: 0.7, handling: 0.22, weight: 0.8, nitroMultiplier: 1.8 }
        };
        return stats[type] || stats.sport;
    }

    update(dt) {
        dt = Math.min(dt, 16) / 1000; // Cap dt to 16ms

        // Handle input
        this.handleInput();

        // Apply acceleration
        this.updateAcceleration();

        // Apply physics
        this.updatePhysics(dt);

        // Update nitro
        this.updateNitro(dt);

        // Update drift
        this.updateDrift(dt);

        // Wheel rotation
        this.wheelRotation += this.speed * 0.1;
    }

    handleInput() {
        // This will be called by input system
    }

    updateAcceleration() {
        const moveForward = this.input.forward ? 1 : 0;
        const moveBackward = this.input.backward ? -0.5 : 0; // Reverse is slower
        const moveVertical = moveForward + moveBackward;

        if (moveVertical !== 0) {
            const targetSpeed = this.carStats.topSpeed * moveVertical;
            const currentSpeed = this.velocity.magnitude();
            
            if (Math.abs(currentSpeed) < Math.abs(targetSpeed)) {
                this.acceleration.x += Math.cos(this.angle) * this.accelerationRate * this.carStats.acceleration;
                this.acceleration.y += Math.sin(this.angle) * this.accelerationRate * this.carStats.acceleration;
            }
        }

        // Handle steering
        if (this.input.left) {
            this.angle -= this.carStats.handling;
        }
        if (this.input.right) {
            this.angle += this.carStats.handling;
        }

        // Normalize angle
        this.angle = wrapAngle(this.angle);
    }

    updatePhysics(dt) {
        // Apply acceleration to velocity
        this.velocity = Physics.applyForce(
            this.velocity,
            this.acceleration,
            this.currentSurface.friction
        );

        // Limit speed
        const maxSpeed = this.nitroActive ? this.carStats.topSpeed * this.carStats.nitroMultiplier : this.carStats.topSpeed;
        this.velocity = Physics.limitSpeed(this.velocity, maxSpeed);

        // Update position
        this.x += this.velocity.x;
        this.y += this.velocity.y;

        // Update speed (magnitude of velocity)
        this.speed = this.velocity.magnitude();

        // Reset acceleration
        this.acceleration = new Vector2(0, 0);

        // Screen wrap (simple boundary)
        this.x = (this.x + CONFIG.CANVAS_WIDTH) % CONFIG.CANVAS_WIDTH;
        this.y = (this.y + CONFIG.CANVAS_HEIGHT) % CONFIG.CANVAS_HEIGHT;
    }

    updateNitro(dt) {
        if (this.input.nitro && this.nitroFuel > 0) {
            this.nitroActive = true;
            this.nitroFuel = Math.max(0, this.nitroFuel - 30 * dt);
        } else {
            this.nitroActive = false;
            if (this.nitroFuel < this.maxNitroFuel) {
                this.nitroFuel = Math.min(this.maxNitroFuel, this.nitroFuel + this.nitroRechargeRate * dt);
            }
        }
    }

    updateDrift(dt) {
        if (this.input.drift && this.speed > 3) {
            this.isDrifting = true;
            this.driftTime += dt;
            // Increase turn rate while drifting
            if (this.input.left) this.driftDirection = -1;
            if (this.input.right) this.driftDirection = 1;
        } else {
            this.isDrifting = false;
            if (this.driftTime > 0.5) {
                // Drift bonus: temporary speed boost
                const driftBonus = this.driftTime * 0.5;
                this.velocity = this.velocity.multiply(1 + driftBonus * 0.1);
            }
            this.driftTime = 0;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Car body
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // Car details
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(-this.width / 2 + 2, -this.height / 2 + 2, this.width - 4, this.height / 3);

        // Headlights
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(-this.width / 2 + 5, -this.height / 2 - 2, 4, 4);
        ctx.fillRect(this.width / 2 - 9, -this.height / 2 - 2, 4, 4);

        // Wheels
        this.drawWheels(ctx);

        // Nitro effect
        if (this.nitroActive) {
            ctx.fillStyle = 'rgba(255, 150, 0, 0.6)';
            ctx.fillRect(-this.width / 2, this.height / 2 - 2, this.width, 4);
        }

        // Drift effect
        if (this.isDrifting) {
            ctx.strokeStyle = 'rgba(255, 100, 200, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, this.width * 0.7, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();

        // Health indicator
        if (this.health.health < 100) {
            this.drawHealthBar(ctx);
        }
    }

    drawWheels(ctx) {
        ctx.fillStyle = '#333';
        // Front wheels
        ctx.save();
        ctx.translate(0, -this.height / 2 - 4);
        ctx.rotate(this.wheelSteer);
        ctx.fillRect(-3, -5, 6, 10);
        ctx.restore();

        ctx.save();
        ctx.translate(0, -this.height / 2 - 4);
        ctx.rotate(this.wheelSteer);
        ctx.fillRect(-3, -5, 6, 10);
        ctx.restore();

        // Back wheels
        ctx.fillRect(-5, this.height / 2 + 2, 4, 8);
        ctx.fillRect(1, this.height / 2 + 2, 4, 8);
    }

    drawHealthBar(ctx) {
        const barWidth = this.width + 10;
        const barHeight = 4;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.height / 2 - 10;

        // Background
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Health
        const healthPercent = this.health.getHealthPercent();
        const healthColor = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
        ctx.fillStyle = healthColor;
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

        // Border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }

    setInputState(keys) {
        this.input.forward = keys['ArrowUp'] || keys['w'] || keys['W'];
        this.input.backward = keys['ArrowDown'] || keys['s'] || keys['S'];
        this.input.left = keys['ArrowLeft'] || keys['a'] || keys['A'];
        this.input.right = keys['ArrowRight'] || keys['d'] || keys['D'];
        this.input.drift = keys[' '];
        this.input.nitro = keys['Shift'];
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.velocity = new Vector2(0, 0);
        this.acceleration = new Vector2(0, 0);
        this.angle = 0;
    }

    getPosition() {
        return new Vector2(this.x, this.y);
    }

    getVelocity() {
        return this.velocity.normalize();
    }

    takeDamage(amount) {
        return this.health.takeDamage(amount);
    }
}
