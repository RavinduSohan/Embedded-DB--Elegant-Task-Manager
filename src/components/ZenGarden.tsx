import { useEffect, useRef, useState } from 'react';

interface RakeStroke {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
}

export function ZenGarden() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [rakeStrokes, setRakeStrokes] = useState<RakeStroke[]>([]);
  const [pattern, setPattern] = useState<'lines' | 'circles' | 'waves'>('lines');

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

    // Draw sand background
    const drawBackground = () => {
      // Sand texture gradient
      const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      gradient.addColorStop(0, '#f5f3f0');
      gradient.addColorStop(0.5, '#ede9e6');
      gradient.addColorStop(1, '#e6e2de');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Add subtle sand texture
      ctx.fillStyle = 'rgba(139, 128, 115, 0.02)';
      for (let i = 0; i < 50; i++) {
        ctx.beginPath();
        ctx.arc(
          Math.random() * rect.width,
          Math.random() * rect.height,
          Math.random() * 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    };

    // Draw rake patterns
    const drawRakeStrokes = () => {
      rakeStrokes.forEach((stroke) => {
        ctx.strokeStyle = 'rgba(139, 128, 115, 0.6)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        ctx.beginPath();
        ctx.moveTo(stroke.prevX, stroke.prevY);
        ctx.lineTo(stroke.x, stroke.y);
        ctx.stroke();

        // Add rake teeth marks
        const angle = Math.atan2(stroke.y - stroke.prevY, stroke.x - stroke.prevX);
        const perpAngle = angle + Math.PI / 2;
        
        for (let i = -1; i <= 1; i++) {
          ctx.strokeStyle = 'rgba(139, 128, 115, 0.3)';
          ctx.lineWidth = 1;
          const offsetX = Math.cos(perpAngle) * i * 4;
          const offsetY = Math.sin(perpAngle) * i * 4;
          
          ctx.beginPath();
          ctx.moveTo(stroke.prevX + offsetX, stroke.prevY + offsetY);
          ctx.lineTo(stroke.x + offsetX, stroke.y + offsetY);
          ctx.stroke();
        }
      });
    };

    // Draw preset patterns
    const drawPresetPattern = () => {
      ctx.strokeStyle = 'rgba(139, 128, 115, 0.4)';
      ctx.lineWidth = 2;

      if (pattern === 'lines') {
        // Parallel lines
        for (let i = 20; i < rect.width - 20; i += 15) {
          ctx.beginPath();
          ctx.moveTo(i, 20);
          ctx.lineTo(i, rect.height - 20);
          ctx.stroke();
        }
      } else if (pattern === 'circles') {
        // Concentric circles
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        for (let r = 20; r < Math.min(rect.width, rect.height) / 2 - 10; r += 15) {
          ctx.beginPath();
          ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (pattern === 'waves') {
        // Wave patterns
        for (let y = 30; y < rect.height - 20; y += 20) {
          ctx.beginPath();
          ctx.moveTo(20, y);
          for (let x = 20; x < rect.width - 20; x += 10) {
            const waveY = y + Math.sin(x * 0.1) * 8;
            ctx.lineTo(x, waveY);
          }
          ctx.stroke();
        }
      }
    };

    drawBackground();
    drawPresetPattern();
    drawRakeStrokes();
  }, [rakeStrokes, pattern]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setRakeStrokes(prev => [...prev, { x, y, prevX: x, prevY: y }]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setRakeStrokes(prev => {
      const lastStroke = prev[prev.length - 1];
      if (!lastStroke) return prev;
      
      return [...prev, { x, y, prevX: lastStroke.x, prevY: lastStroke.y }];
    });
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const clearGarden = () => {
    setRakeStrokes([]);
  };

  const cyclePattern = () => {
    setPattern(prev => {
      if (prev === 'lines') return 'circles';
      if (prev === 'circles') return 'waves';
      return 'lines';
    });
    setRakeStrokes([]); // Clear user strokes when changing pattern
  };

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-50/10 to-orange-50/10 backdrop-blur-sm border border-amber-200/20">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full h-32 cursor-crosshair"
      />
      
      {/* Controls */}
      <div className="absolute top-2 right-2 flex gap-1">
        <button
          onClick={cyclePattern}
          className="px-2 py-1 bg-amber-100/20 hover:bg-amber-100/30 rounded text-xs text-amber-200 border border-amber-300/30 transition-all"
          title="Change pattern"
        >
          {pattern === 'lines' ? '|||' : pattern === 'circles' ? '○○○' : '~~~'}
        </button>
        <button
          onClick={clearGarden}
          className="px-2 py-1 bg-red-100/20 hover:bg-red-100/30 rounded text-xs text-red-200 border border-red-300/30 transition-all"
          title="Clear garden"
        >
          Clear
        </button>
      </div>
      
      {/* Instructions */}
      <div className="absolute bottom-2 left-3 text-xs text-amber-200/70 font-light">
        Drag to rake the sand
      </div>
      
      {/* Subtle border glow */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-400/5 via-orange-400/5 to-yellow-400/5 pointer-events-none" />
    </div>
  );
}