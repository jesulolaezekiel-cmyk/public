/**
 * AI Traffic System - Manages traffic cars and opponents
 */

class AITrafficManager {
    constructor(scene) {
        this.scene = scene;
        this.trafficCars = [];
        this.opponentCars = [];
        this.pathfindingUpdateTime = 0;
    }

    createTrafficCars() {
        for (let i = 0; i < GAME_CONFIG.traffic.count; i++) {
            const physics = new CarPhysics({ x: Math.random() * 200 - 100, y: 1, z: Math.random() * 200 - 100 }, {
                speed: 0.6 + Math.random() * 0.4,
                acceleration: 0.5 + Math.random() * 0.5,
                handling: 0.7 + Math.random() * 0.3
            });

            const carConfig = CAR_MODELS[Math.floor(Math.random() * CAR_MODELS.length)];
            const carModel = CarModelFactory.createCar(carConfig, this.scene);

            carModel.mesh.position.copy(physics.position);
            carModel.mesh.quaternion.copy(physics.quaternion);
            this.scene.add(carModel.mesh);

            this.trafficCars.push({
                physics,
                mesh: carModel.mesh,
                targetSpeed: GAME_CONFIG.traffic.maxSpeed * (0.5 + Math.random() * 0.5),
                avoidanceVector: new THREE.Vector3(),
                pathUpdateTimer: 0,
                waypointIndex: 0,
                carConfig
            });
        }
    }

    createOpponents(count = 3) {
        const startPositions = [
            { x: -140, z: 0 },
            { x: 0, z: -140 },
            { x: 140, z: 0 }
        ];

        for (let i = 0; i < count && i < startPositions.length; i++) {
            const difficulty = GAME_CONFIG.opponents.difficulty;
            const difficultyMultiplier = {
                easy: 0.7,
                medium: 0.85,
                hard: 1.0
            }[difficulty] || 0.85;

            const physics = new CarPhysics(startPositions[i], {
                speed: 0.9 * difficultyMultiplier,
                acceleration: 0.8 * difficultyMultiplier,
                handling: 0.8 * difficultyMultiplier,
                boost: 0.9 * difficultyMultiplier
            });

            const carConfig = CAR_MODELS[i % CAR_MODELS.length];
            const carModel = CarModelFactory.createCar(carConfig, this.scene);

            carModel.mesh.position.copy(physics.position);
            carModel.mesh.quaternion.copy(physics.quaternion);
            this.scene.add(carModel.mesh);

            this.opponentCars.push({
                physics,
                mesh: carModel.mesh,
                targetSpeed: GAME_CONFIG.opponents.maxSpeed * difficultyMultiplier,
                aiBraking: GAME_CONFIG.opponents.aiBraking,
                behavior: this.generateBehavior(),
                carConfig,
                difficultyMultiplier
            });
        }
    }

    generateBehavior() {
        return {
            aggressiveness: Math.random() * 0.7 + 0.3,
            defensiveness: Math.random() * 0.5,
            riskiness: Math.random() * 0.6 + 0.2,
            overtakeStyle: Math.random() > 0.5 ? 'inside' : 'outside'
        };
    }

    update(deltaTime, playerCar) {
        // Update traffic cars
        this.trafficCars.forEach(car => {
            this.updateTrafficCar(car, deltaTime, playerCar);
            car.physics.update(deltaTime);
            car.mesh.position.copy(car.physics.position);
            car.mesh.quaternion.copy(car.physics.quaternion);
        });

        // Update opponent cars
        this.opponentCars.forEach(car => {
            this.updateOpponentCar(car, deltaTime, playerCar);
            car.physics.update(deltaTime);
            car.mesh.position.copy(car.physics.position);
            car.mesh.quaternion.copy(car.physics.quaternion);
        });
    }

