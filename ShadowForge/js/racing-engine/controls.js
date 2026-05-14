/**
 * Controls System - Handles keyboard, mouse, and touch input
 */

class ControlsSystem {
    constructor() {
        this.keys = {};
        this.touches = {};
        this.setup();
    }

    setup() {
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));
        document.addEventListener('touchstart', (e) => this.onTouchStart(e));
        document.addEventListener('touchend', (e) => this.onTouchEnd(e));
        document.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });

        // Mobile button controls
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('touchstart', (e) => this.onMobileButtonStart(e));
            btn.addEventListener('touchend', (e) => this.onMobileButtonEnd(e));
            btn.addEventListener('mousedown', (e) => this.onMobileButtonStart(e));
            btn.addEventListener('mouseup', (e) => this.onMobileButtonEnd(e));
        });
    }

    onKeyDown(event) {
        this.keys[event.key.toLowerCase()] = true;
    }

    onKeyUp(event) {
        this.keys[event.key.toLowerCase()] = false;
    }

    onTouchStart(event) {
        for (let i = 0; i < event.touches.length; i++) {
            const touch = event.touches[i];
            this.touches[touch.identifier] = {
                x: touch.clientX,
                y: touch.clientY,
                startX: touch.clientX,
                startY: touch.clientY
            };
        }
    }

    onTouchMove(event) {
        event.preventDefault();
        for (let i = 0; i < event.touches.length; i++) {
            const touch = event.touches[i];
            if (this.touches[touch.identifier]) {
                this.touches[touch.identifier].x = touch.clientX;
                this.touches[touch.identifier].y = touch.clientY;
            }
        }
    }

    onTouchEnd(event) {
        for (let i = 0; i < event.changedTouches.length; i++) {
            const touch = event.changedTouches[i];
            delete this.touches[touch.identifier];
        }
    }

    onMobileButtonStart(event) {
        const btn = event.currentTarget;
        const control = btn.dataset.control;
        btn.style.opacity = '0.7';

        if (control === 'left') this.keys['a'] = true;
        if (control === 'right') this.keys['d'] = true;
        if (control === 'accelerate') this.keys['w'] = true;
        if (control === 'brake') this.keys['s'] = true;
        if (control === 'nitro') this.keys['shift'] = true;
    }

    onMobileButtonEnd(event) {
        const btn = event.currentTarget;
        const control = btn.dataset.control;
        btn.style.opacity = '1';

        if (control === 'left') this.keys['a'] = false;
        if (control === 'right') this.keys['d'] = false;
        if (control === 'accelerate') this.keys['w'] = false;
        if (control === 'brake') this.keys['s'] = false;
        if (control === 'nitro') this.keys['shift'] = false;
    }

    getInput() {
        let forward = 0;
        let right = 0;
        let handbrake = 0;
        let nitro = 0;

        // Keyboard input
        if (this.keys['w']) forward += 1;
        if (this.keys['s']) forward -= 0.5;
        if (this.keys['a']) right -= 1;
        if (this.keys['d']) right += 1;
        if (this.keys[' ']) handbrake = 1;
        if (this.keys['shift']) nitro = 1;

        // Touch steering (mobile)
        if (Object.keys(this.touches).length > 0) {
            const touch = Object.values(this.touches)[0];
            const deltaX = touch.x - touch.startX;
            const sensitivity = GAME_CONFIG.mobile.touchSensitivity;
            right += deltaX / 100 * sensitivity;
        }

        // Clamp values
        forward = Math.max(-1, Math.min(1, forward));
        right = Math.max(-1, Math.min(1, right));

        return { forward, right, handbrake, nitro };
    }
}
