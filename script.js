const canvas = document.getElementById('flowerCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
// let flower; // Deprecated in favor of bouquet

// Resize handling
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Mouse interaction
const mouse = { x: width / 2, y: height / 2 };
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

// Utility
function random(min, max) {
    return Math.random() * (max - min) + min;
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = random(2, 5);
        this.speedX = random(-1, 1);
        this.speedY = random(-1, 1);
        this.life = 100;
        this.alpha = 1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life--;
        this.alpha = this.life / 100;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Flower {
    constructor(x, y, scale = 1, colorConfig = null) {
        this.x = x;
        this.originX = x; // Original X to return to
        this.y = y;
        this.scale = scale;
        this.stemHeight = 300 * scale;
        this.petals = 8;
        this.bloomProgress = 0;
        this.sway = 0;
        this.swayAngle = 0;
        
        // Custom colors
        this.colorConfig = colorConfig || {
            p1: '#ffc0cb',
            p2: '#ff69b4',
            p3: '#ff1493'
        };
        // Individual sway offset
        this.swaySpeed = random(0.03, 0.07);
        this.swayOffset = random(0, Math.PI * 2);
    }

    update() {
        // Sway logic: follow mouse slightly but return to center
        // Each flower sways more based on its scale (smaller = lighter)
        const targetSway = (mouse.x - width / 2) * 0.05 * this.scale;
        
        // Natural independent movement
        const wind = Math.sin(Date.now() * 0.001 + this.swayOffset) * 10;
        
        this.sway += (targetSway + wind - this.sway) * this.swaySpeed;
        this.swayAngle = this.sway * 0.005;

        // Blooming animation
        if (this.bloomProgress < 1) {
            this.bloomProgress += 0.005;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.originX, this.y);
        ctx.rotate(this.swayAngle);
        ctx.scale(this.scale, this.scale); // Scale the entire flower

        // Draw Stem
        ctx.strokeStyle = '#6b8c42'; // Green
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        
        // Bezier curve for natural sway
        const controlX = this.sway * 0.5; 
        ctx.quadraticCurveTo(controlX, -this.stemHeight / 2, 0, -this.stemHeight);
        ctx.stroke();

        // Draw Leaves
        this.drawLeaf(ctx, 0, -this.stemHeight * 0.4, -1);
        this.drawLeaf(ctx, 0, -this.stemHeight * 0.6, 1);


        // Draw Bloom
        ctx.translate(0, -this.stemHeight);
        this.drawPetals(ctx);
        this.drawCenter(ctx);

        ctx.restore();
    }

    drawLeaf(ctx, x, y, direction) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(direction, 1); // Flip for other side
        ctx.fillStyle = '#7da352';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(20, -10, 30, -5);
        ctx.quadraticCurveTo(20, 10, 0, 0);
        ctx.fill();
        ctx.restore();
    }

    drawPetals(ctx) {
        const petalCount = this.petals;
        const radius = 60 * this.bloomProgress; 
        
        for (let i = 0; i < petalCount; i++) {
            ctx.save();
            const angle = (Math.PI * 2 / petalCount) * i;
            ctx.rotate(angle);
            
            // Subtle "breathing" animation for petals
            const breathe = Math.sin(Date.now() * 0.002) * 2;
            
            // Gradient for petals
            let gradient = ctx.createLinearGradient(0, 0, 0, -radius * 1.5);
            gradient.addColorStop(0, this.colorConfig.p1);
            gradient.addColorStop(0.5, this.colorConfig.p2);
            gradient.addColorStop(1, this.colorConfig.p3);
            
            ctx.fillStyle = gradient;

            ctx.beginPath();
            ctx.moveTo(0, 0);
            // More natural petal shape
            ctx.bezierCurveTo(radius / 2, -radius / 2 - breathe, radius, -radius - breathe, 0, -radius * 1.5 - breathe);
            ctx.bezierCurveTo(-radius, -radius - breathe, -radius / 2, -radius / 2 - breathe, 0, 0);
            ctx.fill();
            
            // Add a subtle line detail
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -radius * 1.2);
            ctx.stroke();

            ctx.restore();
        }
    }

    drawCenter(ctx) {
        // Gradient center
        let gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, 15 * this.bloomProgress);
        gradient.addColorStop(0, '#ffd700');
        gradient.addColorStop(1, '#ffa500'); // Orange edge
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 15 * this.bloomProgress, 0, Math.PI * 2);
        ctx.fill();

        // Stamen details
        ctx.fillStyle = 'rgba(255, 250, 205, 0.8)'; // LemonChiffon
        for(let i=0; i<8; i++){
            const angle = random(0, Math.PI*2);
            const dist = random(0, 8);
            ctx.beginPath();
            ctx.arc(Math.cos(angle)*dist, Math.sin(angle)*dist, 2, 0, Math.PI*2);
            ctx.fill();
        }
    }
}

// Background Elements (Hearts & Flowers)
class BackgroundElement {
    constructor() {
        this.x = random(0, width);
        this.y = height + random(0, 100);
        this.size = random(10, 30);
        this.speedY = random(0.5, 2);
        this.speedX = random(-0.5, 0.5);
        this.type = Math.random() > 0.5 ? 'heart' : 'flower';
        this.color = `hsla(${random(330, 360)}, 100%, 80%, 0.6)`;
        this.angle = random(0, Math.PI * 2);
        this.spin = random(-0.02, 0.02);
    }