    updateTrafficCar(car, deltaTime, playerCar) {
        const trackRadius = 150;
        const carDistance = Math.sqrt(car.physics.position.x ** 2 + car.physics.position.z ** 2);

        // Simple circular path following
        const targetAngle = Math.atan2(car.physics.position.z, car.physics.position.x) + deltaTime * 0.5;
        const desiredX = Math.cos(targetAngle) * trackRadius;
        const desiredZ = Math.sin(targetAngle) * trackRadius;

        // Steering towards path
        const desired = new THREE.Vector3(desiredX, 0, desiredZ);
        const current = new THREE.Vector3(car.physics.position.x, 0, car.physics.position.z);
        const toPath = desired.sub(current).normalize();

        const forward = new THREE.Vector3(0, 0, -1).applyEuler(car.physics.rotation);
        const steering = Math.max(-1, Math.min(1, toPath.x * forward.z - toPath.z * forward.x));

        // Avoid collisions
        this.avoidCollisions(car, [playerCar, ...this.trafficCars.filter(c => c !== car)]);

        // Braking for sharp turns
        const braking = Math.abs(steering) > 0.5 ? 0.5 : 0;

        car.physics.setInput(
            0.7 + (1 - braking),
            steering,
            braking > 0 ? 1 : 0,
            0
        );
    }

    updateOpponentCar(car, deltaTime, playerCar) {
        const trackRadius = 150;
        const carDistance = Math.sqrt(car.physics.position.x ** 2 + car.physics.position.z ** 2);

        // Follow track
        const targetAngle = Math.atan2(car.physics.position.z, car.physics.position.x) + deltaTime * 0.6;
        const desiredX = Math.cos(targetAngle) * trackRadius;
        const desiredZ = Math.sin(targetAngle) * trackRadius;

        const desired = new THREE.Vector3(desiredX, 0, desiredZ);
        const current = new THREE.Vector3(car.physics.position.x, 0, car.physics.position.z);
        const toPath = desired.sub(current).normalize();

        const forward = new THREE.Vector3(0, 0, -1).applyEuler(car.physics.rotation);
        let steering = Math.max(-1, Math.min(1, toPath.x * forward.z - toPath.z * forward.x));

        // Aggressive opponent behavior
        const distToPlayer = car.physics.position.distanceTo(playerCar.position);
        if (distToPlayer < 50) {
            const behavior = car.behavior;
            const dirToPlayer = playerCar.position.clone().sub(car.physics.position).normalize();
            const playerInfluence = behavior.aggressiveness;
            steering = steering * (1 - playerInfluence) + (dirToPlayer.x * forward.z - dirToPlayer.z * forward.x) * playerInfluence;
        }

        // Use nitro strategically
        const nitro = car.physics.nitroEnergy > 50 && car.physics.speed < car.targetSpeed * 0.7 ? 1 : 0;

        const braking = Math.abs(steering) > 0.5 ? car.aiBraking : 0;

        car.physics.setInput(
            0.8 + (1 - braking),
            steering,
            braking > 0 ? 1 : 0,
            nitro
        );
    }

    avoidCollisions(car, otherCars) {
        const avoidanceRadius = GAME_CONFIG.traffic.avoidanceRadius;
        car.avoidanceVector.set(0, 0, 0);

        otherCars.forEach(other => {
            if (other === car) return;
            
            // Handle both traffic cars (with .physics) and player car (direct physics object)
            const otherPos = other.physics ? other.physics.position : other.position;
            if (!otherPos) return;

            const distance = car.physics.position.distanceTo(otherPos);
            if (distance < avoidanceRadius) {
                const direction = car.physics.position.clone().sub(otherPos).normalize();
                const strength = (1 - distance / avoidanceRadius) * 0.5;
                car.avoidanceVector.add(direction.multiplyScalar(strength));
            }
        });

        if (car.avoidanceVector.length() > 0) {
            const forward = new THREE.Vector3(0, 0, -1).applyEuler(car.physics.rotation);
            const steering = car.avoidanceVector.x * forward.z - car.avoidanceVector.z * forward.x;
            return Math.max(-1, Math.min(1, steering));
        }
        return 0;
    }
}
