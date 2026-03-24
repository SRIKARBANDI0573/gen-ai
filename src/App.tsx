import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-cyan-400 flex flex-col font-mono overflow-hidden selection:bg-fuchsia-500 selection:text-black relative crt-flicker">
      
      {/* CRT Scanlines Overlay */}
      <div className="scanlines" />

      {/* Glitchy Header */}
      <header className="w-full p-4 border-b-2 border-fuchsia-500 flex justify-between items-end z-10 relative bg-[#050505]">
        <div className="flex flex-col">
          <span className="text-xs text-fuchsia-500 tracking-widest">TERMINAL_ID: 0x8F3A</span>
          <h1 className="text-2xl md:text-3xl font-bold text-cyan-400 glitch-text tracking-widest uppercase" data-text="NEON_SNAKE.EXE">
            NEON_SNAKE.EXE
          </h1>
        </div>
        <div className="hidden md:flex flex-col items-end text-xs text-cyan-600">
          <span>CONNECTION: SECURE</span>
          <span className="animate-pulse">_BLINKING_CURSOR</span>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 flex items-center justify-center p-4 z-10 relative tear">
        <SnakeGame />
      </main>

      {/* Footer Music Player */}
      <div className="z-20 relative">
        <MusicPlayer />
      </div>
      
    </div>
  );
}
