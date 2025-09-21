import { useEffect, useRef, useState, useCallback } from 'react';

interface Target {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  points: number;
  speed: number;
  direction: { x: number; y: number };
}

export function PointGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [targets, setTargets] = useState<Target[]>([]);
  const targetsRef = useRef<Target[]>([]);

  // Generate random target
  const generateTarget = useCallback((canvas: HTMLCanvasElement): Target => {
    const colors = [
      { color: '#ef4444', points: 10 }, // Red - 10 points
      { color: '#f59e0b', points: 15 }, // Orange - 15 points  
      { color: '#10b981', points: 20 }, // Green - 20 points
      { color: '#3b82f6', points: 25 }, // Blue - 25 points
      { color: '#8b5cf6', points: 30 }, // Purple - 30 points
    ];
    
    const colorData = colors[Math.floor(Math.random() * colors.length)];
    const size = 15 + Math.random() * 10;
    
    return {
      id: Math.random(),
      x: size + Math.random() * (canvas.width / window.devicePixelRatio - size * 2),
      y: size + Math.random() * (canvas.height / window.devicePixelRatio - size * 2),
      size,
      color: colorData.color,
      points: colorData.points,
      speed: 0.5 + Math.random() * 1.5,
      direction: {
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
      },
    };
  }, []);

  // Update targets
  const updateTargets = useCallback((canvas: HTMLCanvasElement) => {
    targetsRef.current = targetsRef.current.map(target => {
      let { x, y } = target;
      const { direction, speed, size } = target;
      
      // Move target
      x += direction.x * speed;
      y += direction.y * speed;
      
      // Bounce off walls
      let newDirection = { ...direction };
      if (x <= size || x >= canvas.width / window.devicePixelRatio - size) {
        newDirection.x *= -1;
        x = Math.max(size, Math.min(canvas.width / window.devicePixelRatio - size, x));
      }
      if (y <= size || y >= canvas.height / window.devicePixelRatio - size) {
        newDirection.y *= -1;
        y = Math.max(size, Math.min(canvas.height / window.devicePixelRatio - size, y));
      }
      
      return { ...target, x, y, direction: newDirection };
    });
    
    setTargets([...targetsRef.current]);
  }, []);

  // Game loop
  useEffect(() => {
    if (!isPlaying) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Generate initial targets
    if (targetsRef.current.length === 0) {
      for (let i = 0; i < 5; i++) {
        targetsRef.current.push(generateTarget(canvas));
      }
      setTargets([...targetsRef.current]);
    }

    const animate = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      
      // Draw dark game background
      const gradient = ctx.createRadialGradient(
        rect.width / 2, rect.height / 2, 0,
        rect.width / 2, rect.height / 2, Math.max(rect.width, rect.height) / 2
      );
      gradient.addColorStop(0, 'rgba(17, 24, 39, 0.9)');
      gradient.addColorStop(1, 'rgba(31, 41, 55, 0.9)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Update and draw targets
      updateTargets(canvas);
      
      targetsRef.current.forEach(target => {
        // Draw target with glow effect
        ctx.beginPath();
        const targetGradient = ctx.createRadialGradient(
          target.x, target.y, 0,
          target.x, target.y, target.size
        );
        targetGradient.addColorStop(0, target.color);
        targetGradient.addColorStop(0.7, target.color + '80');
        targetGradient.addColorStop(1, target.color + '20');
        
        ctx.fillStyle = targetGradient;
        ctx.arc(target.x, target.y, target.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw points text
        ctx.fillStyle = 'white';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(target.points.toString(), target.x, target.y + 2);
      });

      // Add new targets occasionally
      if (Math.random() < 0.005 && targetsRef.current.length < 8) {
        targetsRef.current.push(generateTarget(canvas));
      }

      if (isPlaying) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, generateTarget, updateTargets]);

  // Timer
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsPlaying(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPlaying) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check if click hit any target
    for (let i = targetsRef.current.length - 1; i >= 0; i--) {
      const target = targetsRef.current[i];
      const distance = Math.sqrt(
        Math.pow(clickX - target.x, 2) + Math.pow(clickY - target.y, 2)
      );

      if (distance <= target.size) {
        setScore(prev => prev + target.points);
        targetsRef.current.splice(i, 1);
        setTargets([...targetsRef.current]);
        break;
      }
    }
  };

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setIsPlaying(true);
    targetsRef.current = [];
    setTargets([]);
  };

  const resetGame = () => {
    setIsPlaying(false);
    setScore(0);
    setTimeLeft(30);
    targetsRef.current = [];
    setTargets([]);
  };

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900/40 to-blue-900/40 backdrop-blur-sm border border-blue-700/30">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="w-full h-32 cursor-crosshair"
      />
      
      {/* Game UI */}
      <div className="absolute top-2 left-3 text-xs text-blue-200 font-mono">
        Score: {score}
      </div>
      
      <div className="absolute top-2 right-3 text-xs text-blue-200 font-mono">
        Time: {timeLeft}s
      </div>
      
      {/* Game controls */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
          <div className="text-center">
            <div className="text-sm text-blue-300 font-medium mb-2">
              {timeLeft === 0 ? `Game Over! Score: ${score}` : 'Click Target Game'}
            </div>
            <button
              onClick={startGame}
              className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs font-medium rounded border border-blue-400/30 transition-all"
            >
              {timeLeft === 0 ? 'Play Again' : 'Start Game'}
            </button>
            {score > 0 && (
              <button
                onClick={resetGame}
                className="ml-2 px-3 py-2 bg-gray-500/20 hover:bg-gray-500/30 text-gray-300 text-xs font-medium rounded border border-gray-400/30 transition-all"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}
      
      {/* Instructions */}
      <div className="absolute bottom-2 left-3 text-xs text-blue-200/70 font-light">
        {isPlaying ? 'Click the moving targets!' : 'Click colored targets for points'}
      </div>
      
      {/* Subtle border glow */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/5 via-purple-400/5 to-cyan-400/5 pointer-events-none" />
    </div>
  );
}