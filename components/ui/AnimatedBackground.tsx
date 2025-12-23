import React, { useEffect, useRef } from 'react';

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    alpha: number;
    targetAlpha: number;
    phase: number;
}

interface Line {
    x: number;
    y: number;
    length: number;
    angle: number;
    alpha: number;
    phase: number;
    speed: number;
}

const AnimatedBackground: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;

        // Scale for retina displays
        const dpr = window.devicePixelRatio || 1;

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.scale(dpr, dpr);
        };

        window.addEventListener('resize', resize);
        resize();

        // INIT PARTICLES (Dots)
        const particles: Particle[] = [];
        const particleCount = Math.min(100, (width * height) / 15000); // Responsive count

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.2,
                vy: (Math.random() - 0.5) * 0.2,
                size: Math.random() * 2 + 1,
                alpha: Math.random() * 0.5,
                targetAlpha: Math.random() * 0.5 + 0.1,
                phase: Math.random() * Math.PI * 2
            });
        }

        // INIT LINES
        const lines: Line[] = [];
        const lineCount = Math.min(20, (width * height) / 50000);

        for (let i = 0; i < lineCount; i++) {
            lines.push({
                x: Math.random() * width,
                y: Math.random() * height,
                length: Math.random() * 100 + 50,
                angle: Math.random() * Math.PI * 2,
                alpha: 0,
                phase: Math.random() * Math.PI * 2,
                speed: 0.005 + Math.random() * 0.005
            });
        }

        let animationFrameId: number;

        const render = () => {
            ctx.clearRect(0, 0, width, height);

            // Update and Draw Particles (Dots)
            ctx.fillStyle = '#0f172a'; // Deep blue/black for dots

            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around screen
                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                // Twinkle effect
                p.phase += 0.02;
                const alpha = Math.abs(Math.sin(p.phase)) * p.targetAlpha;

                ctx.globalAlpha = alpha;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });

            // Update and Draw Lines
            lines.forEach(l => {
                // Fade in and out
                l.phase += l.speed;
                l.alpha = Math.max(0, Math.sin(l.phase) * 0.15); // Max opacity 0.15

                if (l.alpha <= 0 && Math.sin(l.phase) < 0) {
                    // Relocate line when invisible
                    l.x = Math.random() * width;
                    l.y = Math.random() * height;
                    l.angle = Math.random() * Math.PI * 2;
                }

                const endX = l.x + Math.cos(l.angle) * l.length;
                const endY = l.y + Math.sin(l.angle) * l.length;

                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 1;
                ctx.globalAlpha = l.alpha;
                ctx.beginPath();
                ctx.moveTo(l.x, l.y);
                ctx.lineTo(endX, endY);
                ctx.stroke();
            });

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 -z-10 pointer-events-none bg-slate-50"
        />
    );
};

export default AnimatedBackground;
