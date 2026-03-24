import React, { useEffect, useRef, useState, useCallback } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const MOVE_INTERVAL = 100;

interface Point { x: number; y: number; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number; }

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'AWAITING_INPUT' | 'ACTIVE' | 'PAUSED' | 'SYS_FAILURE'>('AWAITING_INPUT');

  const state = useRef({
    snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
    dir: { x: 0, y: -1 },
    nextDir: { x: 0, y: -1 },
    food: { x: 5, y: 5 },
    lastMoveTime: 0,
    particles: [] as Particle[],
    shake: 0,
    glitchFrames: 0,
    status: 'AWAITING_INPUT' as 'AWAITING_INPUT' | 'ACTIVE' | 'PAUSED' | 'SYS_FAILURE',
    score: 0
  });

  const requestRef = useRef<number>(null);

  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
      state.current.particles.push({
        x: x * CELL_SIZE + CELL_SIZE / 2,
        y: y * CELL_SIZE + CELL_SIZE / 2,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 15 + Math.random() * 20,
        color,
        size: 2 + Math.random() * 4
      });
    }
  };

  const resetGame = () => {
    state.current = {
      ...state.current,
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
      dir: { x: 0, y: -1 },
      nextDir: { x: 0, y: -1 },
      food: { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) },
      status: 'ACTIVE',
      score: 0,
      particles: [],
      shake: 15,
      glitchFrames: 5
    };
    setScore(0);
    setStatus('ACTIVE');
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const s = state.current;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ' || e.key === 'Escape') {
      if (s.status === 'ACTIVE') {
        s.status = 'PAUSED';
        setStatus('PAUSED');
      } else if (s.status === 'PAUSED') {
        s.status = 'ACTIVE';
        setStatus('ACTIVE');
      } else if (s.status === 'AWAITING_INPUT' || s.status === 'SYS_FAILURE') {
        resetGame();
      }
      return;
    }

    if (s.status !== 'ACTIVE') return;

    switch (e.key.toLowerCase()) {
      case 'arrowup': case 'w':
        if (s.dir.y === 0) s.nextDir = { x: 0, y: -1 };
        break;
      case 'arrowdown': case 's':
        if (s.dir.y === 0) s.nextDir = { x: 0, y: 1 };
        break;
      case 'arrowleft': case 'a':
        if (s.dir.x === 0) s.nextDir = { x: -1, y: 0 };
        break;
      case 'arrowright': case 'd':
        if (s.dir.x === 0) s.nextDir = { x: 1, y: 0 };
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const loop = useCallback((time: number) => {
    const s = state.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // --- GAME LOGIC ---
    if (s.status === 'ACTIVE') {
      if (time - s.lastMoveTime > MOVE_INTERVAL) {
        s.dir = s.nextDir;
        const head = s.snake[0];
        const newHead = { x: head.x + s.dir.x, y: head.y + s.dir.y };

        // Wall Collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          s.status = 'SYS_FAILURE';
          setStatus('SYS_FAILURE');
          s.shake = 25;
          s.glitchFrames = 15;
          spawnParticles(head.x, head.y, '#0ff', 40);
        } else if (s.snake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
          // Self Collision
          s.status = 'SYS_FAILURE';
          setStatus('SYS_FAILURE');
          s.shake = 25;
          s.glitchFrames = 15;
          spawnParticles(head.x, head.y, '#0ff', 40);
        } else {
          s.snake.unshift(newHead);
          if (newHead.x === s.food.x && newHead.y === s.food.y) {
            s.score += 10;
            setScore(s.score);
            s.shake = 8;
            spawnParticles(s.food.x, s.food.y, '#f0f', 20);
            
            // Spawn new food
            let newFood;
            while (true) {
              newFood = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) };
              if (!s.snake.some(seg => seg.x === newFood.x && seg.y === newFood.y)) break;
            }
            s.food = newFood;
          } else {
            s.snake.pop();
          }
        }
        s.lastMoveTime = time;
      }
    }

    // Update Particles (Physics)
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life++;
      if (p.life >= p.maxLife) s.particles.splice(i, 1);
    }

    // --- RENDER ---
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.save();
    
    // Apply Screen Shake
    if (s.shake > 0) {
      const dx = (Math.random() - 0.5) * s.shake;
      const dy = (Math.random() - 0.5) * s.shake;
      ctx.translate(dx, dy);
      s.shake *= 0.9;
      if (s.shake < 0.5) s.shake = 0;
    }

    // Draw Grid (Subtle)
    ctx.strokeStyle = '#0ff';
    ctx.globalAlpha = 0.05;
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_SIZE; i += CELL_SIZE) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, CANVAS_SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(CANVAS_SIZE, i); ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // Draw Food
    ctx.fillStyle = '#f0f';
    ctx.shadowColor = '#f0f';
    ctx.shadowBlur = 15;
    ctx.fillRect(s.food.x * CELL_SIZE + 2, s.food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);

    // Draw Snake
    ctx.shadowColor = '#0ff';
    ctx.shadowBlur = 10;
    s.snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? '#fff' : '#0ff';
      ctx.fillRect(seg.x * CELL_SIZE + 1, seg.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    });

    // Draw Particles
    ctx.shadowBlur = 5;
    s.particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.globalAlpha = 1 - (p.life / p.maxLife);
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1.0;
    ctx.shadowBlur = 0;

    ctx.restore();

    // Glitch Effect Overlay (Canvas manipulation)
    if (s.glitchFrames > 0) {
      const sliceY = Math.random() * CANVAS_SIZE;
      const sliceH = Math.random() * 50 + 10;
      const offsetX = (Math.random() - 0.5) * 40;
      
      const imageData = ctx.getImageData(0, sliceY, CANVAS_SIZE, sliceH);
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, sliceY, CANVAS_SIZE, sliceH);
      ctx.putImageData(imageData, offsetX, sliceY);
      
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 255, 255, 0.2)' : 'rgba(255, 0, 255, 0.2)';
      ctx.fillRect(0, sliceY, CANVAS_SIZE, sliceH);
      
      s.glitchFrames--;
    }

    requestRef.current = requestAnimationFrame(loop);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4 font-mono">
      <div className="flex justify-between items-end w-full max-w-[400px] mb-2 border-b-2 border-cyan-500 pb-2">
        <div className="flex flex-col">
          <span className="text-fuchsia-500 text-xs tracking-widest">SYS.SCORE</span>
          <span className="text-2xl text-cyan-400 glitch-text" data-text={score.toString().padStart(4, '0')}>
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-fuchsia-500 text-xs tracking-widest">SYS.STATUS</span>
          <span className={`text-lg ${status === 'SYS_FAILURE' ? 'text-fuchsia-500 animate-pulse' : 'text-cyan-400'}`}>
            [{status}]
          </span>
        </div>
      </div>

      <div className="relative w-full max-w-[400px] aspect-square bg-[#050505] border-2 border-cyan-500 shadow-[0_0_15px_rgba(0,255,255,0.2)] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="w-full h-full block"
          style={{ imageRendering: 'pixelated' }}
        />
        
        {status !== 'ACTIVE' && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-10 backdrop-blur-[2px]">
            {status === 'SYS_FAILURE' ? (
              <>
                <h2 className="text-3xl text-fuchsia-500 glitch-text mb-4" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                <button onClick={resetGame} className="px-4 py-2 border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black transition-colors uppercase tracking-widest">
                  [ REBOOT ]
                </button>
              </>
            ) : status === 'AWAITING_INPUT' ? (
              <>
                <h2 className="text-2xl text-cyan-400 glitch-text mb-4" data-text="INIT_SEQUENCE">INIT_SEQUENCE</h2>
                <button onClick={resetGame} className="px-4 py-2 border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black transition-colors uppercase tracking-widest">
                  [ EXECUTE ]
                </button>
              </>
            ) : status === 'PAUSED' ? (
              <h2 className="text-2xl text-cyan-400 glitch-text tracking-widest" data-text="PAUSED">PAUSED</h2>
            ) : null}
          </div>
        )}
      </div>
      
      <div className="mt-4 flex gap-6 text-cyan-600 text-xs tracking-widest">
        <span>INPUT: WASD/ARROWS</span>
        <span>HALT: SPACE</span>
      </div>
    </div>
  );
}
