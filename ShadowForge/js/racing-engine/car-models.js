/**
 * Car Models - Visual representation of cars
 */

class CarModelFactory {
    static createCar(carConfig, scene) {
        const group = new THREE.Group();
        const size = carConfig.size;

        // Car body
        const bodyGeometry = new THREE.BoxGeometry(size.width, size.height, size.length);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: carConfig.color,
            roughness: 0.3,
            metalness: 0.8
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        body.position.z = -0.2;
        group.add(body);

        // Windows (light blue tinted glass)
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x4488ff,
            transparent: true,
            opacity: 0.3,
            roughness: 0.1,
            metalness: 0.7
        });

        // Front window
        const frontWindowGeometry = new THREE.BoxGeometry(size.width * 0.8, size.height * 0.4, 0.1);
        const frontWindow = new THREE.Mesh(frontWindowGeometry, windowMaterial);
        frontWindow.position.set(0, 0.2, -size.length / 2 + 0.3);
        group.add(frontWindow);

        // Back window
        const backWindow = new THREE.Mesh(frontWindowGeometry, windowMaterial);
        backWindow.position.set(0, 0.2, size.length / 2 - 0.3);
        group.add(backWindow);

        // Wheels
        const wheelRadius = size.height / 2.2;
        const wheels = [];
        const wheelPositions = [
            { x: -size.width / 2.2, z: -size.length / 3 },
            { x: size.width / 2.2, z: -size.length / 3 },
            { x: -size.width / 2.2, z: size.length / 3 },
            { x: size.width / 2.2, z: size.length / 3 }
        ];

        wheelPositions.forEach(pos => {
            const wheel = CarModelFactory.createWheel(wheelRadius);
            wheel.position.set(pos.x, -size.height / 2.5, pos.z);
            group.add(wheel);
            wheels.push(wheel);
        });

        // Headlights
        const headlightGeometry = new THREE.SphereGeometry(0.4, 16, 16);
        const headlightMaterial = new THREE.MeshStandardMaterial({
            color: 0xffff99,
            emissive: 0xffff99,
            emissiveIntensity: 0.5
        });

        const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        leftHeadlight.position.set(-size.width * 0.3, 0.1, -size.length / 2 - 0.2);
        group.add(leftHeadlight);

        const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        rightHeadlight.position.set(size.width * 0.3, 0.1, -size.length / 2 - 0.2);
        group.add(rightHeadlight);

        // Spoiler (for some cars)
        const spoilerGeometry = new THREE.BoxGeometry(size.width * 0.8, 0.5, 0.3);
        const spoilerMaterial = new THREE.MeshStandardMaterial({
            color: carConfig.color,
            roughness: 0.4,
            metalness: 0.9
        });
        const spoiler = new THREE.Mesh(spoilerGeometry, spoilerMaterial);
        spoiler.position.set(0, size.height / 2, size.length / 2 + 0.3);
        group.add(spoiler);

        group.castShadow = true;
        group.receiveShadow = true;

        return { mesh: group, wheels };
    }

    static createWheel(radius) {
        const group = new THREE.Group();

        // Rim
        const rimGeometry = new THREE.CylinderGeometry(radius, radius, 0.3, 16);
        const rimMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            roughness: 0.6,
            metalness: 0.7
        });
        const rim = new THREE.Mesh(rimGeometry, rimMaterial);
        rim.rotation.z = Math.PI / 2;
        rim.castShadow = true;
        group.add(rim);

        // Tire
        const tireGeometry = new THREE.TorusGeometry(radius, 0.15, 8, 32);
        const tireMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            roughness: 0.8,
            metalness: 0.0
        });
        const tire = new THREE.Mesh(tireGeometry, tireMaterial);
        tire.rotation.y = Math.PI / 2;
        tire.castShadow = true;
        group.add(tire);

        return group;
    }

    static createPreviewCar(carConfig) {
        const group = new THREE.Group();
        const size = carConfig.size;

        // Body
        const bodyGeometry = new THREE.BoxGeometry(size.width * 1.5, size.height * 1.5, size.length * 1.5);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: carConfig.color,
            roughness: 0.2,
            metalness: 0.9
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        // Windows
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x4488ff,
            transparent: true,
            opacity: 0.4,
            roughness: 0.05,
            metalness: 0.8
        });

        const frontWindowGeometry = new THREE.BoxGeometry(
            size.width * 1.2,
            size.height * 0.6,
            0.15
        );
        const frontWindow = new THREE.Mesh(frontWindowGeometry, windowMaterial);
        frontWindow.position.z = -size.length * 0.75 + 0.5;
        group.add(frontWindow);

        // Wheels
        const wheelRadius = size.height / 2;
        const wheelPositions = [
            { x: -size.width / 2.2, z: -size.length / 3 },
            { x: size.width / 2.2, z: -size.length / 3 },
            { x: -size.width / 2.2, z: size.length / 3 },
            { x: size.width / 2.2, z: size.length / 3 }
        ];

        wheelPositions.forEach(pos => {
            const wheel = CarModelFactory.createWheel(wheelRadius);
            wheel.scale.set(1.3, 1.3, 1.3);
            wheel.position.set(pos.x * 1.5, -size.height * 0.75, pos.z * 1.5);
            group.add(wheel);
        });

        group.castShadow = true;
        group.receiveShadow = true;

        return group;
    }
}
