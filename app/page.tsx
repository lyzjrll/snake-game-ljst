"use client"

import { SnakeGame } from "@/components/snake-game"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 flex flex-col items-center justify-center p-4">
      <SnakeGame />
      <footer className="mt-6 text-emerald-300/60 text-sm">
        Created by LJST @ 2025
      </footer>
    </main>
  )
}
