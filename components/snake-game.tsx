"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT"
type Position = { x: number; y: number }

interface Fruit {
  position: Position
  type: FruitType
}

type FruitType = "apple" | "banana" | "strawberry" | "mango" | "watermelon"

const FRUITS: { type: FruitType; emoji: string; points: number; color: string }[] = [
  { type: "apple", emoji: "🍎", points: 10, color: "#ef4444" },
  { type: "banana", emoji: "🍌", points: 15, color: "#facc15" },
  { type: "strawberry", emoji: "🍓", points: 20, color: "#f43f5e" },
  { type: "mango", emoji: "🥭", points: 25, color: "#f97316" },
  { type: "watermelon", emoji: "🍉", points: 30, color: "#22c55e" },
]

const GRID_SIZE = 20
const CELL_SIZE = 20
const INITIAL_SPEED = 150

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }])
  const [direction, setDirection] = useState<Direction>("RIGHT")
  const [fruit, setFruit] = useState<Fruit | null>(null)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isStarted, setIsStarted] = useState(false)
  const [lastFruitEaten, setLastFruitEaten] = useState<FruitType | null>(null)

  const directionRef = useRef(direction)
  const snakeRef = useRef(snake)

  useEffect(() => {
    directionRef.current = direction
  }, [direction])

  useEffect(() => {
    snakeRef.current = snake
  }, [snake])

  const generateFruit = useCallback((currentSnake: Position[]): Fruit => {
    let newPosition: Position
    do {
      newPosition = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
    } while (currentSnake.some((segment) => segment.x === newPosition.x && segment.y === newPosition.y))

    const randomFruit = FRUITS[Math.floor(Math.random() * FRUITS.length)]
    return { position: newPosition, type: randomFruit.type }
  }, [])

  const resetGame = useCallback(() => {
    const initialSnake = [{ x: 10, y: 10 }]
    setSnake(initialSnake)
    setDirection("RIGHT")
    directionRef.current = "RIGHT"
    setFruit(generateFruit(initialSnake))
    setScore(0)
    setGameOver(false)
    setIsPaused(false)
    setIsStarted(true)
    setLastFruitEaten(null)
  }, [generateFruit])

  const startGame = useCallback(() => {
    const initialSnake = [{ x: 10, y: 10 }]
    setSnake(initialSnake)
    setFruit(generateFruit(initialSnake))
    setIsStarted(true)
  }, [generateFruit])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isStarted || gameOver) return

      if (e.key === " ") {
        e.preventDefault()
        setIsPaused((prev) => !prev)
        return
      }

      if (isPaused) return

      const currentDir = directionRef.current

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          if (currentDir !== "DOWN") setDirection("UP")
          break
        case "ArrowDown":
        case "s":
        case "S":
          if (currentDir !== "UP") setDirection("DOWN")
          break
        case "ArrowLeft":
        case "a":
        case "A":
          if (currentDir !== "RIGHT") setDirection("LEFT")
          break
        case "ArrowRight":
        case "d":
        case "D":
          if (currentDir !== "LEFT") setDirection("RIGHT")
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isStarted, gameOver, isPaused])

  // Game loop
  useEffect(() => {
    if (!isStarted || gameOver || isPaused) return

    const gameLoop = setInterval(() => {
      setSnake((currentSnake) => {
        const head = currentSnake[0]
        const currentDirection = directionRef.current
        let newHead: Position

        switch (currentDirection) {
          case "UP":
            newHead = { x: head.x, y: head.y - 1 }
            break
          case "DOWN":
            newHead = { x: head.x, y: head.y + 1 }
            break
          case "LEFT":
            newHead = { x: head.x - 1, y: head.y }
            break
          case "RIGHT":
            newHead = { x: head.x + 1, y: head.y }
            break
        }

        // Check wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true)
          setHighScore((prev) => Math.max(prev, score))
          return currentSnake
        }

        // Check self collision
        if (currentSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true)
          setHighScore((prev) => Math.max(prev, score))
          return currentSnake
        }

        let newSnake = [newHead, ...currentSnake]

        // Check fruit collision
        if (fruit && newHead.x === fruit.position.x && newHead.y === fruit.position.y) {
          const fruitData = FRUITS.find((f) => f.type === fruit.type)!
          setScore((prev) => prev + fruitData.points)
          setLastFruitEaten(fruit.type)
          setFruit(generateFruit(newSnake))
          setTimeout(() => setLastFruitEaten(null), 500)
        } else {
          newSnake = newSnake.slice(0, -1)
        }

        return newSnake
      })
    }, INITIAL_SPEED - Math.min(score, 100))

    return () => clearInterval(gameLoop)
  }, [isStarted, gameOver, isPaused, fruit, score, generateFruit])

  // Render game
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = "#1a1a2e"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = "#2a2a4e"
    ctx.lineWidth = 0.5
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE)
      ctx.stroke()
    }

    // Draw snake
    snake.forEach((segment, index) => {
      const gradient = ctx.createRadialGradient(
        segment.x * CELL_SIZE + CELL_SIZE / 2,
        segment.y * CELL_SIZE + CELL_SIZE / 2,
        0,
        segment.x * CELL_SIZE + CELL_SIZE / 2,
        segment.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2
      )

      if (index === 0) {
        gradient.addColorStop(0, "#4ade80")
        gradient.addColorStop(1, "#16a34a")
      } else {
        gradient.addColorStop(0, "#22c55e")
        gradient.addColorStop(1, "#15803d")
      }

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.roundRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2,
        4
      )
      ctx.fill()

      // Draw eyes on head
      if (index === 0) {
        ctx.fillStyle = "#fff"
        const eyeSize = 4
        const eyeOffset = 5

        let eye1X = segment.x * CELL_SIZE + eyeOffset
        let eye1Y = segment.y * CELL_SIZE + eyeOffset
        let eye2X = segment.x * CELL_SIZE + CELL_SIZE - eyeOffset - eyeSize
        let eye2Y = segment.y * CELL_SIZE + eyeOffset

        if (direction === "UP" || direction === "DOWN") {
          eye1X = segment.x * CELL_SIZE + eyeOffset
          eye2X = segment.x * CELL_SIZE + CELL_SIZE - eyeOffset - eyeSize
          eye1Y = eye2Y = segment.y * CELL_SIZE + (direction === "UP" ? eyeOffset : CELL_SIZE - eyeOffset - eyeSize)
        }

        ctx.beginPath()
        ctx.arc(eye1X + eyeSize / 2, eye1Y + eyeSize / 2, eyeSize / 2, 0, Math.PI * 2)
        ctx.arc(eye2X + eyeSize / 2, eye2Y + eyeSize / 2, eyeSize / 2, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = "#000"
        ctx.beginPath()
        ctx.arc(eye1X + eyeSize / 2, eye1Y + eyeSize / 2, 1.5, 0, Math.PI * 2)
        ctx.arc(eye2X + eyeSize / 2, eye2Y + eyeSize / 2, 1.5, 0, Math.PI * 2)
        ctx.fill()
      }
    })

    // Draw fruit
    if (fruit) {
      const fruitData = FRUITS.find((f) => f.type === fruit.type)!
      ctx.font = `${CELL_SIZE - 4}px Arial`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(
        fruitData.emoji,
        fruit.position.x * CELL_SIZE + CELL_SIZE / 2,
        fruit.position.y * CELL_SIZE + CELL_SIZE / 2
      )
    }
  }, [snake, fruit, direction])

  const getFruitEmoji = (type: FruitType) => {
    return FRUITS.find((f) => f.type === type)?.emoji || ""
  }

  return (
    <Card className="bg-slate-900/90 border-emerald-500/30 backdrop-blur-sm shadow-2xl shadow-emerald-900/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-center text-3xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
          🐍 Snake Game
        </CardTitle>
        <div className="flex justify-between items-center text-lg">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-semibold">Score:</span>
            <span className="text-white font-bold text-xl">{score}</span>
            {lastFruitEaten && (
              <span className="animate-bounce text-xl">{getFruitEmoji(lastFruitEaten)}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-semibold">High Score:</span>
            <span className="text-white font-bold text-xl">{highScore}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={GRID_SIZE * CELL_SIZE}
            height={GRID_SIZE * CELL_SIZE}
            className="border-2 border-emerald-500/50 rounded-lg shadow-lg shadow-emerald-500/20"
          />

          {!isStarted && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-lg">
              <h2 className="text-2xl font-bold text-white mb-4">Ready to Play?</h2>
              <div className="flex flex-wrap justify-center gap-2 mb-4 px-4">
                {FRUITS.map((f) => (
                  <span key={f.type} className="text-lg">
                    {f.emoji} +{f.points}
                  </span>
                ))}
              </div>
              <Button
                onClick={startGame}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-3 text-lg"
              >
                Start Game
              </Button>
            </div>
          )}

          {isPaused && !gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-lg">
              <h2 className="text-3xl font-bold text-yellow-400 mb-4">⏸️ Paused</h2>
              <p className="text-gray-300">Press Space to continue</p>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-lg">
              <h2 className="text-3xl font-bold text-red-400 mb-2">💀 Game Over!</h2>
              <p className="text-xl text-white mb-1">Final Score: {score}</p>
              <p className="text-lg text-amber-400 mb-4">
                {score >= highScore && score > 0 ? "🏆 New High Score!" : `Best: ${highScore}`}
              </p>
              <Button
                onClick={resetGame}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-3 text-lg"
              >
                Play Again
              </Button>
            </div>
          )}
        </div>

        <div className="text-center text-gray-400 text-sm space-y-1">
          <p>
            <span className="text-emerald-400">Arrow Keys</span> or{" "}
            <span className="text-emerald-400">WASD</span> to move
          </p>
          <p>
            <span className="text-emerald-400">Space</span> to pause
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 bg-slate-800/50 p-3 rounded-lg">
          {FRUITS.map((f) => (
            <div key={f.type} className="flex items-center gap-1 text-sm">
              <span className="text-xl">{f.emoji}</span>
              <span className="text-gray-400">+{f.points}</span>
            </div>
          ))}
        </div>

        {/* Mobile Controls */}
        <div className="md:hidden grid grid-cols-3 gap-2 mt-2">
          <div />
          <Button
            variant="outline"
            className="h-12 w-12 text-xl border-emerald-500/50 bg-slate-800"
            onClick={() => direction !== "DOWN" && setDirection("UP")}
          >
            ↑
          </Button>
          <div />
          <Button
            variant="outline"
            className="h-12 w-12 text-xl border-emerald-500/50 bg-slate-800"
            onClick={() => direction !== "RIGHT" && setDirection("LEFT")}
          >
            ←
          </Button>
          <Button
            variant="outline"
            className="h-12 w-12 text-xl border-emerald-500/50 bg-slate-800"
            onClick={() => setIsPaused((p) => !p)}
          >
            {isPaused ? "▶" : "⏸"}
          </Button>
          <Button
            variant="outline"
            className="h-12 w-12 text-xl border-emerald-500/50 bg-slate-800"
            onClick={() => direction !== "LEFT" && setDirection("RIGHT")}
          >
            →
          </Button>
          <div />
          <Button
            variant="outline"
            className="h-12 w-12 text-xl border-emerald-500/50 bg-slate-800"
            onClick={() => direction !== "UP" && setDirection("DOWN")}
          >
            ↓
          </Button>
          <div />
        </div>
      </CardContent>
    </Card>
  )
}
