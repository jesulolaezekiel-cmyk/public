/**
 * Game Loop - Main update and render cycle
 */

class GameLoop {
    constructor(renderer, scene, camera) {
        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
        this.clock = new THREE.Clock();
        this.isRunning = true;
        this.isPaused = false;
        this.frameCount = 0;
        this.deltaTime = 0;
        this.lastFrameTime = Date.now();
    }

    start(updateCallback, renderCallback) {
        const loop = () => {
            requestAnimationFrame(loop);

            if (!this.isPaused) {
                this.deltaTime = Math.min(this.clock.getDelta(), 0.016); // Cap at 60 FPS

                // Call update callback
                if (updateCallback) {
                    updateCallback(this.deltaTime);
                }

                // Render
                if (renderCallback) {
                    renderCallback(this.deltaTime);
                } else {
                    this.renderer.render(this.scene, this.camera);
                }

                this.frameCount++;
            }
        };

        loop();
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
        this.clock.start();
    }

    stop() {
        this.isRunning = false;
    }

    getFrameCount() {
        return this.frameCount;
    }

    getDeltaTime() {
        return this.deltaTime;
    }
}