    update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        this.angle += this.spin;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.fillStyle = this.color;

        if (this.type === 'heart') {
            const size = this.size;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-size / 2, -size / 2, -size, size / 3, 0, size);
            ctx.bezierCurveTo(size, size / 3, size / 2, -size / 2, 0, 0);
            ctx.fill();
        } else {
            // Simple 5-petal flower
            const size = this.size / 2;
            for (let i = 0; i < 5; i++) {
                ctx.rotate((Math.PI * 2) / 5);
                ctx.beginPath();
                ctx.ellipse(0, -size, size / 2, size, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = '#fffacd';
            ctx.beginPath();
            ctx.arc(0, 0, size / 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

// Mouse Trail Flower
class TrailFlower {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = random(5, 15);
        this.life = 1.0;
        this.decay = random(0.01, 0.03);
        this.color = `hsl(${random(0, 360)}, 70%, 70%)`;
        this.petalCount = Math.floor(random(4, 9));
        this.angle = random(0, Math.PI * 2);
        this.spin = random(-0.1, 0.1);
        this.velocity = { x: random(-1, 1), y: random(0.5, 2) }; // Fall down
    }

    update() {
        this.life -= this.decay;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.angle += this.spin;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;

        for (let i = 0; i < this.petalCount; i++) {
            ctx.rotate((Math.PI * 2) / this.petalCount);
            ctx.beginPath();
            ctx.ellipse(0, -this.size, this.size / 3, this.size, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Center
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, this.size / 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

let backgroundElements = [];
let trailFlowers = [];
let bouquet = [];

// Initialize Bouquet
function init() {
    bouquet = [];
    const centerX = width / 2;
    
    // Configurations for a 5-flower bouquet
    const flowers = [
        { offsetX: -120, scale: 0.7, color: { p1: '#D8BFD8', p2: '#DA70D6', p3: '#800080' } }, // Purple (Left)
        { offsetX: -60, scale: 0.85, color: { p1: '#FFB6C1', p2: '#FF69B4', p3: '#C71585' } }, // Pink (Mid Left)
        { offsetX: 0, scale: 1.0, color: { p1: '#ffc0cb', p2: '#ff1493', p3: '#DC143C' } }, // Red/Pink (Center)
        { offsetX: 60, scale: 0.85, color: { p1: '#FFDAB9', p2: '#FFA07A', p3: '#FF4500' } }, // Orange/Peach (Mid Right)
        { offsetX: 120, scale: 0.7, color: { p1: '#E6E6FA', p2: '#9370DB', p3: '#483D8B' } }  // Lavender/Indigo (Right)
    ];

    flowers.forEach(f => {
        bouquet.push(new Flower(centerX + f.offsetX, height, f.scale, f.color));
    });

    // Pre-populate some background elements
    for(let i=0; i<20; i++) {
        let el = new BackgroundElement();
        el.y = random(0, height);
        backgroundElements.push(el);
    }
}
init();

// Resize handling needs to update bouquet origin
window.addEventListener('resize', () => {
    resize();
    init(); // Re-initialize to center correctly
});

// Mouse Trail Logic
let lastMouseX = 0;
let lastMouseY = 0;
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    
    // Spawn trail flower if moved enough distance
    const dist = Math.hypot(mouse.x - lastMouseX, mouse.y - lastMouseY);
    if(dist > 30) {
        trailFlowers.push(new TrailFlower(mouse.x, mouse.y));
        lastMouseX = mouse.x;
        lastMouseY = mouse.y;
    }
});


// Animation Loop
function animate() {
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Background Elements (Bottom Layer)
    if (Math.random() < 0.02) { // Chance to spawn new element
        backgroundElements.push(new BackgroundElement());
    }
    for (let i = backgroundElements.length - 1; i >= 0; i--) {
        let el = backgroundElements[i];
        el.update();
        el.draw(ctx);
        if (el.y < -50) {
            backgroundElements.splice(i, 1);
        }
    }

    // 2. Update click particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw(ctx);
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }

    // 3. Draw Bouquet (Middle Layer)
    // Draw smaller flowers first (back) to larger (front) if needed, 
    // but our array is ordered left-to-right. 
    // To give depth, we can sort by scale, or just draw them.
    // Let's re-sort: Center one (index 2) should be last (on top).
    // Draw indices: 0, 4, 1, 3, 2
    const drawOrder = [0, 4, 1, 3, 2];
    
    drawOrder.forEach(idx => {
        if(bouquet[idx]) {
            bouquet[idx].originX = (width / 2) + (idx - 2) * 60 * 1.5; // Update position on animate for responsiveness without full re-init ? 
            // Actually, let's just use the stored x, but update for window center offset if we didn't re-init on resize. 
            // Better to rely on init() during resize.
            
            bouquet[idx].update();
            bouquet[idx].draw(ctx);
        }
    });


    // 4. Draw Mouse Trail (Top Layer)
    for (let i = trailFlowers.length - 1; i >= 0; i--) {
        let el = trailFlowers[i];
        el.update();
        el.draw(ctx);
        if (el.life <= 0) {
            trailFlowers.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}
animate();

// Click interaction - Bloom burst
canvas.addEventListener('click', (e) => {
    // Spawn particles at click
    const burstX = e.clientX;
    const burstY = e.clientY;
    
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(burstX, burstY, `hsl(${random(330, 360)}, 100%, 80%)`));
    }
});
