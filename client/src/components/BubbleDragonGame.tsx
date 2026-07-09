import { useEffect, useRef, useState, useCallback } from 'react';


// ============================================================
// 🐉 泡泡龙 — 泡泡射击消除游戏
// ============================================================

interface Bubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  row: number;
  col: number;
  active: boolean;
}

const BUBBLE_COLORS = ['#ff4444', '#44aaff', '#44ff44', '#ffaa00', '#ff44ff', '#ffff44'];
const BUBBLE_RADIUS = 20;

function BubbleDragonGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'win' | 'lose'>('idle');
  const stateRef = useRef<any>(null);
  const mouseRef = useRef({ x: 400, y: 500 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const state = {
      bubbles: [] as Bubble[],
      shooter: { x: rect.width / 2, y: rect.height - 50, color: '#ff4444' },
      shotBubble: null as Bubble | null,
      mouseX: rect.width / 2,
      mouseY: rect.height / 2,
      score: 0,
      frameCount: 0,
      rows: 5,
      cols: 8,
      gridOriginX: 0,
      gridOriginY: 60,
    };
    stateRef.current = state;

    // Set up grid origin
    state.gridOriginX = 30;
    state.gridOriginY = 40;

    // Initialize grid
    function initGrid() {
      state.bubbles = [];
      const rows = state.rows;
      const cols = state.cols;
      for (let row = 0; row < rows; row++) {
        const offsetX = row % 2 === 0 ? 0 : BUBBLE_RADIUS;
        const numCols = row % 2 === 0 ? cols : cols - 1;
        for (let col = 0; col < numCols; col++) {
          const color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
          state.bubbles.push({
            x: state.gridOriginX + offsetX + col * BUBBLE_RADIUS * 2,
            y: state.gridOriginY + row * BUBBLE_RADIUS * 1.8,
            vx: 0,
            vy: 0,
            color,
            row,
            col,
            active: true,
          });
        }
      }
      state.shooter.color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
      state.shotBubble = null;
      state.score = 0;
      setScore(0);
    }

    if (gameState === 'playing' && state.bubbles.length === 0) {
      initGrid();
    }

    // Mouse / touch handlers
    function handleMouseMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      state.mouseX = e.clientX - rect.left;
      state.mouseY = e.clientY - rect.top;
      mouseRef.current = { x: state.mouseX, y: state.mouseY };
    }

    function handleClick(e: MouseEvent) {
      if (gameState !== 'playing') return;
      if (state.shotBubble) return; // already shooting

      const rect = canvas!.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const angle = Math.atan2(my - state.shooter.y, mx - state.shooter.x);
      const speed = 12;
      state.shotBubble = {
        x: state.shooter.x + Math.cos(angle) * 40,
        y: state.shooter.y + Math.sin(angle) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: state.shooter.color,
        row: -1,
        col: -1,
        active: true,
      };
    }

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);

    // Touch support
    function handleTouchMove(e: TouchEvent) {
      e.preventDefault();
      const touch = e.touches[0];
      const rect = canvas!.getBoundingClientRect();
      state.mouseX = touch.clientX - rect.left;
      state.mouseY = touch.clientY - rect.top;
      mouseRef.current = { x: state.mouseX, y: state.mouseY };
    }
    function handleTouchEnd(e: TouchEvent) {
      e.preventDefault();
      if (gameState !== 'playing') return;
      if (state.shotBubble) return;
      const angle = Math.atan2(state.mouseY - state.shooter.y, state.mouseX - state.shooter.x);
      const speed = 12;
      state.shotBubble = {
        x: state.shooter.x + Math.cos(angle) * 40,
        y: state.shooter.y + Math.sin(angle) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: state.shooter.color,
        row: -1,
        col: -1,
        active: true,
      };
    }
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', handleTouchEnd);

    // ---------- game loop ----------
    let animId: number;
    function update() {
      if (gameState !== 'playing') {
        animId = requestAnimationFrame(update);
        return;
      }

      state.frameCount++;

      // Move shot bubble
      if (state.shotBubble) {
        state.shotBubble.x += state.shotBubble.vx;
        state.shotBubble.y += state.shotBubble.vy;

        // Wall bounce
        if (state.shotBubble.x < BUBBLE_RADIUS || state.shotBubble.x > rect.width - BUBBLE_RADIUS) {
          state.shotBubble.vx *= -0.8;
          state.shotBubble.x = Math.max(BUBBLE_RADIUS, Math.min(rect.width - BUBBLE_RADIUS, state.shotBubble.x));
        }

        // Collision with existing bubbles
        let collided = false;
        for (const bubble of state.bubbles) {
          if (!bubble.active) continue;
          const dx = state.shotBubble.x - bubble.x;
          const dy = state.shotBubble.y - bubble.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < BUBBLE_RADIUS * 2 - 4) {
            // Snap to grid — use shot bubble position for row & col
            const snapRow = Math.round((state.shotBubble.y - state.gridOriginY) / (BUBBLE_RADIUS * 1.8));
            const offsetX = snapRow % 2 === 0 ? 0 : BUBBLE_RADIUS;
            const snapCol = Math.round((state.shotBubble.x - state.gridOriginX - offsetX) / (BUBBLE_RADIUS * 2));

            const snapX = state.gridOriginX + offsetX + snapCol * BUBBLE_RADIUS * 2;
            const snapY = state.gridOriginY + snapRow * BUBBLE_RADIUS * 1.8;

            // Prevent overlapping with existing bubbles
            const alreadyOccupied = state.bubbles.some(
              b => b.active && Math.abs(b.x - snapX) < 1 && Math.abs(b.y - snapY) < 1
            );
            if (alreadyOccupied) continue; // keep moving through overlapped cells

            const newBubble: Bubble = {
              x: snapX,
              y: snapY,
              vx: 0,
              vy: 0,
              color: state.shotBubble.color,
              row: snapRow,
              col: snapCol,
              active: true,
            };
            state.bubbles.push(newBubble);

            const matches = findMatches(newBubble, state.bubbles);
            if (matches.length >= 3) {
              for (const m of matches) {
                m.active = false;
                state.score += 10;
              }
              state.bubbles = state.bubbles.filter(b => b.active);

              // Check for floating bubbles
              const connected = findConnected(state.bubbles);
              const toRemove = state.bubbles.filter(b => !connected.includes(b));
              for (const b of toRemove) {
                b.active = false;
                state.score += 5;
              }
              state.bubbles = state.bubbles.filter(b => b.active);
            }

            setScore(state.score);
            state.shotBubble = null;
            state.shooter.color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];

            if (state.bubbles.length === 0) {
              setGameState('win');
            }
            collided = true;
            break;
          }
        }

        // Top collision — snap to first row
        if (state.shotBubble && state.shotBubble.y < BUBBLE_RADIUS) {
          const snapRow = 0;
          const offsetX = 0; // row 0 is even, no offset
          const snapCol = Math.round((state.shotBubble.x - state.gridOriginX - offsetX) / (BUBBLE_RADIUS * 2));
          const snapX = state.gridOriginX + offsetX + snapCol * BUBBLE_RADIUS * 2;
          const snapY = state.gridOriginY;

          // Prevent overlapping with existing row-0 bubbles
          const alreadyOccupied = state.bubbles.some(
            b => b.active && Math.abs(b.x - snapX) < 1 && Math.abs(b.y - snapY) < 1
          );
          if (!alreadyOccupied) {
            const newBubble: Bubble = {
              x: snapX,
              y: snapY,
              vx: 0,
              vy: 0,
              color: state.shotBubble.color,
              row: snapRow,
              col: snapCol,
              active: true,
            };
            state.bubbles.push(newBubble);
            const matches = findMatches(newBubble, state.bubbles);
            if (matches.length >= 3) {
              for (const m of matches) m.active = false;
              state.bubbles = state.bubbles.filter(b => b.active);
            }
            setScore(state.score);
          }
          state.shotBubble = null;
          state.shooter.color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
        }

        // Out of bounds — reset
        if (state.shotBubble && state.shotBubble.y > rect.height + BUBBLE_RADIUS) {
          state.shotBubble = null;
          state.shooter.color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
        }
      }

      // Lose condition
      if (state.bubbles.some(b => b.active && b.y + BUBBLE_RADIUS > rect.height - 60)) {
        setGameState('lose');
      }

      animId = requestAnimationFrame(update);
    }

    // ---------- find matches (BFS same-color) ----------
    function findMatches(start: Bubble, bubbles: Bubble[]): Bubble[] {
      const visited = new Set<Bubble>();
      const queue = [start];
      const sameColor = start.color;
      while (queue.length > 0) {
        const curr = queue.shift()!;
        if (visited.has(curr)) continue;
        visited.add(curr);
        for (const other of bubbles) {
          if (!other.active || visited.has(other)) continue;
          if (other.color !== sameColor) continue;
          const dx = other.x - curr.x;
          const dy = other.y - curr.y;
          if (Math.sqrt(dx * dx + dy * dy) < BUBBLE_RADIUS * 2.2) {
            queue.push(other);
          }
        }
      }
      return Array.from(visited);
    }

    // ---------- find connected to top ----------
    function findConnected(bubbles: Bubble[]): Bubble[] {
      if (bubbles.length === 0) return [];
      const topRow = bubbles.filter(b => b.row === 0 && b.active);
      if (topRow.length === 0) return [];
      const visited = new Set<Bubble>();
      const queue = [...topRow];
      while (queue.length > 0) {
        const curr = queue.shift()!;
        if (visited.has(curr)) continue;
        visited.add(curr);
        for (const other of bubbles) {
          if (!other.active || visited.has(other)) continue;
          const dx = other.x - curr.x;
          const dy = other.y - curr.y;
          if (Math.sqrt(dx * dx + dy * dy) < BUBBLE_RADIUS * 2.2) {
            queue.push(other);
          }
        }
      }
      return Array.from(visited);
    }

    function draw() {
      if (!ctx || !canvas) return;
      const w = rect.width;
      const h = rect.height;

      // Background
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, w, h);

      // Draw grid area border
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.strokeRect(5, 5, w - 10, h - 60);

      // Draw all stationary bubbles
      for (const bubble of state.bubbles) {
        if (!bubble.active) continue;
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, BUBBLE_RADIUS - 2, 0, Math.PI * 2);
        ctx.fillStyle = bubble.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Draw shot bubble
      if (state.shotBubble) {
        ctx.beginPath();
        ctx.arc(state.shotBubble.x, state.shotBubble.y, BUBBLE_RADIUS - 2, 0, Math.PI * 2);
        ctx.fillStyle = state.shotBubble.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw shooter ? cannon rotates toward mouse
      const angle = Math.atan2(
        state.mouseY - state.shooter.y,
        state.mouseX - state.shooter.x
      );

      ctx.save();
      ctx.translate(state.shooter.x, state.shooter.y);
      ctx.rotate(angle + Math.PI / 2); // PI/2 because cannon points "up" by default

      // Cannon body
      ctx.fillStyle = '#444';
      ctx.fillRect(-8, -10, 16, 44);
      ctx.fillStyle = '#333';
      ctx.fillRect(-6, -45, 12, 40);

      // Barrel highlight
      ctx.fillStyle = '#555';
      ctx.fillRect(-3, -42, 6, 34);

      // Base circle
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#555';
      ctx.fill();
      ctx.strokeStyle = '#777';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Next bubble preview near the cannon
      ctx.beginPath();
      ctx.arc(0, -8, BUBBLE_RADIUS - 6, 0, Math.PI * 2);
      ctx.fillStyle = state.shooter.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();

      // Aiming line
      const aimX = state.shooter.x + Math.cos(angle) * 500;
      const aimY = state.shooter.y + Math.sin(angle) * 500;
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(state.shooter.x + Math.cos(angle) * 30, state.shooter.y + Math.sin(angle) * 30);
      ctx.lineTo(aimX, aimY);
      ctx.stroke();
      ctx.setLineDash([]);

      requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(update);
    requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [gameState]);

  function startGame() {
    setScore(0);
    setGameState('playing');
    if (stateRef.current) {
      stateRef.current.bubbles = [];
      stateRef.current.score = 0;
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="flex items-center justify-between w-full max-w-[800px] px-4">
        <span className="text-white font-bold text-xl">🐉 泡泡龙</span>
        <span className="text-yellow-400 font-bold text-xl">⭐ {score}</span>
      </div>
      <div className="relative w-full max-w-[800px] aspect-[4/3]">
        <canvas
          ref={canvasRef}
          className="w-full h-full rounded-lg border border-primary-500/30"
          style={{ cursor: 'crosshair' }}
        />

        {gameState !== 'playing' && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">
                {gameState === 'idle' ? '🐉 泡泡龙' : gameState === 'win' ? '🎉 你赢了！' : '💥 游戏结束'}
              </h2>
              <p className="text-gray-300 text-lg mb-1">得分: {score}</p>
              <button
                onClick={startGame}
                className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors mt-3"
              >
                再来一局
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BubbleDragonGame;
