import React, { useEffect, useRef } from 'react';

export const MagicBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const particles: Particle[] = [];
        const numParticles = 100;
        const connectionDistance = 150;

        // Define House Shape Points (Relative to center)
        // Scaled up house points
        const housePoints = [
            { x: 0, y: -100 },   // Roof Peak
            { x: -80, y: -20 },  // Roof Left
            { x: 80, y: -20 },   // Roof Right
            { x: -60, y: -20 },  // Top Left Wall Start
            { x: 60, y: -20 },   // Top Right Wall Start
            { x: -60, y: 80 },   // Bottom Left
            { x: 60, y: 80 },    // Bottom Right
            { x: -20, y: 80 },   // Door Left Bottom
            { x: 20, y: 80 },    // Door Right Bottom
            { x: -20, y: 30 },   // Door Left Top
            { x: 20, y: 30 },    // Door Right Top
            { x: 0, y: -60 },    // Attic Window
        ];

        class Particle {
            x: number;
            y: number;
            vx: number;
            vy: number;
            targetX: number | null = null;
            targetY: number | null = null;
            isForming: boolean = false;

            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
            }

            update(centerX: number, centerY: number, forming: boolean) {
                if (forming && this.targetX !== null && this.targetY !== null) {
                    // Move towards target
                    const dx = (centerX + this.targetX) - this.x;
                    const dy = (centerY + this.targetY) - this.y;
                    this.x += dx * 0.05;
                    this.y += dy * 0.05;
                } else {
                    // Float randomly
                    this.x += this.vx;
                    this.y += this.vy;

                    // Bounce off edges
                    if (this.x < 0 || this.x > width) this.vx *= -1;
                    if (this.y < 0 || this.y > height) this.vy *= -1;
                }
            }

            draw() {
                if (!ctx) return;
                ctx.beginPath();
                ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'; // Black particles
                ctx.fill();
            }
        }

        // Initialize Particles
        for (let i = 0; i < numParticles; i++) {
            const p = new Particle();
            // Assign a target house point to some particles
            if (i < housePoints.length) {
                p.targetX = housePoints[i].x;
                p.targetY = housePoints[i].y;
            } else {
                // Extra particles can target random points on the lines between house points to flesh it out
                // For simplicity, cycle through points
                const pt = housePoints[i % housePoints.length];
                p.targetX = pt.x + (Math.random() - 0.5) * 20; // jitter
                p.targetY = pt.y + (Math.random() - 0.5) * 20;
            }
            particles.push(p);
        }

        let animationFrameId: number;
        let isFormingHouse = false;

        // Cycle formation
        const cycleInterval = setInterval(() => {
            isFormingHouse = !isFormingHouse;
        }, 5000); // Toggle every 5 seconds

        const animate = () => {
            ctx.clearRect(0, 0, width, height);

            const centerX = width * 0.25; // Position on the left side (since login form is centered/rightish?) 
            // actually AuthPage form is centered. Let's put house in background behind it or to the side.
            // Layout: Center is blocked by card. Let's make it float around or put it full center but behind.
            // "Look behind screen" -> Depth.
            // Let's keep it full center.
            const cx = width / 2;
            const cy = height / 2;

            particles.forEach((p, index) => {
                p.update(cx, cy, isFormingHouse);
                p.draw();

                // Connect lines
                for (let j = index + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < connectionDistance) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        const opacity = 1 - dist / connectionDistance;
                        ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.15})`; // Subtle black lines
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            });

            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        const handleResize = () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
            clearInterval(cycleInterval);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-0 opacity-60"
        />
    );
};
