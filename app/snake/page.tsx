'use client';

import NextImage from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 25;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 3;
const MIN_SPEED = 60;
const NORMAL_POINTS = 10;
const BONUS_POINTS = 50;
const BONUS_CHANCE = 0.3;

interface Position {
  x: number;
  y: number;
}

interface Food {
  position: Position;
  isBonus: boolean;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Food>({ position: { x: 15, y: 15 }, isBonus: false });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('snakeHighScore');
      return stored ? parseInt(stored, 10) : 0;
    }
    return 0;
  });
  const [isPaused, setIsPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [bonusAnimation, setBonusAnimation] = useState<{ x: number; y: number; text: string } | null>(null);

  const directionRef = useRef(direction);
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const gameOverRef = useRef(gameOver);
  const isPausedRef = useRef(isPaused);
  const speedRef = useRef(speed);
  const logoRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { foodRef.current = food; }, [food]);
  useEffect(() => { gameOverRef.current = gameOver; }, [gameOver]);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);
  useEffect(() => { speedRef.current = speed; }, [speed]);

  useEffect(() => {
    const img = new Image();
    img.src = '/granolaaa2.png';
    img.onload = () => { logoRef.current = img; };
  }, []);

  const generateFood = useCallback((currentSnake: Position[]): Food => {
    let newPos: Position;
    do {
      newPos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some(seg => seg.x === newPos.x && seg.y === newPos.y));

    return {
      position: newPos,
      isBonus: Math.random() < BONUS_CHANCE,
    };
  }, []);

  const resetGame = useCallback(() => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    setDirection('RIGHT');
    setFood(generateFood(initialSnake));
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
    setGameStarted(true);
    setBonusAnimation(null);
  }, [generateFood]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    const currentSnake = snakeRef.current;
    currentSnake.forEach((segment, index) => {
      const x = segment.x * CELL_SIZE;
      const y = segment.y * CELL_SIZE;
      const radius = 4;

      if (index === 0) {
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2, radius);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        const eyeSize = 3;
        const dir = directionRef.current;
        let eye1x: number, eye1y: number, eye2x: number, eye2y: number;
        if (dir === 'RIGHT') {
          eye1x = x + CELL_SIZE - 7; eye1y = y + 6;
          eye2x = x + CELL_SIZE - 7; eye2y = y + CELL_SIZE - 9;
        } else if (dir === 'LEFT') {
          eye1x = x + 4; eye1y = y + 6;
          eye2x = x + 4; eye2y = y + CELL_SIZE - 9;
        } else if (dir === 'UP') {
          eye1x = x + 6; eye1y = y + 4;
          eye2x = x + CELL_SIZE - 9; eye2y = y + 4;
        } else {
          eye1x = x + 6; eye1y = y + CELL_SIZE - 7;
          eye2x = x + CELL_SIZE - 9; eye2y = y + CELL_SIZE - 7;
        }
        ctx.beginPath();
        ctx.arc(eye1x, eye1y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eye2x, eye2y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const brightness = Math.max(40, 80 - index * 3);
        ctx.fillStyle = `hsl(240, 5%, ${brightness}%)`;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4, radius);
        ctx.fill();
      }
    });

    const currentFood = foodRef.current;
    const fx = currentFood.position.x * CELL_SIZE;
    const fy = currentFood.position.y * CELL_SIZE;

    if (logoRef.current) {
      const padding = currentFood.isBonus ? -2 : 2;
      ctx.save();
      if (currentFood.isBonus) {
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 12;
        const pulse = 1 + 0.1 * Math.sin(Date.now() / 200);
        const cx = fx + CELL_SIZE / 2;
        const cy = fy + CELL_SIZE / 2;
        ctx.translate(cx, cy);
        ctx.scale(pulse, pulse);
        ctx.translate(-cx, -cy);
      }
      ctx.drawImage(
        logoRef.current,
        fx + padding,
        fy + padding,
        CELL_SIZE - padding * 2,
        CELL_SIZE - padding * 2
      );
      ctx.restore();

      if (currentFood.isBonus) {
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BONUS', fx + CELL_SIZE / 2, fy - 2);
      }
    } else {
      ctx.fillStyle = currentFood.isBonus ? '#f59e0b' : '#22c55e';
      ctx.beginPath();
      ctx.arc(fx + CELL_SIZE / 2, fy + CELL_SIZE / 2, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    let timeoutId: NodeJS.Timeout;

    const gameLoop = () => {
      if (gameOverRef.current || isPausedRef.current) return;

      const currentSnake = [...snakeRef.current];
      const head = { ...currentSnake[0] };
      const dir = directionRef.current;

      if (dir === 'UP') head.y -= 1;
      else if (dir === 'DOWN') head.y += 1;
      else if (dir === 'LEFT') head.x -= 1;
      else if (dir === 'RIGHT') head.x += 1;

      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        return;
      }

      if (currentSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
        setGameOver(true);
        return;
      }

      const newSnake = [head, ...currentSnake];
      const currentFood = foodRef.current;

      if (head.x === currentFood.position.x && head.y === currentFood.position.y) {
        const points = currentFood.isBonus ? BONUS_POINTS : NORMAL_POINTS;

        if (currentFood.isBonus) {
          setBonusAnimation({
            x: head.x * CELL_SIZE + CELL_SIZE / 2,
            y: head.y * CELL_SIZE,
            text: `+${BONUS_POINTS}`,
          });
          setTimeout(() => setBonusAnimation(null), 800);
        }

        setScore(prev => {
          const newScore = prev + points;
          const stored = localStorage.getItem('snakeHighScore');
          const currentHigh = stored ? parseInt(stored, 10) : 0;
          if (newScore > currentHigh) {
            localStorage.setItem('snakeHighScore', newScore.toString());
            setHighScore(newScore);
          }
          return newScore;
        });

        setFood(generateFood(newSnake));
        setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
      } else {
        newSnake.pop();
      }

      setSnake(newSnake);
      draw();

      timeoutId = setTimeout(gameLoop, speedRef.current);
    };

    draw();
    timeoutId = setTimeout(gameLoop, speedRef.current);

    return () => clearTimeout(timeoutId);
  }, [gameStarted, gameOver, isPaused, draw, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        if (gameOver) {
          resetGame();
        } else if (gameStarted) {
          setIsPaused(prev => !prev);
        } else {
          resetGame();
        }
        return;
      }

      if (!gameStarted || gameOver || isPaused) return;

      const dir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          if (dir !== 'DOWN') setDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          if (dir !== 'UP') setDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          if (dir !== 'RIGHT') setDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          if (dir !== 'LEFT') setDirection('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver, isPaused, resetGame]);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      draw();
    }
  }, [snake, food, gameStarted, gameOver, draw]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white font-sans">
      <div className="mb-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
          Granola Snake
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Eat the Granola logos for points — bonus logos give {BONUS_POINTS} pts!
        </p>
      </div>

      <div className="mb-4 flex items-center gap-8">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Score</p>
          <p className="text-2xl font-bold text-zinc-900">{score}</p>
        </div>
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">High Score</p>
          <p className="text-2xl font-bold text-amber-500">{highScore}</p>
        </div>
      </div>

      <div className="relative rounded-xl border border-zinc-200 shadow-lg overflow-hidden">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="block"
        />

        {bonusAnimation && (
          <div
            className="pointer-events-none absolute animate-bounce text-lg font-bold text-amber-500"
            style={{
              left: bonusAnimation.x,
              top: bonusAnimation.y,
              transform: 'translate(-50%, -100%)',
            }}
          >
            {bonusAnimation.text}
          </div>
        )}

        {!gameStarted && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm">
            <div className="mb-4">
              <NextImage src="/granolaaa2.png" alt="Granola" width={64} height={64} className="h-16 w-16 object-contain" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-zinc-900">Ready to Play?</h2>
            <p className="mb-6 text-sm text-zinc-500">Collect Granola logos to score points</p>
            <button
              onClick={resetGame}
              className="rounded-xl bg-zinc-900 px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-zinc-800 hover:shadow-xl active:scale-95"
            >
              Start Game
            </button>
            <p className="mt-3 text-xs text-zinc-400">or press Space</p>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm">
            <h2 className="mb-2 text-3xl font-bold text-zinc-900">Game Over</h2>
            <p className="mb-1 text-lg text-zinc-700">Score: <span className="font-bold">{score}</span></p>
            {score >= highScore && score > 0 && (
              <p className="mb-4 text-sm font-semibold text-amber-500">New High Score!</p>
            )}
            <button
              onClick={resetGame}
              className="rounded-xl bg-zinc-900 px-8 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-zinc-800 hover:shadow-xl active:scale-95"
            >
              Play Again
            </button>
            <p className="mt-3 text-xs text-zinc-400">or press Space</p>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-zinc-900">Paused</h2>
            <p className="mt-2 text-sm text-zinc-500">Press Space to resume</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col items-center gap-2 text-xs text-zinc-400">
        <div className="flex items-center gap-4">
          <span>Arrow keys or WASD to move</span>
          <span>Space to pause</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm bg-zinc-800" /> Normal: {NORMAL_POINTS} pts
          <span className="ml-2 inline-block h-3 w-3 rounded-sm bg-amber-500" /> Bonus: {BONUS_POINTS} pts
        </div>
      </div>

      <div className="mt-6">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
