import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, PerspectiveCamera } from '@react-three/drei';

const HUDOverlay = () => {
  return (
    <div className="relative w-[1000px] h-[500px] pointer-events-none select-none">
      <style>{`
        @keyframes hud-draw {
          0% { stroke-dashoffset: 1500; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes hud-fade-in {
          0% { opacity: 0; transform: scale(0.98); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes hud-flicker {
          0%, 100% { opacity: 1; }
          3% { opacity: 0.4; }
          6% { opacity: 1; }
          7% { opacity: 0.4; }
          8% { opacity: 1; }
          40% { opacity: 1; }
          41% { opacity: 0.8; }
          42% { opacity: 1; }
        }
        @keyframes typewriter {
          from { width: 0; }
          to { width: 100%; }
        }
        .hud-draw-line {
          stroke-dasharray: 1500;
          stroke-dashoffset: 1500;
          animation: hud-draw 1.5s cubic-bezier(0.1, 0.8, 0.2, 1) forwards;
        }
        .hud-fade {
          opacity: 0;
          animation: hud-fade-in 1.2s cubic-bezier(0.1, 0.8, 0.2, 1) 3.5s forwards;
          transform-origin: center;
        }
        .hud-glitch {
          animation: hud-flicker 5s infinite;
        }
        .animate-typewriter {
          display: inline-block;
          overflow: hidden;
          white-space: nowrap;
          width: 0;
          animation: typewriter 1.5s steps(15, end) 1.5s forwards;
        }
        /* Hide scrollbar while remaining scrollable */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
      
      {/* SVG Background Layer */}
      <svg 
        viewBox="0 0 800 400" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full drop-shadow-[0_0_20px_rgba(0,229,255,0.4)]"
      >
        <defs>
          <linearGradient id="hud-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#001F33" stopOpacity="1" />
            <stop offset="100%" stopColor="#000814" stopOpacity="1" />
          </linearGradient>

          <clipPath id="l-top"><rect x="0" y="0" width="200" height="110" /></clipPath>
          <clipPath id="l-mid"><rect x="0" y="110" width="200" height="150" /></clipPath>
          <clipPath id="l-bot"><rect x="0" y="260" width="200" height="140" /></clipPath>
          
          <clipPath id="r-top"><rect x="600" y="0" width="200" height="130" /></clipPath>
          <clipPath id="r-mid"><rect x="600" y="130" width="200" height="140" /></clipPath>
          <clipPath id="r-bot"><rect x="600" y="270" width="200" height="130" /></clipPath>
        </defs>

        <rect x="180" y="100" width="440" height="200" fill="url(#hud-bg)" stroke="#00E5FF" strokeWidth="2" rx="4" className="hud-fade hud-glitch" />
        
        {/* Corners */}
        <polyline points="186,114 186,106 194,106" stroke="#00E5FF" strokeWidth="2" fill="none" className="hud-draw-line" />
        <polyline points="606,106 614,106 614,114" stroke="#00E5FF" strokeWidth="2" fill="none" className="hud-draw-line" />
        <polyline points="186,286 186,294 194,294" stroke="#00E5FF" strokeWidth="2" fill="none" className="hud-draw-line" />
        <polyline points="606,294 614,294 614,286" stroke="#00E5FF" strokeWidth="2" fill="none" className="hud-draw-line" />

        {/* Top Accents */}
        <g transform="translate(10, -5)" className="hud-fade">
          <polygon points="340,94 370,64 590,64 560,94" stroke="#00E5FF" strokeWidth="1.5" fill="none" className="hud-draw-line" />
          <polygon points="400,86 422,72 482,72 460,86" fill="#fff" className="animate-pulse" />
          <polygon points="492,86 514,72 574,72 552,86" fill="#fff" className="animate-pulse" />
        </g>

        {/* Left Elements */}
        <path d="M 120 40 Q 60 200 120 360" stroke="#00E5FF" strokeWidth="2" fill="none" className="hud-draw-line" />
        <path d="M 160 70 Q 110 200 160 330" stroke="#00E5FF" strokeWidth="18" strokeDasharray="3 4" fill="none" clipPath="url(#l-mid)" className="hud-fade" />
        <path d="M 160 70 Q 110 200 160 330" stroke="#fff" strokeWidth="18" fill="none" clipPath="url(#l-top)" className="hud-fade" />
        
        {/* Right Elements */}
        <path d="M 680 40 Q 740 200 680 360" stroke="#00E5FF" strokeWidth="2" fill="none" className="hud-draw-line" />
        <path d="M 640 70 Q 690 200 640 330" stroke="#00E5FF" strokeWidth="18" strokeDasharray="3 4" fill="none" clipPath="url(#r-mid)" className="hud-fade" />
        <path d="M 640 70 Q 690 200 640 330" stroke="#fff" strokeWidth="18" fill="none" clipPath="url(#r-top)" className="hud-fade" />
      </svg>

      {/* HTML Content Layer */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
        <div style={{ top: '25%', bottom: '25%', left: '22.5%', right: '22.5%' }} className="absolute flex flex-col items-center p-8 font-mono tracking-wider overflow-hidden">
          <div className="absolute top-4 left-0 right-0 flex justify-center">
            <span className="text-xl text-center font-bold tracking-[0.4em] uppercase text-cyan-400 border-b border-cyan-400/30 pb-1 animate-typewriter">
              About us
            </span>
          </div>
          
          <div className="mt-10 overflow-y-auto w-full text-center lowercase tracking-tight leading-relaxed text-sm text-white opacity-80 hud-fade no-scrollbar pr-2">
             HUD_INTERFACE_ONLINE: [OK]
             <br />
             Initializing neural link...
             <br /><br />
             We are the architects of the digital void.
             Builders of mirrors and machines.
             <br />
             The interface is now perfectly aligned.
             <br />
             Lorem, ipsum dolor sit amet consectetur adipisicing elit. Quam magni beatae, pariatur dolorum perferendis quaerat maiores dicta porro ad dolores in possimus veniam ducimus assumenda dolor neque nam quisquam excepturi.
          </div>
        </div>
      </div>
    </div>
  );
};

export default function SciFiHUD() {
  return (
    <div className="w-screen h-screen bg-[#050814]">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={45} />
        <color attach="background" args={["#050814"]} />
        <ambientLight intensity={1} />
        
        {/* Standard 3D HUD Surface without Cinematic Fluff */}
        <group rotation={[0, 0, 0]}>
           <Html transform distanceFactor={5} position={[0, 0, 0]}>
             <HUDOverlay />
           </Html>
        </group>
      </Canvas>
    </div>
  );
}
