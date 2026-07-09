import { useEffect, useRef, useState, useCallback } from 'react';


// ============================================================
// ⚔️ 像素骑士 — 横版跑酷小游戏
// ============================================================

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'cactus' | 'rock' | 'bird';
}

interface Coin {
  x: number;
  y: number;
  collected: boolean;
}

function PixelKnightGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('pixelKnightHighScore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [groundY, setGroundY] = useState(0);
  
  const stateRef = useRef({
    playerY: 0,
    playerVY: 0,
    playerX: 80,
    playerW: 40,
    playerH: 50,
    obstacles: [] as Obstacle[],
    coins: [] as Coin[],
    frameCount: 0,
    speed: 5,
    score: 0,
    isJumping: false,
    jumpPower: -12,
    gravity: 0.6,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    
    setGroundY(rect.height - 60);
    
    const state = stateRef.current;
    state.playerY = rect.height - 110;
    
    let animId: number;
    
    function update() {
      if (gameState !== 'playing') {
        animId = requestAnimationFrame(update);
        return;
      }
      
      state.frameCount++;
      
      // Player physics
      state.playerVY += state.gravity;
      state.playerY += state.playerVY;
      
      const ground = rect.height - 110;
      if (state.playerY >= ground) {
        state.playerY = ground;
        state.playerVY = 0;
        state.isJumping = false;
      }
      
      // Spawn obstacles
      if (state.frameCount % 80 === 0) {
        const types: Obstacle['type'][] = ['cactus', 'rock', 'bird'];
        const type = types[Math.floor(Math.random() * 3)];
        const h = type === 'bird' ? 30 : type === 'cactus' ? 45 : 35;
        state.obstacles.push({
          x: rect.width,
          y: type === 'bird' ? ground - 100 : ground - h,
          w: type === 'bird' ? 40 : 25,
          h,
          type,
        });
      }
      
      // Spawn coins
      if (state.frameCount % 50 === 0 && Math.random() > 0.4) {
        state.coins.push({
          x: rect.width,
          y: ground - 80 - Math.random() * 60,
          collected: false,
        });
      }
      
      // Move obstacles
      state.speed = 5 + Math.floor(state.frameCount / 600);
      for (const obs of state.obstacles) {
        obs.x -= state.speed;
      }
      
      // Move coins
      for (const coin of state.coins) {
        if (!coin.collected) coin.x -= state.speed;
      }
      
      // Collision detection
      const playerRect = {
        x: state.playerX,
        y: state.playerY,
        w: state.playerW - 10,
        h: state.playerH - 10,
      };
      
      for (const obs of state.obstacles) {
        const obsRect = { x: obs.x, y: obs.y, w: obs.w - 6, h: obs.h - 6 };
        if (
          playerRect.x < obsRect.x + obsRect.w &&
          playerRect.x + playerRect.w > obsRect.x &&
          playerRect.y < obsRect.y + obsRect.h &&
          playerRect.y + playerRect.h > obsRect.y
        ) {
          // Game over
          setGameState('gameover');
          if (state.score > highScore) {
            setHighScore(state.score);
            localStorage.setItem('pixelKnightHighScore', String(state.score));
          }
          return;
        }
      }
      
      // Coin collection
      for (const coin of state.coins) {
        if (coin.collected) continue;
        const coinRect = { x: coin.x, y: coin.y, w: 20, h: 20 };
        if (
          playerRect.x < coinRect.x + coinRect.w &&
          playerRect.x + playerRect.w > coinRect.x &&
          playerRect.y < coinRect.y + coinRect.h &&
          playerRect.y + playerRect.h > coinRect.y
        ) {
          coin.collected = true;
          state.score += 10;
          setScore(state.score);
        }
      }
      
      // Clean up
      state.obstacles = state.obstacles.filter(o => o.x > -100);
      state.coins = state.coins.filter(c => c.x > -50);
      
      // Update score
      if (state.frameCount % 10 === 0) {
        state.score += 1;
        setScore(state.score);
      }
      
      animId = requestAnimationFrame(update);
    }
    
    function draw() {
      if (!ctx || !canvas) return;
      const w = rect.width;
      const h = rect.height;
      
      // Background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#1a1a2e');
      bgGrad.addColorStop(0.7, '#16213e');
      bgGrad.addColorStop(1, '#0f3460');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      
      // Stars
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 30; i++) {
        const sx = (i * 137 + 50) % w;
        const sy = (i * 73 + 20) % (h * 0.6);
        ctx.fillRect(sx, sy, 2, 2);
      }
      
      // Ground
      ctx.fillStyle = '#2d5a27';
      ctx.fillRect(0, h - 60, w, 60);
      ctx.fillStyle = '#3d7a37';
      ctx.fillRect(0, h - 60, w, 4);
      
      // Ground details
      ctx.fillStyle = '#1d4a17';
      for (let i = 0; i < 20; i++) {
        const gx = ((state.frameCount * 2 + i * 60) % (w + 100)) - 50;
        ctx.fillRect(gx, h - 50, 30, 3);
      }
      
      // Player (Knight)
      const px = state.playerX;
      const py = state.playerY;
      ctx.save();
      ctx.translate(px + 20, py + 25);
      
      // Body (armor)
      ctx.fillStyle = '#8899aa';
      ctx.fillRect(-15, -10, 30, 30);
      ctx.strokeStyle = '#667788';
      ctx.lineWidth = 2;
      ctx.strokeRect(-15, -10, 30, 30);
      
      // Helmet
      ctx.fillStyle = '#aabbcc';
      ctx.fillRect(-16, -18, 32, 14);
      ctx.strokeStyle = '#667788';
      ctx.strokeRect(-16, -18, 32, 14);
      
      // Visor
      ctx.fillStyle = '#334455';
      ctx.fillRect(-10, -16, 20, 5);
      
      // Sword
      ctx.fillStyle = '#dddddd';
      ctx.fillRect(15, -5, 20, 3);
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(12, -8, 6, 9);
      
      // Shield
      ctx.fillStyle = '#4455aa';
      ctx.beginPath();
      ctx.arc(-18, 0, 12, -Math.PI/2, Math.PI/2);
      ctx.fill();
      ctx.strokeStyle = '#3344aa';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Legs
      const legAnim = state.isJumping ? 0 : Math.sin(state.frameCount * 0.3) * 8;
      ctx.fillStyle = '#667788';
      ctx.fillRect(-8, 20, 8, 12 + legAnim);
      ctx.fillRect(2, 20, 8, 12 - legAnim);
      
      ctx.restore();
      
      // Obstacles
      for (const obs of state.obstacles) {
        if (obs.type === 'cactus') {
          ctx.fillStyle = '#2d8a2d';
          ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
          ctx.fillRect(obs.x - 5, obs.y + 10, 8, 20);
          ctx.fillRect(obs.x + obs.w - 3, obs.y + 5, 8, 25);
        } else if (obs.type === 'rock') {
          ctx.fillStyle = '#888888';
          ctx.beginPath();
          ctx.moveTo(obs.x, obs.y + obs.h);
          ctx.lineTo(obs.x + obs.w * 0.3, obs.y);
          ctx.lineTo(obs.x + obs.w * 0.7, obs.y);
          ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = '#553322';
          ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
          ctx.fillStyle = '#774422';
          ctx.beginPath();
          ctx.arc(obs.x + obs.w/2, obs.y - 5, 10, 0, Math.PI*2);
          ctx.fill();
        }
      }
      
      // Coins
      for (const coin of state.coins) {
        if (coin.collected) continue;
        const shine = Math.sin(state.frameCount * 0.1 + coin.x) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(255, 215, 0, ${shine})`;
        ctx.beginPath();
        ctx.arc(coin.x + 10, coin.y + 10, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff8c00';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('$', coin.x + 10, coin.y + 15);
      }
      
      requestAnimationFrame(draw);
    }
    
    // Start loops
    animId = requestAnimationFrame(update);
    requestAnimationFrame(draw);
    
    return () => cancelAnimationFrame(animId);
  }, [gameState, highScore]);

  const handleJump = useCallback(() => {
    if (gameState === 'menu') {
      setGameState('playing');
      setScore(0);
      stateRef.current.score = 0;
      stateRef.current.obstacles = [];
      stateRef.current.coins = [];
      stateRef.current.frameCount = 0;
      stateRef.current.speed = 5;
      return;
    }
    if (gameState === 'gameover') {
      setGameState('playing');
      setScore(0);
      stateRef.current.score = 0;
      stateRef.current.obstacles = [];
      stateRef.current.coins = [];
      stateRef.current.frameCount = 0;
      stateRef.current.speed = 5;
      stateRef.current.playerY = (canvasRef.current?.getBoundingClientRect().height || 400) - 110;
      stateRef.current.playerVY = 0;
      return;
    }
    if (!stateRef.current.isJumping) {
      stateRef.current.playerVY = stateRef.current.jumpPower;
      stateRef.current.isJumping = true;
    }
  }, [gameState]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        handleJump();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleJump]);

  return (
    <div className="text-center">
      <div className="inline-flex items-center gap-2 mb-3">
        <span className="text-3xl">⚔️</span>
        <h3 className="text-xl font-bold text-white">像素骑士</h3>
      </div>
      <p className="text-dark-400 text-sm mb-4">空格键跳跃，躲避障碍物，收集金币！</p>
      
      <div className="relative inline-block">
        <canvas
          ref={canvasRef}
          className="w-full max-w-[600px] h-[350px] bg-dark-900 rounded-xl border border-dark-700 cursor-pointer"
          onClick={handleJump}
        />
        
        {/* HUD */}
        <div className="absolute top-3 left-3 right-3 flex justify-between text-sm font-mono pointer-events-none">
          <span className="text-white">💰 {score}</span>
          <span className="text-yellow-400">🏆 {highScore}</span>
        </div>
        
        {gameState === 'menu' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl">
            <div className="text-center">
              <p className="text-white text-2xl font-bold mb-2">⚔️ 像素骑士</p>
              <p className="text-dark-300 text-sm mb-4">点击或按空格键开始</p>
            </div>
          </div>
        )}
        
        {gameState === 'gameover' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-xl">
            <div className="text-center">
              <p className="text-red-400 text-2xl font-bold mb-2">游戏结束</p>
              <p className="text-white text-lg mb-1">得分: {score}</p>
              {score >= highScore && score > 0 && (
                <p className="text-yellow-400 text-sm mb-3">🎉 新纪录！</p>
              )}
              <p className="text-dark-300 text-sm">点击或按空格键重新开始</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PixelKnightGame;
