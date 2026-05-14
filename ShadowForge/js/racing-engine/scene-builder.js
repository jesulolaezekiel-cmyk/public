/**
 * Scene Builder - Creates and manages the game world
 * Handles buildings, roads, streets, and environmental elements
 */

class SceneBuilder {
    constructor(scene) {
        this.scene = scene;
        this.roadSegments = [];
        this.buildings = [];
        this.obstacles = [];
    }

    buildScene() {
        // Sky and lighting
        this.setupSky();
        this.setupLighting();
        this.setupEnvironment();

        // City infrastructure
        this.createRoads();
        this.createBuildings();
        this.createStreetElements();
        this.createObstacles();
    }

    setupSky() {
        // Sky with gradient
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        const isNight = GAME_CONFIG.graphics.timeOfDay === 'night';

        if (isNight) {
            const gradient = ctx.createLinearGradient(0, 0, 0, 512);
            gradient.addColorStop(0, '#0a0a1a');
            gradient.addColorStop(1, '#1a1a3a');
            ctx.fillStyle = gradient;
        } else {
            const gradient = ctx.createLinearGradient(0, 0, 0, 512);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(1, '#E0F6FF');
            ctx.fillStyle = gradient;
        }
        ctx.fillRect(0, 0, 512, 512);

        const texture = new THREE.CanvasTexture(canvas);
        this.scene.background = texture;
    }

    setupLighting() {
        const isNight = GAME_CONFIG.graphics.timeOfDay === 'night';

        // Ambient light
        const ambientLight = new THREE.AmbientLight(
            isNight ? 0x1a3a5a : 0xffffff,
            GAME_CONFIG.graphics.ambientLightIntensity
        );
        this.scene.add(ambientLight);

        // Directional light (sun/moon)
        const directionalLight = new THREE.DirectionalLight(
            isNight ? 0xccccff : 0xffffff,
            GAME_CONFIG.graphics.directionalLightIntensity
        );
        directionalLight.position.set(200, 150, 100);
        directionalLight.castShadow = GAME_CONFIG.graphics.shadows;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.far = 1000;
        this.scene.add(directionalLight);

        // Fog for depth
        if (isNight) {
            this.scene.fog = new THREE.Fog(0x0a0a1a, 500, 2000);
        } else {
            this.scene.fog = new THREE.Fog(0xccddff, 800, 3000);
        }
    }

    setupEnvironment() {
        // Ground plane
        const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a2a,
            roughness: 0.8,
            metalness: 0.0
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    createRoads() {
        const roadWidth = GAME_CONFIG.world.roadWidth;
        const roadMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.6,
            metalness: 0.2
        });

        // Main circular track
        const trackRadius = 150;
        const trackSegments = 100;
        const roadPoints = [];

        for (let i = 0; i <= trackSegments; i++) {
            const angle = (i / trackSegments) * Math.PI * 2;
            const x = Math.cos(angle) * trackRadius;
            const z = Math.sin(angle) * trackRadius;
            roadPoints.push(new THREE.Vector3(x, 0.1, z));
        }

