import React, { useEffect, useState } from "react";

export default function App() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Control how fast jelly moves up
  const jellyTranslate = scrollY * 0.6;

  return (
    <div className="min-h-[200vh] bg-[#030712] text-white relative overflow-hidden font-sans">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-12 py-6 relative z-20">
        <div className="text-2xl font-bold tracking-wider">NXG</div>

        <ul className="hidden md:flex gap-10 text-gray-300 text-sm">
          <li className="hover:text-white cursor-pointer">Services</li>
          <li className="hover:text-white cursor-pointer">About us</li>
          <li className="hover:text-white cursor-pointer">Career</li>
          <li className="hover:text-white cursor-pointer">New</li>
          <li className="hover:text-white cursor-pointer">Contact us</li>
        </ul>

        <button className="bg-white text-black px-5 py-2 rounded-full text-sm hover:scale-105 transition">
          Let's talk
        </button>
      </nav>

      {/* Main Content */}
      <div className="relative flex justify-between items-start px-16 pt-16 z-10">
        <h1 className="text-[90px] font-light tracking-tight">
          About us
        </h1>

        <div className="max-w-xl mt-40">
          <h2 className="text-5xl font-light leading-tight text-gray-200">
            Creating <br />
            a brighter future <br />
            with intelligent AI
          </h2>
        </div>
      </div>

      {/* Scroll Moving Jelly */}
      <div
        className="fixed inset-0 flex justify-center items-center pointer-events-none z-0"
        style={{
          transform: `translateY(-${jellyTranslate}px)`,
          transition: "transform 0.1s linear",
        }}
      >
        <div className="relative">
          {/* Glow */}
          <div className="absolute inset-0 blur-3xl bg-blue-500 opacity-30 rounded-full scale-150 animate-pulse"></div>

          {/* Jelly Body */}
          <div className="w-20 h-32 bg-white rounded-full jelly-glow relative"></div>
        </div>
      </div>

      {/* Floating Blobs */}
      <div className="absolute top-40 left-1/3 w-40 h-40 bg-purple-600 opacity-20 blur-3xl rounded-full animate-float"></div>
      <div className="absolute bottom-40 left-1/4 w-32 h-32 bg-blue-500 opacity-20 blur-3xl rounded-full animate-float2"></div>
      <div className="absolute top-32 right-1/4 w-36 h-36 bg-pink-600 opacity-20 blur-3xl rounded-full animate-float3"></div>

      {/* Mission Section */}
      <div className="absolute bottom-16 left-16 flex items-center gap-4 text-gray-300">
        <div className="w-10 h-[1px] bg-gray-500"></div>
        <span>Our Mission</span>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .jelly-glow {
          box-shadow: 0 0 60px rgba(255, 255, 255, 0.9),
                      0 0 120px rgba(0, 140, 255, 0.8);
          animation: jellyFloat 4s ease-in-out infinite;
        }

        @keyframes jellyFloat {
          0%, 100% {
            transform: translateY(0px) scaleX(1);
          }
          50% {
            transform: translateY(-15px) scaleX(1.05);
          }
        }

        @keyframes float {
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }

        @keyframes float2 {
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(25px); }
        }

        @keyframes float3 {
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float2 {
          animation: float2 7s ease-in-out infinite;
        }
        .animate-float3 {
          animation: float3 5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}