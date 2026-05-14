// Track System
class Track {
    constructor(id, name, difficulty) {
        this.id = id;
        this.name = name;
        this.difficulty = difficulty;
        this.waypoints = [];
        this.collider = new TrackCollider(CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        this.decorations = [];
        this.startLine = null;
        this.finishLine = null;
    }

    generateTrack() {
        // This will be implemented per track
    }

    addWaypoint(x, y) {
        this.waypoints.push({ x, y, index: this.waypoints.length });
    }

    setStartLine(x, y, width, height) {
        this.startLine = { x, y, width, height };
        this.collider.addCheckpoint(x, y, width, height);
    }

    setFinishLine(x, y, width, height) {
        this.finishLine = { x, y, width, height };
        this.collider.addCheckpoint(x, y, width, height);
    }

    addWall(x, y, width, height) {
        this.collider.addWall(x, y, width, height);
    }

    addDecoration(x, y, type, rotation = 0) {
        this.decorations.push({ x, y, type, rotation });
    }

    update(dt) {
        // Track logic
    }

    draw(ctx) {
        // Draw road
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Draw track outline
        this.drawRoad(ctx);

        // Draw decorations
        this.drawDecorations(ctx);

        // Draw start/finish line
        if (this.startLine) this.drawStartLine(ctx);
        if (this.finishLine) this.drawFinishLine(ctx);

        // Draw waypoints
        this.drawWaypoints(ctx);
    }

    drawRoad(ctx) {
        if (this.waypoints.length < 2) return;

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(this.waypoints[0].x, this.waypoints[0].y);
        for (let i = 1; i < this.waypoints.length; i++) {
            ctx.lineTo(this.waypoints[i].x, this.waypoints[i].y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
    }

    drawStartLine(ctx) {
        ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
        ctx.fillRect(this.startLine.x, this.startLine.y, this.startLine.width, this.startLine.height);
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(this.startLine.x, this.startLine.y, this.startLine.width, this.startLine.height);
        ctx.setLineDash([]);
    }

    drawFinishLine(ctx) {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
        ctx.fillRect(this.finishLine.x, this.finishLine.y, this.finishLine.width, this.finishLine.height);
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(this.finishLine.x, this.finishLine.y, this.finishLine.width, this.finishLine.height);
        ctx.setLineDash([]);
    }

    drawDecorations(ctx) {
        for (const dec of this.decorations) {
            ctx.save();
            ctx.translate(dec.x, dec.y);
            ctx.rotate(dec.rotation);

            if (dec.type === 'tree') {
                ctx.fillStyle = '#228B22';
                ctx.fillRect(-10, -15, 20, 30);
            } else if (dec.type === 'cone') {
                ctx.fillStyle = '#ff6600';
                ctx.beginPath();
                ctx.moveTo(0, -15);
                ctx.lineTo(8, 5);
                ctx.lineTo(-8, 5);
                ctx.closePath();
                ctx.fill();
            } else if (dec.type === 'billboard') {
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(-20, -15, 40, 30);
                ctx.fillStyle = '#ffff00';
                ctx.fillRect(-15, -10, 30, 20);
            }

            ctx.restore();
        }
    }

    drawWaypoints(ctx) {
        ctx.fillStyle = 'rgba(255, 0, 110, 0.2)';
        for (const wp of this.waypoints) {
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ff006e';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    checkCollisions(car) {
        const collision = this.collider.checkWallCollision(car);
        if (collision) {
            car.takeDamage(5);
            // Push car out of wall
            if (car.x < collision.x) car.x = collision.x - car.width / 2;
            else car.x = collision.x + collision.width + car.width / 2;
        }
    }

    checkCheckpoints(car) {
        return this.collider.checkCheckpoints(car);
    }
}

// Track Builder
class CityStreetsTrack extends Track {
    constructor() {
        super('track1', 'City Streets', 'Medium');
        this.generateTrack();
    }

    generateTrack() {
        // Start/Finish
        this.setStartLine(640, 680, 200, 30);
        this.setFinishLine(640, 50, 200, 30);

        // Waypoints for path
        this.addWaypoint(640, 680);
        this.addWaypoint(640, 500);
        this.addWaypoint(500, 400);
        this.addWaypoint(200, 400);
        this.addWaypoint(100, 250);
        this.addWaypoint(200, 100);
        this.addWaypoint(640, 50);
        this.addWaypoint(1080, 100);
        this.addWaypoint(1180, 250);
        this.addWaypoint(1080, 400);
        this.addWaypoint(780, 400);
        this.addWaypoint(640, 500);

        // Walls/boundaries
        this.addWall(50, 0, 1180, 30); // Top
        this.addWall(50, 690, 1180, 30); // Bottom
        this.addWall(0, 30, 50, 690); // Left
        this.addWall(1230, 30, 50, 690); // Right

        // Track obstacles
        this.addWall(400, 300, 50, 150);
        this.addWall(850, 300, 50, 150);

        // Decorations
        this.addDecoration(100, 100, 'tree');
        this.addDecoration(1180, 100, 'tree');
        this.addDecoration(150, 350, 'cone');
        this.addDecoration(1130, 350, 'cone');
        this.addDecoration(640, 250, 'billboard');
    }
}

class MountainPassTrack extends Track {
    constructor() {
        super('track2', 'Mountain Pass', 'Hard');
        this.generateTrack();
    }

    generateTrack() {
        this.setStartLine(640, 680, 200, 30);
        this.setFinishLine(640, 50, 200, 30);

        // Winding mountain path
        this.addWaypoint(640, 680);
        this.addWaypoint(600, 550);
        this.addWaypoint(450, 450);
        this.addWaypoint(300, 350);
        this.addWaypoint(250, 200);
        this.addWaypoint(400, 100);
        this.addWaypoint(640, 50);
        this.addWaypoint(880, 100);
        this.addWaypoint(1030, 200);
        this.addWaypoint(980, 350);
        this.addWaypoint(830, 450);
        this.addWaypoint(680, 550);

        // Tight boundaries
        this.addWall(50, 0, 1180, 30);
        this.addWall(50, 690, 1180, 30);
        this.addWall(0, 30, 50, 690);
        this.addWall(1230, 30, 50, 690);

        // Hairpin corners
        this.addWall(200, 200, 100, 50);
        this.addWall(900, 200, 100, 50);

        // Decorations
        this.addDecoration(150, 150, 'tree');
        this.addDecoration(1130, 150, 'tree');
        this.addDecoration(640, 350, 'billboard');
    }
}

class DesertHighwayTrack extends Track {
    constructor() {
        super('track3', 'Desert Highway', 'Easy');
        this.generateTrack();
    }

    generateTrack() {
        this.setStartLine(640, 680, 200, 30);
        this.setFinishLine(640, 50, 200, 30);

        // Long straight sections
        this.addWaypoint(640, 680);
        this.addWaypoint(640, 500);
        this.addWaypoint(500, 350);
        this.addWaypoint(350, 250);
        this.addWaypoint(300, 100);
        this.addWaypoint(640, 50);
        this.addWaypoint(980, 100);
        this.addWaypoint(930, 250);
        this.addWaypoint(780, 350);
        this.addWaypoint(640, 500);

        // Boundaries
        this.addWall(50, 0, 1180, 30);
        this.addWall(50, 690, 1180, 30);
        this.addWall(0, 30, 50, 690);
        this.addWall(1230, 30, 50, 690);

        // Few obstacles
        this.addWall(300, 400, 100, 30);
        this.addWall(980, 400, 100, 30);
    }
}
