// Physics Engine
class Physics {
    static applyForce(velocity, force, friction = CONFIG.PHYSICS.FRICTION) {
        velocity.x += force.x;
        velocity.y += force.y;
        velocity.x *= friction;
        velocity.y *= friction;
        return velocity;
    }

    static limitSpeed(velocity, maxSpeed) {
        const speed = velocity.magnitude();
        if (speed > maxSpeed) {
            return velocity.normalize().multiply(maxSpeed);
        }
        return velocity;
    }

    static rotateTowards(currentAngle, targetAngle, speed) {
        let diff = getAngleDifference(currentAngle, targetAngle);
        diff = Math.max(-speed, Math.min(speed, diff));
        return currentAngle + diff;
    }

    // Simplified collision response
    static handleCollision(obj1, obj2) {
        const overlap = new Vector2(
            (obj1.width + obj2.width) / 2 - Math.abs(obj1.x - obj2.x),
            (obj1.height + obj2.height) / 2 - Math.abs(obj1.y - obj2.y)
        );

        if (overlap.x > 0 && overlap.y > 0) {
            // Push objects apart
            const pushX = overlap.x / 2;
            const pushY = overlap.y / 2;

            if (Math.abs(obj1.x - obj2.x) > Math.abs(obj1.y - obj2.y)) {
                obj1.x += obj1.x > obj2.x ? pushX : -pushX;
                obj2.x += obj2.x > obj1.x ? pushX : -pushX;
            } else {
                obj1.y += obj1.y > obj2.y ? pushY : -pushY;
                obj2.y += obj2.y > obj1.y ? pushY : -pushY;
            }

            return true;
        }
        return false;
    }

    // Friction when drifting
    static calculateDriftFriction(driftIntensity) {
        return CONFIG.PHYSICS.DRIFT_FRICTION + (driftIntensity * 0.05);
    }

    // Calculate grip based on speed and surface
    static calculateGrip(speed, surfaceGrip = 1) {
        const speedFactor = Math.max(0, 1 - speed / CONFIG.PHYSICS.MAX_SPEED * 0.3);
        return (speedFactor * 0.5 + 0.5) * surfaceGrip;
    }

    // Simple ray casting
    static raycast(origin, direction, maxDistance) {
        const end = origin.add(direction.normalize().multiply(maxDistance));
        return { origin, end, direction, maxDistance };
    }
}

// Simplified track collision system
class TrackCollider {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.walls = [];
        this.checkpoints = [];
    }

    addWall(x, y, width, height) {
        this.walls.push({ x, y, width, height });
    }

    addCheckpoint(x, y, width, height) {
        this.checkpoints.push({ x, y, width, height, hit: false });
    }

    checkWallCollision(object) {
        for (const wall of this.walls) {
            if (checkRectCollision(object, wall)) {
                return wall;
            }
        }
        return null;
    }

    checkCheckpoints(object) {
        const hitCheckpoints = [];
        for (let i = 0; i < this.checkpoints.length; i++) {
            if (checkRectCollision(object, this.checkpoints[i]) && !this.checkpoints[i].hit) {
                this.checkpoints[i].hit = true;
                hitCheckpoints.push(i);
            }
        }
        return hitCheckpoints;
    }

    resetCheckpoints() {
        this.checkpoints.forEach(cp => cp.hit = false);
    }

    resetCheckpoint(index) {
        if (this.checkpoints[index]) {
            this.checkpoints[index].hit = false;
        }
    }
}

// Air resistance and momentum
class AirResistance {
    static calculateDrag(velocity, dragCoefficient = 0.02) {
        const speed = velocity.magnitude();
        const dragForce = speed * speed * dragCoefficient;
        return velocity.normalize().multiply(-dragForce);
    }
}

// Surface effects
const SurfaceTypes = {
    ASPHALT: { friction: 0.94, grip: 1.0, damageResistance: 1.0 },
    GRAVEL: { friction: 0.88, grip: 0.7, damageResistance: 0.8 },
    GRASS: { friction: 0.80, grip: 0.5, damageResistance: 0.6 },
    ICE: { friction: 0.96, grip: 0.3, damageResistance: 0.5 },
    MUD: { friction: 0.75, grip: 0.4, damageResistance: 0.7 }
};

// Damage and health system
class HealthSystem {
    constructor(maxHealth = 100) {
        this.maxHealth = maxHealth;
        this.health = maxHealth;
        this.armor = 0;
    }

    takeDamage(amount) {
        const mitigated = Math.max(0, amount - this.armor);
        this.health -= mitigated;
        return mitigated;
    }

    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    addArmor(amount) {
        this.armor += amount;
    }

    isAlive() {
        return this.health > 0;
    }

    getHealthPercent() {
        return this.health / this.maxHealth;
    }
}