        // Create road surface with thickness
        for (let i = 0; i < roadPoints.length - 1; i++) {
            const p1 = roadPoints[i];
            const p2 = roadPoints[i + 1];
            const direction = p2.clone().sub(p1).normalize();
            const perpendicular = new THREE.Vector3(-direction.z, 0, direction.x);

            const geometry = new THREE.BufferGeometry();
            const vertices = [
                p1.clone().add(perpendicular.clone().multiplyScalar(roadWidth / 2)),
                p1.clone().sub(perpendicular.clone().multiplyScalar(roadWidth / 2)),
                p2.clone().add(perpendicular.clone().multiplyScalar(roadWidth / 2)),
                p2.clone().sub(perpendicular.clone().multiplyScalar(roadWidth / 2))
            ];

            geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(
                vertices.flatMap(v => [v.x, v.y, v.z])
            ), 3));

            geometry.setIndex([0, 1, 2, 1, 3, 2]);
            geometry.computeVertexNormals();

            const road = new THREE.Mesh(geometry, roadMaterial);
            road.castShadow = true;
            road.receiveShadow = true;
            this.scene.add(road);
            this.roadSegments.push(road);

            // Road markings (center line)
            if (i % 5 === 0) {
                const lineGeometry = new THREE.BoxGeometry(2, 0.12, p1.distanceTo(p2) || 5);
                const lineMaterial = new THREE.MeshStandardMaterial({
                    color: 0xffff00,
                    emissive: 0xffff00,
                    emissiveIntensity: 0.3
                });
                const markingPos = p1.clone().add(p2).multiplyScalar(0.5);
                const midDirection = p2.clone().sub(p1).normalize();
                const line = new THREE.Mesh(lineGeometry, lineMaterial);
                line.position.copy(markingPos);
                line.position.y = 0.11;
                line.lookAt(markingPos.clone().add(midDirection));
                this.scene.add(line);
            }
        }

        // Side roads and intersections
        this.createIntersections();
    }

    createIntersections() {
        const roadMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.6,
            metalness: 0.2
        });

        // Horizontal road
        const roadGeometry = new THREE.BoxGeometry(300, 0.1, 25);
        const road1 = new THREE.Mesh(roadGeometry, roadMaterial);
        road1.position.set(0, 0.05, 0);
        road1.receiveShadow = true;
        this.scene.add(road1);

        // Vertical road
        const road2 = new THREE.Mesh(
            new THREE.BoxGeometry(25, 0.1, 300),
            roadMaterial
        );
        road2.position.set(0, 0.05, 0);
        road2.receiveShadow = true;
        this.scene.add(road2);
    }

    createBuildings() {
        const buildingMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a7a8a,
            roughness: 0.7,
            metalness: 0.1
        });

        const positions = [
            { x: -300, z: -200, w: 80, h: 150, d: 60 },
            { x: -300, z: 200, w: 70, h: 120, d: 50 },
            { x: 300, z: -200, w: 90, h: 180, d: 70 },
            { x: 300, z: 200, w: 75, h: 140, d: 55 },
            { x: -150, z: -350, w: 60, h: 100, d: 45 },
            { x: -150, z: 350, w: 65, h: 130, d: 50 },
            { x: 150, z: -350, w: 55, h: 110, d: 40 },
            { x: 150, z: 350, w: 70, h: 145, d: 55 }
        ];

        positions.forEach(pos => {
            const geometry = new THREE.BoxGeometry(pos.w, pos.h, pos.d);
            const building = new THREE.Mesh(geometry, buildingMaterial);
            building.position.set(pos.x, pos.h / 2, pos.z);
            building.castShadow = true;
            building.receiveShadow = true;

            // Add glass windows
            this.addWindowsToBuilding(building, pos);

            this.scene.add(building);
            this.buildings.push(building);
        });
    }

    addWindowsToBuilding(building, dims) {
        const windowGeometry = new THREE.PlaneGeometry(8, 8);
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x4488ff,
            emissive: 0x2244cc,
            emissiveIntensity: 0.4,
            metalness: 0.8,
            roughness: 0.1
        });

        const windowsPerSide = 3;
        for (let i = 0; i < windowsPerSide; i++) {
            const window1 = new THREE.Mesh(windowGeometry, windowMaterial);
            window1.position.set(
                building.position.x + dims.w / 2 + 0.5,
                building.position.y - dims.h / 2 + 30 + i * 30,
                building.position.z
            );
            this.scene.add(window1);
        }
    }

    createStreetElements() {
        // Street lights
        this.createStreetLights();
        
        // Billboards
        this.createBillboards();
        
        // Trees
        this.createTrees();
        
        // Traffic signs
        this.createTrafficSigns();
    }

    createStreetLights() {
        const positions = [
            { x: -200, z: 0 }, { x: 200, z: 0 },
            { x: 0, z: -200 }, { x: 0, z: 200 },
            { x: -100, z: -100 }, { x: 100, z: 100 }
        ];

        positions.forEach(pos => {
            // Pole
            const poleGeometry = new THREE.CylinderGeometry(0.5, 0.5, 20, 8);
            const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
            const pole = new THREE.Mesh(poleGeometry, poleMaterial);
            pole.position.set(pos.x, 10, pos.z);
            pole.castShadow = true;
            this.scene.add(pole);

            // Light fixture
            const lightGeometry = new THREE.SphereGeometry(1.5, 16, 16);
            const lightMaterial = new THREE.MeshStandardMaterial({
                color: 0xffff99,
                emissive: 0xffff99,
                emissiveIntensity: 0.6
            });
            const light = new THREE.Mesh(lightGeometry, lightMaterial);
            light.position.set(pos.x, 19, pos.z);
            this.scene.add(light);

            // Point light for illumination
            const pointLight = new THREE.PointLight(0xffff99, 1.5, 150);
            pointLight.position.copy(light.position);
            pointLight.castShadow = true;
            this.scene.add(pointLight);
        });
    }

    createBillboards() {
        const billboardMaterial = new THREE.MeshStandardMaterial({
            color: 0xff6b9d,
            emissive: 0xff3366,
            emissiveIntensity: 0.3
        });

        const positions = [
            { x: -250, z: 150 },
            { x: 250, z: -150 }
        ];

        positions.forEach(pos => {
            const geometry = new THREE.BoxGeometry(40, 25, 2);
            const billboard = new THREE.Mesh(geometry, billboardMaterial);
            billboard.position.set(pos.x, 15, pos.z);
            billboard.castShadow = true;
            this.scene.add(billboard);
        });
    }

    createTrees() {
        const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
        const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x228b22 });

        const positions = [
            { x: -400, z: 0 }, { x: 400, z: 0 },
            { x: 0, z: -400 }, { x: 0, z: 400 },
            { x: -200, z: -200 }, { x: 200, z: 200 }
        ];

        positions.forEach(pos => {
            // Trunk
            const trunkGeometry = new THREE.CylinderGeometry(1, 1.5, 15, 8);
            const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
            trunk.position.set(pos.x, 7.5, pos.z);
            trunk.castShadow = true;
            this.scene.add(trunk);

            // Foliage (sphere)
            const foliageGeometry = new THREE.SphereGeometry(12, 8, 8);
            const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
            foliage.position.set(pos.x, 20, pos.z);
            foliage.castShadow = true;
            this.scene.add(foliage);
        });
    }

    createTrafficSigns() {
        const signMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });
        const positions = [
            { x: -150, z: 150 },
            { x: 150, z: -150 }
        ];

        positions.forEach(pos => {
            // Sign post
            const postGeometry = new THREE.CylinderGeometry(0.3, 0.3, 8, 6);
            const post = new THREE.Mesh(postGeometry, new THREE.MeshStandardMaterial({ color: 0x333333 }));
            post.position.set(pos.x, 4, pos.z);
            post.castShadow = true;
            this.scene.add(post);

            // Sign
            const signGeometry = new THREE.BoxGeometry(3, 3, 0.2);
            const sign = new THREE.Mesh(signGeometry, signMaterial);
            sign.position.set(pos.x, 8, pos.z);
            sign.castShadow = true;
            this.scene.add(sign);
        });
    }

    createObstacles() {
        // Oil spills
        this.createOilSpills();
        
        // Road blocks
        this.createRoadBlocks();
        
        // Construction zones
        this.createConstructionZones();
    }

    createOilSpills() {
        const oilMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            emissive: 0x0a0a0a,
            emissiveIntensity: 0.2,
            roughness: 0.3,
            metalness: 0.7
        });

        const positions = [
            { x: 50, z: 50 },
            { x: -50, z: -50 },
            { x: 100, z: -100 }
        ];

        positions.forEach(pos => {
            const geometry = new THREE.CylinderGeometry(8, 8, 0.2, 32);
            const oil = new THREE.Mesh(geometry, oilMaterial);
            oil.position.set(pos.x, 0.15, pos.z);
            this.scene.add(oil);
            this.obstacles.push({ mesh: oil, type: 'oil', position: oil.position.clone() });
        });
    }

    createRoadBlocks() {
        const blockMaterial = new THREE.MeshStandardMaterial({
            color: 0xff6b00,
            roughness: 0.7
        });

        const positions = [
            { x: 150, z: 0 },
            { x: -150, z: 0 }
        ];

        positions.forEach(pos => {
            const geometry = new THREE.BoxGeometry(8, 3, 1);
            const block = new THREE.Mesh(geometry, blockMaterial);
            block.position.set(pos.x, 1.5, pos.z);
            block.castShadow = true;
            this.scene.add(block);
            this.obstacles.push({ mesh: block, type: 'block', position: block.position.clone() });
        });
    }

    createConstructionZones() {
        const coneMaterial = new THREE.MeshStandardMaterial({
            color: 0xff6b00,
            emissive: 0xff3300,
            emissiveIntensity: 0.3
        });

        const conePositions = [
            { x: 0, z: 100 },
            { x: 10, z: 100 },
            { x: -10, z: 100 }
        ];

        conePositions.forEach(pos => {
            const geometry = new THREE.ConeGeometry(1.5, 5, 8);
            const cone = new THREE.Mesh(geometry, coneMaterial);
            cone.position.set(pos.x, 2.5, pos.z);
            cone.castShadow = true;
            this.scene.add(cone);
        });
    }

    getRandomSpawnPoint() {
        const angle = Math.random() * Math.PI * 2;
        const radius = 140;
        return {
            x: Math.cos(angle) * radius,
            y: 1,
            z: Math.sin(angle) * radius
        };
    }
}
