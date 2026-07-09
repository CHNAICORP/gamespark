import { useEffect, useRef, useState, useCallback } from 'react';
import PixelKnightGame from '../components/PixelKnightGame';
import BubbleDragonGame from '../components/BubbleDragonGame';

// ============================================================
// 🎮 星际猎手 — 由 AI Agent 全自动开发的 Demo 小游戏
// ============================================================

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  brightness: number;
}

interface Bullet {
  x: number;
  y: number;
  speed: number;
  width: number;
  height: number;
}

interface Enemy {
  x: number;
  y: number;
  size: number;
  speed: number;
  health: number;
  maxHealth: number;
  color: string;
  points: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface PowerUp {
  x: number;
  y: number;
  type: 'shield' | 'rapid' | 'heal';
  size: number;
  speed: number;
}

const GAME_WIDTH = 480;
const GAME_HEIGHT = 720;
const PLAYER_SIZE = 28;
const PLAYER_SPEED = 6;
const BULLET_SPEED = 10;
const ENEMY_BASE_SPEED = 1.8;
const PARTICLE_COUNT = 12;

export default function GameDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return Number(localStorage.getItem('gamedemo_highscore') || '0');
  });
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [level, setLevel] = useState(1);
  const [currentGame, setCurrentGame] = useState<'starhunter' | 'pixelknight' | 'bubbledragon'>('starhunter');
  const currentGameRef = useRef<'starhunter' | 'pixelknight' | 'bubbledragon'>(currentGame);
  useEffect(() => {
    currentGameRef.current = currentGame;
  }, [currentGame]);

  // Game refs
  const stateRef = useRef({
    playerX: GAME_WIDTH / 2,
    playerY: GAME_HEIGHT - 80,
    stars: [] as Star[],
    bullets: [] as Bullet[],
    enemies: [] as Enemy[],
    particles: [] as Particle[],
    powerUps: [] as PowerUp[],
    keys: {} as Record<string, boolean>,
    lastShot: 0,
    shootCooldown: 280,
    invincibleUntil: 0,
    enemySpawnTimer: 0,
    powerUpTimer: 0,
    shakeTimer: 0,
    shakeIntensity: 0,
    frameCount: 0,
  });

  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const gameStateRef = useRef<'menu' | 'playing' | 'gameover'>('menu');

  const resetGame = useCallback(() => {
    const s = stateRef.current;
    s.playerX = GAME_WIDTH / 2;
    s.playerY = GAME_HEIGHT - 80;
    s.bullets = [];
    s.enemies = [];
    s.particles = [];
    s.powerUps = [];
    s.lastShot = 0;
    s.invincibleUntil = 0;
    s.enemySpawnTimer = 0;
    s.powerUpTimer = 0;
    s.shakeTimer = 0;
    s.shakeIntensity = 0;
    scoreRef.current = 0;
    livesRef.current = 3;
    levelRef.current = 1;
    setScore(0);
    setLives(3);
    setLevel(1);
  }, []);

  const spawnExplosion = useCallback((x: number, y: number, color: string, count: number = PARTICLE_COUNT) => {
    const s = stateRef.current;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 1.5 + Math.random() * 3.5;
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 20 + Math.random() * 25,
        maxLife: 45,
        color,
        size: 1.5 + Math.random() * 3,
      });
    }
  }, []);

  const spawnEnemy = useCallback(() => {
    const s = stateRef.current;
    const lvl = levelRef.current;
    const types = [
      { size: 16, health: 1, color: '#ef4444', points: 100, speedMul: 1.0 },
      { size: 22, health: 2, color: '#f97316', points: 250, speedMul: 0.7 },
      { size: 30, health: 4, color: '#e11d48', points: 500, speedMul: 0.45 },
    ];
    // Unlock tougher enemies at higher levels
    const maxType = lvl >= 5 ? 3 : lvl >= 3 ? 2 : 1;
    const type = types[Math.floor(Math.random() * maxType)];
    const x = type.size + Math.random() * (GAME_WIDTH - type.size * 2);
    s.enemies.push({
      x,
      y: -type.size - Math.random() * 60,
      size: type.size,
      speed: ENEMY_BASE_SPEED * type.speedMul * (1 + lvl * 0.08),
      health: type.health,
      maxHealth: type.health,
      color: type.color,
      points: type.points,
    });
  }, []);

  // Generate star field
  useEffect(() => {
    const stars: Star[] = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * GAME_HEIGHT,
        size: 0.5 + Math.random() * 1.8,
        speed: 0.3 + Math.random() * 1.5,
        brightness: 0.3 + Math.random() * 0.7,
      });
    }
    stateRef.current.stars = stars;
  }, []);

  // Keyboard (only for Star Hunter)
  useEffect(() => {
    if (currentGame !== 'starhunter') {
      stateRef.current.keys = {};
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key.toLowerCase()] = true;
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      stateRef.current.keys = {};
    };
  }, [currentGame]);

  const update = useCallback(() => {
    const s = stateRef.current;
    const gs = gameStateRef.current;

    // Do not run update for Star Hunter if a different game is selected
    if (currentGameRef.current !== 'starhunter') return;

    if (gs !== 'playing') {
      // Still animate stars
      for (const star of s.stars) {
        star.y += star.speed;
        if (star.y > GAME_HEIGHT) {
          star.y = -5;
          star.x = Math.random() * GAME_WIDTH;
        }
      }
      return;
    }

    s.frameCount++;

    // Movement
    const keys = s.keys;
    let dx = 0;
    let dy = 0;
    if (keys['a'] || keys['arrowleft']) dx -= 1;
    if (keys['d'] || keys['arrowright']) dx += 1;
    if (keys['w'] || keys['arrowup']) dy -= 1;
    if (keys['s'] || keys['arrowdown']) dy += 1;

    // Normalize diagonal
    if (dx !== 0 && dy !== 0) {
      dx *= 0.707;
      dy *= 0.707;
    }

    s.playerX += dx * PLAYER_SPEED;
    s.playerY += dy * PLAYER_SPEED;

    // Clamp player
    s.playerX = Math.max(PLAYER_SIZE, Math.min(GAME_WIDTH - PLAYER_SIZE, s.playerX));
    s.playerY = Math.max(40, Math.min(GAME_HEIGHT - 20, s.playerY));

    // Shooting
    const now = performance.now();
    if ((keys[' '] || keys['j'] || keys['f']) && now - s.lastShot > s.shootCooldown) {
      s.lastShot = now;
      s.bullets.push({
        x: s.playerX - 1.5,
        y: s.playerY - PLAYER_SIZE,
        speed: BULLET_SPEED,
        width: 3,
        height: 14,
      });
      // Rapid fire power-up shoots double
      if (s.shootCooldown < 200) {
        s.bullets.push({
          x: s.playerX - 1.5,
          y: s.playerY - PLAYER_SIZE - 6,
          speed: BULLET_SPEED,
          width: 3,
          height: 14,
        });
      }
    }

    // Move bullets
    for (let i = s.bullets.length - 1; i >= 0; i--) {
      s.bullets[i].y -= s.bullets[i].speed;
      if (s.bullets[i].y < -20) {
        s.bullets.splice(i, 1);
      }
    }

    // Enemy spawn
    s.enemySpawnTimer--;
    if (s.enemySpawnTimer <= 0) {
      spawnEnemy();
      s.enemySpawnTimer = Math.max(20, 55 - levelRef.current * 3) + Math.floor(Math.random() * 25);
    }

    // Move enemies
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const e = s.enemies[i];
      e.y += e.speed;
      // Slight horizontal wobble
      e.x += Math.sin(s.frameCount * 0.03 + i) * 0.4;

      // Check if enemy passes bottom
      if (e.y > GAME_HEIGHT + e.size + 20) {
        s.enemies.splice(i, 1);
        // Lose a life if enemy escapes
        if (now > s.invincibleUntil) {
          livesRef.current--;
          setLives(livesRef.current);
          s.invincibleUntil = now + 1500;
          s.shakeTimer = 12;
          s.shakeIntensity = 6;
          spawnExplosion(s.playerX, s.playerY, '#ff4444', 20);
          if (livesRef.current <= 0) {
            gameStateRef.current = 'gameover';
            setGameState('gameover');
            const finalScore = scoreRef.current;
            if (finalScore > Number(localStorage.getItem('gamedemo_highscore') || '0')) {
              localStorage.setItem('gamedemo_highscore', String(finalScore));
              setHighScore(finalScore);
            }
            return;
          }
        }
      }
    }

    // Collision: bullets vs enemies
    for (let bi = s.bullets.length - 1; bi >= 0; bi--) {
      const b = s.bullets[bi];
      let bulletRemoved = false;
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const e = s.enemies[ei];
        const dxB = b.x - e.x;
        const dyB = b.y - e.y;
        const dist = Math.sqrt(dxB * dxB + dyB * dyB);
        if (dist < e.size + 4) {
          e.health--;
          s.bullets.splice(bi, 1);
          bulletRemoved = true;
          if (e.health <= 0) {
            // Enemy destroyed
            scoreRef.current += e.points;
            setScore(scoreRef.current);
            spawnExplosion(e.x, e.y, e.color);
            s.enemies.splice(ei, 1);

            // Level up every 1500 points
            const newLevel = Math.floor(scoreRef.current / 1500) + 1;
            if (newLevel !== levelRef.current) {
              levelRef.current = newLevel;
              setLevel(newLevel);
              spawnExplosion(s.playerX, s.playerY, '#6366f1', 30);
            }
          } else {
            // Hit flash
            spawnExplosion(b.x, b.y, '#ffffff', 4);
          }
          break;
        }
      }
      if (bulletRemoved) continue;
    }

    // Collision: player vs enemies
    if (now > s.invincibleUntil) {
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const e = s.enemies[ei];
        const dxP = s.playerX - e.x;
        const dyP = s.playerY - e.y;
        const dist = Math.sqrt(dxP * dxP + dyP * dyP);
        if (dist < PLAYER_SIZE + e.size - 4) {
          // Player hit
          s.enemies.splice(ei, 1);
          spawnExplosion(e.x, e.y, e.color);
          spawnExplosion(s.playerX, s.playerY, '#ff4444', 25);
          livesRef.current--;
          setLives(livesRef.current);
          s.invincibleUntil = now + 2000;
          s.shakeTimer = 15;
          s.shakeIntensity = 8;
          if (livesRef.current <= 0) {
            gameStateRef.current = 'gameover';
            setGameState('gameover');
            const finalScore = scoreRef.current;
            if (finalScore > Number(localStorage.getItem('gamedemo_highscore') || '0')) {
              localStorage.setItem('gamedemo_highscore', String(finalScore));
              setHighScore(finalScore);
            }
            return;
          }
          break;
        }
      }
    }

    // Power-ups
    s.powerUpTimer--;
    if (s.powerUpTimer <= 0) {
      s.powerUpTimer = 300 + Math.floor(Math.random() * 400);
      const types: PowerUp['type'][] = ['shield', 'rapid', 'heal'];
      const type = types[Math.floor(Math.random() * types.length)];
      s.powerUps.push({
        x: 30 + Math.random() * (GAME_WIDTH - 60),
        y: -20,
        type,
        size: 14,
        speed: 2,
      });
    }

    for (let i = s.powerUps.length - 1; i >= 0; i--) {
      const p = s.powerUps[i];
      p.y += p.speed;
      // Bounce horizontally
      p.x += Math.sin(s.frameCount * 0.05 + i) * 0.6;

      const dxP = s.playerX - p.x;
      const dyP = s.playerY - p.y;
      const dist = Math.sqrt(dxP * dxP + dyP * dyP);
      if (dist < PLAYER_SIZE + p.size) {
        // Collect
        if (p.type === 'shield') {
          s.invincibleUntil = Math.max(s.invincibleUntil, now + 5000);
        } else if (p.type === 'rapid') {
          s.shootCooldown = 120;
          setTimeout(() => { s.shootCooldown = 280; }, 6000);
        } else if (p.type === 'heal') {
          if (livesRef.current < 5) {
            livesRef.current++;
            setLives(livesRef.current);
          }
        }
        spawnExplosion(p.x, p.y, p.type === 'shield' ? '#6366f1' : p.type === 'rapid' ? '#fbbf24' : '#22c55e', 10);
        s.powerUps.splice(i, 1);
        continue;
      }
      if (p.y > GAME_HEIGHT + 30) {
        s.powerUps.splice(i, 1);
      }
    }

    // Particles
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) {
        s.particles.splice(i, 1);
      }
    }

    // Screen shake
    if (s.shakeTimer > 0) s.shakeTimer--;

    // Stars
    for (const star of s.stars) {
      star.y += star.speed;
      if (star.y > GAME_HEIGHT) {
        star.y = -5;
        star.x = Math.random() * GAME_WIDTH;
      }
    }
  }, [spawnEnemy, spawnExplosion]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const s = stateRef.current;
    const gs = gameStateRef.current;

    // Clear
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Screen shake offset
    let shakeX = 0;
    let shakeY = 0;
    if (s.shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * s.shakeIntensity * (s.shakeTimer / 15);
      shakeY = (Math.random() - 0.5) * s.shakeIntensity * (s.shakeTimer / 15);
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Stars
    for (const star of s.stars) {
      ctx.fillStyle = `rgba(255,255,255,${star.brightness})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }

    if (gs === 'menu') {
      drawMenu(ctx);
    } else if (gs === 'playing' || gs === 'gameover') {
      // Particles
      for (const p of s.particles) {
        const alpha = p.life / p.maxLife;
        ctx.fillStyle = p.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
        if (p.color.startsWith('#')) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Power-ups
      for (const p of s.powerUps) {
        const t = performance.now() * 0.004;
        const glow = 0.5 + Math.sin(t) * 0.3;
        ctx.save();
        ctx.translate(p.x, p.y);

        // Glow
        ctx.shadowColor = p.type === 'shield' ? '#6366f1' : p.type === 'rapid' ? '#fbbf24' : '#22c55e';
        ctx.shadowBlur = 12;

        const icon = p.type === 'shield' ? '🛡️' : p.type === 'rapid' ? '⚡' : '❤️';
        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, 0, 0);

        ctx.restore();

        // Bounding circle (subtle)
        ctx.strokeStyle = p.type === 'shield' ? 'rgba(99,102,241,0.4)' : p.type === 'rapid' ? 'rgba(251,191,36,0.4)' : 'rgba(34,197,94,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Enemies
      for (const e of s.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);

        // Glow
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 10;

        // Body
        const gradient = ctx.createRadialGradient(0, 0, e.size * 0.2, 0, 0, e.size);
        gradient.addColorStop(0, e.color);
        gradient.addColorStop(1, 'rgba(0,0,0,0.3)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        // Diamond shape
        ctx.moveTo(0, -e.size);
        ctx.lineTo(e.size * 0.7, 0);
        ctx.lineTo(0, e.size * 0.6);
        ctx.lineTo(-e.size * 0.7, 0);
        ctx.closePath();
        ctx.fill();

        // Health bar for multi-hit enemies
        if (e.maxHealth > 1) {
          const barW = e.size * 1.6;
          const barH = 3;
          const barY = -e.size - 10;
          ctx.fillStyle = 'rgba(0,0,0,0.5)';
          ctx.fillRect(-barW / 2, barY, barW, barH);
          ctx.fillStyle = e.health > 1 ? '#fbbf24' : '#ef4444';
          ctx.fillRect(-barW / 2, barY, barW * (e.health / e.maxHealth), barH);
        }

        ctx.restore();
      }

      // Bullets
      for (const b of s.bullets) {
        ctx.fillStyle = '#6366f1';
        ctx.shadowColor = '#818cf8';
        ctx.shadowBlur = 8;
        ctx.fillRect(b.x - b.width / 2, b.y - b.height / 2, b.width, b.height);
        // Bright core
        ctx.fillStyle = '#c7d2fe';
        ctx.fillRect(b.x - 0.8, b.y - b.height / 2, 1.6, b.height);
      }
      ctx.shadowBlur = 0;

      // Player
      const now = performance.now();
      const invincible = now < s.invincibleUntil;
      const blink = !invincible || Math.floor(now / 80) % 2 === 0;

      if (blink) {
        ctx.save();
        ctx.translate(s.playerX, s.playerY);

        // Engine glow
        ctx.shadowColor = '#6366f1';
        ctx.shadowBlur = 16;

        // Ship body
        ctx.fillStyle = '#6366f1';
        ctx.beginPath();
        ctx.moveTo(0, -PLAYER_SIZE);
        ctx.lineTo(PLAYER_SIZE * 0.7, PLAYER_SIZE * 0.5);
        ctx.lineTo(PLAYER_SIZE * 0.2, PLAYER_SIZE * 0.2);
        ctx.lineTo(0, PLAYER_SIZE * 0.8);
        ctx.lineTo(-PLAYER_SIZE * 0.2, PLAYER_SIZE * 0.2);
        ctx.lineTo(-PLAYER_SIZE * 0.7, PLAYER_SIZE * 0.5);
        ctx.closePath();
        ctx.fill();

        // Cockpit
        ctx.fillStyle = '#c7d2fe';
        ctx.beginPath();
        ctx.arc(0, -4, PLAYER_SIZE * 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Engine flames
        const flameH = 8 + Math.random() * 6;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-5, PLAYER_SIZE * 0.4);
        ctx.lineTo(0, PLAYER_SIZE * 0.4 + flameH);
        ctx.lineTo(5, PLAYER_SIZE * 0.4);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-3, PLAYER_SIZE * 0.4);
        ctx.lineTo(0, PLAYER_SIZE * 0.4 + flameH * 0.6);
        ctx.lineTo(3, PLAYER_SIZE * 0.4);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      // Game Over overlay
      if (gs === 'gameover') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40);

        ctx.font = '18px Inter, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`最终得分: ${scoreRef.current}`, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 10);

        if (scoreRef.current >= highScore && scoreRef.current > 0) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 16px Inter, sans-serif';
          ctx.fillText('🏆 新最高分!', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40);
        }

        ctx.fillStyle = '#6366f1';
        ctx.font = '16px Inter, sans-serif';
        ctx.fillText('按 ENTER 或点击重新开始', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 75);
      }
    }

    ctx.restore();
  }, [highScore]);

  const drawMenu = (ctx: CanvasRenderingContext2D) => {
    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌌 星际猎手', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px Inter, sans-serif';
    ctx.fillText('消灭所有入侵的敌人!', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);

    // Controls
    const controls = [
      '🎮 WASD / 方向键 — 移动飞船',
      '🔫 空格键 / J — 发射激光',
      '💊 收集道具获得增益',
    ];
    ctx.font = '13px Inter, sans-serif';
    controls.forEach((text, i) => {
      ctx.fillStyle = '#64748b';
      ctx.fillText(text, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 25 + i * 24);
    });

    // Start button (visual)
    const btnY = GAME_HEIGHT / 2 + 115;
    ctx.fillStyle = '#6366f1';
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 2;
    const btnW = 180;
    const btnH = 44;
    const btnX = GAME_WIDTH / 2 - btnW / 2;
    const btnYBg = btnY - btnH / 2;
    roundRect(ctx, btnX, btnYBg, btnW, btnH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillText('🚀 开始游戏', GAME_WIDTH / 2, btnY + 5);

    // High score
    if (highScore > 0) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '13px Inter, sans-serif';
      ctx.fillText(`🏆 最高分: ${highScore}`, GAME_WIDTH / 2, btnY + 50);
    }

    // AI Agent badge
    ctx.fillStyle = 'rgba(99, 102, 241, 0.15)';
    const badgeW = 190;
    const badgeH = 30;
    const badgeX = GAME_WIDTH / 2 - badgeW / 2;
    const badgeY = GAME_HEIGHT - 55;
    roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText('🤖 由 AI Agent 全自动开发', GAME_WIDTH / 2, badgeY + 20);
  };

  const startGame = useCallback(() => {
    resetGame();
    gameStateRef.current = 'playing';
    setGameState('playing');
    stateRef.current.enemySpawnTimer = 30;
  }, [resetGame]);

  const handleCanvasClick = useCallback(() => {
    if (gameStateRef.current === 'menu') {
      startGame();
    } else if (gameStateRef.current === 'gameover') {
      startGame();
    }
  }, [startGame]);

  // Key handler for restart
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (currentGameRef.current !== 'starhunter') return;
        if (gameStateRef.current === 'menu' || gameStateRef.current === 'gameover') {
          startGame();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [startGame]);

  // Game loop
  useEffect(() => {
    let animId: number;
    const loop = () => {
      update();
      draw();
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [update, draw]);

  // Sync refs for draw
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    livesRef.current = lives;
  }, [lives]);
  useEffect(() => {
    levelRef.current = level;
  }, [level]);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  return (
    <div className="min-h-screen bg-dark-950 pt-20 pb-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="text-3xl">🕹️</span>
            <h1 className="text-3xl font-bold text-white">Demo 小游戏</h1>
          </div>
          <p className="text-dark-400 text-sm max-w-md mx-auto">
            一个 AI Agent 全自动开发的小游戏合集，包含多款不同类型的游戏，
            全部由 AI 自主编写，无需手写一行代码。
          </p>

          {/* AI Agent Badge */}
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/30 rounded-full">
            <span className="text-lg">🤖</span>
            <span className="text-primary-300 text-sm font-semibold">由 AI Agent 全自动开发</span>
            <span className="text-primary-500 text-xs bg-primary-500/20 px-2 py-0.5 rounded-full">v1.0</span>
          </div>
        </div>

        {/* Game Tab Bar */}
        <div className="flex justify-center gap-2 mb-6">
          <button
            onClick={() => setCurrentGame('starhunter')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              currentGame === 'starhunter'
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                : 'bg-dark-800 text-dark-300 hover:text-white hover:bg-dark-700 border border-dark-700'
            }`}
          >
            🚀 星际猎手
          </button>
          <button
            onClick={() => setCurrentGame('pixelknight')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              currentGame === 'pixelknight'
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                : 'bg-dark-800 text-dark-300 hover:text-white hover:bg-dark-700 border border-dark-700'
            }`}
          >
            ⚔️ 像素骑士
          </button>
          <button
            onClick={() => setCurrentGame('bubbledragon')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              currentGame === 'bubbledragon'
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                : 'bg-dark-800 text-dark-300 hover:text-white hover:bg-dark-700 border border-dark-700'
            }`}
          >
            🐉 泡泡龙
          </button>
        </div>

        {/* Star Hunter Game */}
        {currentGame === 'starhunter' && (
          <>
        {/* Game Canvas */}
        <div className="flex justify-center">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-primary-500/10 border border-dark-700/50">
            <canvas
              ref={canvasRef}
              width={GAME_WIDTH}
              height={GAME_HEIGHT}
              onClick={handleCanvasClick}
              className="block cursor-pointer"
              style={{ maxWidth: '100%', height: 'auto' }}
            />

            {/* HUD overlay */}
            {gameState === 'playing' && (
              <div className="absolute top-0 left-0 right-0 flex justify-between items-start p-4 pointer-events-none">
                <div className="flex items-center gap-3">
                  <div className="bg-dark-950/80 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-dark-700/50">
                    <span className="text-primary-400 text-sm font-semibold">⭐ {score}</span>
                  </div>
                  <div className="bg-dark-950/80 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-dark-700/50">
                    <span className="text-amber-400 text-sm font-semibold">📊 Lv.{level}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-dark-950/80 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-dark-700/50">
                  {Array.from({ length: lives }).map((_, i) => (
                    <span key={i} className="text-red-400 text-sm">❤️</span>
                  ))}
                </div>
              </div>
            )}

            {/* High score on menu */}
            {gameState === 'menu' && highScore > 0 && (
              <div className="absolute top-4 right-4 bg-dark-950/80 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-dark-700/50 pointer-events-none">
                <span className="text-amber-400 text-xs font-semibold">🏆 最高分: {highScore}</span>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto">
          <div className="glass-card p-4 text-center">
            <span className="text-2xl">🎮</span>
            <p className="text-dark-300 text-xs mt-2">WASD / 方向键<br/>移动飞船</p>
          </div>
          <div className="glass-card p-4 text-center">
            <span className="text-2xl">🔫</span>
            <p className="text-dark-300 text-xs mt-2">空格键 / J<br/>发射激光</p>
          </div>
          <div className="glass-card p-4 text-center">
            <span className="text-2xl">💊</span>
            <p className="text-dark-300 text-xs mt-2">收集道具<br/>🛡️护盾 ⚡速射 ❤️回血</p>
          </div>
        </div>

        {/* Tech note */}
        <div className="mt-8 text-center">
          <div className="inline-block bg-dark-900/60 border border-dark-700/50 rounded-xl px-5 py-3">
            <p className="text-dark-400 text-xs leading-relaxed">
              <span className="text-primary-400 font-semibold">💡 技术说明：</span>
              此游戏由 AI Agent 在分析项目结构后，<br className="sm:hidden" />
              自主编写了完整的 React 组件 + Canvas 2D 渲染引擎，<br />
              包括碰撞检测、粒子特效、道具系统和难度递增逻辑。
            </p>
          </div>
        </div>
          </>
        )}

        {/* Pixel Knight Game */}
        {currentGame === 'pixelknight' && <PixelKnightGame />}

        {/* Bubble Dragon Game */}
        {currentGame === 'bubbledragon' && <BubbleDragonGame />}

      </div>
    </div>
  );
}

// Helper: rounded rectangle
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
