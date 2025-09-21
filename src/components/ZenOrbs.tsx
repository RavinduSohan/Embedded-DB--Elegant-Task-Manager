import { useEffect, useRef, useState } from 'react';

interface Orb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  opacity: number;
  pulsePhase: number;
}

export function ZenOrbs() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbsRef = useRef<Orb[]>([]);
  const animationRef = useRef<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Initialize orbs
    const initOrbs = () => {
      orbsRef.current = Array.from({ length: 8 }, (_, i) => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 20 + 10,
        hue: (i * 45 + Math.random() * 30) % 360, // Spread colors across spectrum
        opacity: Math.random() * 0.3 + 0.1,
        pulsePhase: Math.random() * Math.PI * 2,
      }));
    };

    initOrbs();

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);

      orbsRef.current.forEach((orb, index) => {
        // Update position
        orb.x += orb.vx;
        orb.y += orb.vy;

        // Bounce off edges with slight randomness
        if (orb.x <= orb.radius || orb.x >= rect.width - orb.radius) {
          orb.vx *= -1;
          orb.vx += (Math.random() - 0.5) * 0.1; // Add slight randomness
        }
        if (orb.y <= orb.radius || orb.y >= rect.height - orb.radius) {
          orb.vy *= -1;
          orb.vy += (Math.random() - 0.5) * 0.1; // Add slight randomness
        }

        // Keep velocities in reasonable range
        orb.vx = Math.max(-1, Math.min(1, orb.vx));
        orb.vy = Math.max(-1, Math.min(1, orb.vy));

        // Update pulse phase
        orb.pulsePhase += 0.02;

        // Calculate pulsing radius and opacity
        const pulseMultiplier = 1 + Math.sin(orb.pulsePhase) * 0.3;
        const currentRadius = orb.radius * pulseMultiplier;
        const currentOpacity = orb.opacity * (1 + Math.sin(orb.pulsePhase) * 0.5);

        // Create gradient
        const gradient = ctx.createRadialGradient(
          orb.x, orb.y, 0,
          orb.x, orb.y, currentRadius
        );
        
        gradient.addColorStop(0, `hsla(${orb.hue}, 70%, 60%, ${currentOpacity})`);
        gradient.addColorStop(0.7, `hsla(${orb.hue}, 70%, 50%, ${currentOpacity * 0.3})`);
        gradient.addColorStop(1, `hsla(${orb.hue}, 70%, 40%, 0)`);

        // Draw orb
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Add glow effect when hovered
        if (isHovered) {
          ctx.shadowColor = `hsl(${orb.hue}, 70%, 60%)`;
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, currentRadius * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${orb.hue}, 80%, 70%, ${currentOpacity * 0.5})`;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      const newRect = canvas.getBoundingClientRect();
      canvas.width = newRect.width * window.devicePixelRatio;
      canvas.height = newRect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [isHovered]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Add ripple effect at click position
    orbsRef.current.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      radius: 5,
      hue: Math.random() * 360,
      opacity: 0.8,
      pulsePhase: 0,
    });

    // Remove excess orbs
    if (orbsRef.current.length > 12) {
      orbsRef.current.shift();
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/30">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="w-full h-32 cursor-pointer transition-all duration-300"
        style={{ filter: isHovered ? 'brightness(1.2)' : 'brightness(1)' }}
      />
      
      {/* Overlay text */}
      <div className="absolute bottom-2 right-3 text-xs text-gray-400/70 font-light">
        Click to add zen orbs
      </div>
      
      {/* Subtle border glow */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-400/5 via-purple-400/5 to-blue-400/5 pointer-events-none" />
    </div>
  );
}