/**
 * Camera System - Handles third-person follow camera with smooth transitions
 */

class CameraSystem {
    constructor(camera, targetCar) {
        this.camera = camera;
        this.targetCar = targetCar;
        this.targetPosition = new THREE.Vector3();
        this.targetLookAt = new THREE.Vector3();
        this.currentPosition = new THREE.Vector3();
        this.currentLookAt = new THREE.Vector3();
        this.smoothing = 0.1; // Lower = smoother but more delayed
        this.cameraMode = 'behind'; // behind, elevated, orbital
    }

    update() {
        const carPos = this.targetCar.position.clone();
        const forwardDir = new THREE.Vector3(0, 0, -1)
            .applyEuler(this.targetCar.rotation)
            .normalize();
        const rightDir = new THREE.Vector3(1, 0, 0)
            .applyEuler(this.targetCar.rotation)
            .normalize();

        // Calculate target camera position
        let cameraOffset;
        switch (this.cameraMode) {
            case 'behind':
                // Behind and above the car
                cameraOffset = forwardDir.multiplyScalar(-GAME_CONFIG.camera.distance)
                    .add(rightDir.clone().multiplyScalar(0));
                cameraOffset.y += GAME_CONFIG.camera.height;
                break;
            case 'elevated':
                // More elevated view
                cameraOffset = forwardDir.clone().multiplyScalar(-40).add(new THREE.Vector3(0, 30, 0));
                break;
            case 'orbital':
                // Orbital view
                const angle = Date.now() * 0.001;
                cameraOffset = new THREE.Vector3(
                    Math.cos(angle) * 50,
                    25,
                    Math.sin(angle) * 50
                );
                break;
        }

        this.targetPosition = carPos.clone().add(cameraOffset);
        this.targetLookAt = carPos.clone().add(new THREE.Vector3(0, 2, 0));

        // Smooth camera movement
        this.currentPosition.lerp(this.targetPosition, this.smoothing);
        this.currentLookAt.lerp(this.targetLookAt, this.smoothing);

        this.camera.position.copy(this.currentPosition);
        this.camera.lookAt(this.currentLookAt);
    }

    switchCamera() {
        const modes = ['behind', 'elevated', 'orbital'];
        const current = modes.indexOf(this.cameraMode);
        this.cameraMode = modes[(current + 1) % modes.length];
    }
}
