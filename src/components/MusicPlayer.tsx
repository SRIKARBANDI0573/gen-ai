import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: 'NEURAL_NET.WAV', artist: 'SYS_ADMIN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'DATA_CORRUPTION.MP3', artist: 'UNKNOWN_ENTITY', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'VOID_DRIFTER.FLAC', artist: 'GHOST_IN_MACHINE', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const playNext = () => { setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length); setIsPlaying(true); };
  const playPrev = () => { setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length); setIsPlaying(true); };

  const handleTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const percentage = (e.clientX - bounds.left) / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  // Generate ASCII progress bar
  const barLength = 20;
  const filledLength = Math.floor((progress / 100) * barLength);
  const asciiBar = '[' + '='.repeat(filledLength) + '>'.padEnd(barLength - filledLength + 1, ' ') + ']';

  return (
    <div className="w-full border-t-2 border-fuchsia-500 bg-[#050505] p-4 font-mono text-cyan-400 relative overflow-hidden">
      {/* Static noise overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
      
      <audio ref={audioRef} src={currentTrack.url} onTimeUpdate={handleTimeUpdate} onEnded={playNext} />
      
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
        
        <div className="flex flex-col w-full md:w-1/3 border-l-4 border-cyan-500 pl-3">
          <span className="text-fuchsia-500 text-xs tracking-widest mb-1">AUDIO.MODULE_v2.4</span>
          <span className="text-lg truncate glitch-text" data-text={currentTrack.title}>{currentTrack.title}</span>
          <span className="text-cyan-600 text-xs truncate">SRC: {currentTrack.artist}</span>
        </div>

        <div className="flex flex-col items-center w-full md:w-1/3 gap-2">
          <div className="flex items-center gap-4 text-sm">
            <button onClick={playPrev} className="hover:text-fuchsia-500 hover:bg-cyan-900/30 px-2 py-1 border border-transparent hover:border-cyan-500 transition-all">[ &lt;&lt; ]</button>
            <button onClick={togglePlay} className="text-fuchsia-400 hover:text-cyan-400 hover:bg-fuchsia-900/30 px-4 py-1 border border-fuchsia-500 transition-all">
              {isPlaying ? '[ PAUSE ]' : '[ PLAY ]'}
            </button>
            <button onClick={playNext} className="hover:text-fuchsia-500 hover:bg-cyan-900/30 px-2 py-1 border border-transparent hover:border-cyan-500 transition-all">[ &gt;&gt; ]</button>
          </div>
          
          <div className="w-full cursor-pointer text-center text-xs tracking-widest text-cyan-600 hover:text-cyan-400" onClick={handleProgressClick}>
            {asciiBar}
          </div>
        </div>

        <div className="hidden md:flex flex-col items-end w-full md:w-1/3 border-r-4 border-fuchsia-500 pr-3">
          <span className="text-xs text-cyan-600 mb-1">SYS.DIAGNOSTICS</span>
          <span className="text-xs">FREQ: {isPlaying ? (Math.random() * 100).toFixed(1) + 'Hz' : '0.0Hz'}</span>
          <span className="text-xs text-fuchsia-500">MEM: {Math.floor(Math.random() * 1024)}MB</span>
        </div>

      </div>
    </div>
  );
}
