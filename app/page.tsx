"use client";

import { useState, useRef, useCallback, useEffect } from "react";

const PETALS = ["🌹", "🌸", "🌺", "🌷", "💐", "🤍", "🌹", "🌸", "🌹"];

interface Petal {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  angle: number;
  speed: number;
  emoji: string;
  rotSpeed: number;
  wobble: number;
  wobbleSpeed: number;
}

function PetalEl({ p, onDone }: { p: Petal; onDone: (id: number) => void }) {
  useEffect(() => {
    const t = setTimeout(() => onDone(p.id), (p.duration + p.delay) * 1000 + 200);
    return () => clearTimeout(t);
  }, [p, onDone]);

  const vx = Math.cos(p.angle) * p.speed;
  const vy = Math.sin(p.angle) * p.speed;

  return (
    <span
      style={{
        position: "fixed",
        left: p.x,
        top: p.y,
        fontSize: p.size,
        display: "block",
        pointerEvents: "none",
        zIndex: 9999,
        animation: `petal_${p.id} ${p.duration}s ${p.delay}s cubic-bezier(.2,.8,.4,1) forwards`,
      }}
    >
      <style>{`
        @keyframes petal_${p.id} {
          0%   { transform: translate(0px,0px) rotate(0deg) scale(1); opacity: 1; }
          12%  { transform: translate(${vx*0.15}px,${vy*0.15 - 30}px) rotate(${p.rotSpeed*18}deg) scale(1.15); opacity: 1; }
          35%  { transform: translate(${vx*0.45}px,${vy*0.45 + p.wobble}px) rotate(${p.rotSpeed*100}deg) scale(1.05); opacity: 1; }
          65%  { transform: translate(${vx*0.75}px,${vy*0.75 + p.wobble*1.8}px) rotate(${p.rotSpeed*220}deg) scale(0.88); opacity: 0.85; }
          85%  { opacity: 0.5; }
          100% { transform: translate(${vx}px,${vy + 180}px) rotate(${p.rotSpeed*360}deg) scale(0.4); opacity: 0; }
        }
      `}</style>
      {p.emoji}
    </span>
  );
}

export default function HeartCard() {
  const [petals, setPetals] = useState<Petal[]>([]);
  const [opened, setOpened] = useState(false);
  const [heartScale, setHeartScale] = useState(1);
  const [heartColor, setHeartColor] = useState("#ff6ba8");
  const [ripple, setRipple] = useState(false);
  const idRef = useRef(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  const removePetal = useCallback((id: number) => {
    setPetals((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleClick = () => {
    // heart bounce
    setHeartScale(0.82);
    setTimeout(() => setHeartScale(1.18), 120);
    setTimeout(() => setHeartScale(0.95), 260);
    setTimeout(() => setHeartScale(1.05), 380);
    setTimeout(() => setHeartScale(1), 480);

    // color flash
    setHeartColor("#ff1a5e");
    setTimeout(() => setHeartColor("#ff4d90"), 200);
    setTimeout(() => setHeartColor("#ff6ba8"), 500);

    // ripple effect
    setRipple(true);
    setTimeout(() => setRipple(false), 800);

    // get center of heart on screen
    const rect = wrapRef.current?.getBoundingClientRect();
    const cx = (rect?.left ?? 200) + (rect?.width ?? 170) / 2;
    const cy = (rect?.top ?? 300) + (rect?.height ?? 160) / 2;

    const spawnBurst = (count: number, delay: number, spreadAngle: number) => {
      setTimeout(() => {
        const batch: Petal[] = Array.from({ length: count }, () => {
          const id = ++idRef.current;
          // full 360° spread, biased upward
          const baseAngle = -Math.PI / 2; // up
          const angle = baseAngle + (Math.random() - 0.5) * spreadAngle;
          const speed = 180 + Math.random() * 320;
          return {
            id,
            x: cx + (Math.random() - 0.5) * 30,
            y: cy + (Math.random() - 0.5) * 20,
            size: 16 + Math.random() * 20,
            duration: 1.6 + Math.random() * 1.8,
            delay: Math.random() * 0.3,
            angle,
            speed,
            emoji: PETALS[Math.floor(Math.random() * PETALS.length)],
            rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 2.5),
            wobble: (Math.random() - 0.5) * 60,
            wobbleSpeed: 1.5 + Math.random() * 2,
          };
        });
        setPetals((prev) => [...prev, ...batch]);
      }, delay);
    };

    // wave 1: tight upward burst
    spawnBurst(22, 0, Math.PI * 0.9);
    // wave 2: wide spread
    spawnBurst(20, 180, Math.PI * 2);
    // wave 3: final shower
    spawnBurst(18, 380, Math.PI * 1.4);
    // wave 4: tiny extras
    spawnBurst(12, 600, Math.PI * 2);

    if (!opened) setTimeout(() => setOpened(true), 600);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=DM+Sans:wght@300;400&display=swap');

        @keyframes heartIdle {
          0%,100% { filter: drop-shadow(0 8px 28px rgba(255,80,160,0.38)); }
          50%      { filter: drop-shadow(0 14px 38px rgba(255,80,160,0.62)); transform: scale(1.04); }
        }

        @keyframes rippleOut {
          0%   { transform: translate(-50%,-50%) scale(0.2); opacity: 0.7; }
          100% { transform: translate(-50%,-50%) scale(3.5); opacity: 0; }
        }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(28px) scale(0.93); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes shimmer {
          0%,100% { opacity: 0.6; }
          50%     { opacity: 1; }
        }

        @keyframes floatSmall {
          0%,100% { transform: translateY(0px) rotate(-8deg); }
          50%     { transform: translateY(-9px) rotate(8deg); }
        }

        @keyframes bgFloat {
          0%,100% { transform: scale(1) translate(0,0); }
          50%     { transform: scale(1.06) translate(10px,-10px); }
        }

        @keyframes spawnSp {
          from { opacity: 0; transform: scale(0) rotate(-20deg); }
          to   { opacity: 1; transform: scale(1) rotate(0deg); }
        }

        .page {
          min-height: 100vh;
          background: #fff0f5;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
          position: relative;
        }

        .bg-blob {
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(70px);
          animation: bgFloat ease-in-out infinite;
        }

        .center {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
          position: relative;
          z-index: 10;
          padding: 2rem 1rem;
        }

        .hint {
          font-size: 11px;
          letter-spacing: .2em;
          text-transform: uppercase;
          color: #d4609a;
          animation: shimmer 2.8s ease-in-out infinite;
        }

        .heart-wrap {
          position: relative;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 200px;
          height: 200px;
        }

        .heart-wrap:hover .heart-glow { opacity: 0.8; transform: scale(1.2); }

        .heart-glow {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,107,168,0.45) 0%, transparent 70%);
          opacity: 0.35;
          transition: opacity 0.3s, transform 0.3s;
          pointer-events: none;
          filter: blur(16px);
        }

        .ripple {
          position: absolute;
          top: 50%; left: 50%;
          width: 180px; height: 180px;
          border-radius: 50%;
          border: 2.5px solid rgba(255,107,168,0.7);
          pointer-events: none;
          animation: rippleOut 0.75s ease-out forwards;
        }

        .heart-svg {
          display: block;
          position: relative;
          z-index: 2;
          animation: heartIdle 2.4s ease-in-out infinite;
        }

        .sparkles {
          position: absolute;
          inset: -16px;
          pointer-events: none;
          z-index: 3;
        }

        .sp {
          position: absolute;
          font-size: 15px;
          animation: floatSmall ease-in-out infinite;
        }

        .card {
          background: #ffffff;
          border: 1.5px solid rgba(244,114,168,0.3);
          border-radius: 24px;
          padding: 2rem 2.2rem;
          max-width: 340px;
          width: 100%;
          text-align: center;
          animation: cardIn 0.65s cubic-bezier(.34,1.3,.64,1) both;
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg,#ffb3d1,#ff6ba8,#ff3d8a,#ff6ba8,#ffb3d1);
        }

        .card-flowers {
          font-size: 22px;
          letter-spacing: 5px;
          margin-bottom: 10px;
          animation: floatSmall 3.5s ease-in-out infinite;
          display: block;
        }

        .card-divider {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 auto 16px;
          justify-content: center;
        }

        .card-divider-line {
          width: 40px; height: 1px;
          background: rgba(244,114,168,0.3);
        }

        .card-body {
          font-size: 14px;
          font-weight: 300;
          color: #7a3058;
          line-height: 1.9;
          margin-bottom: 14px;
        }

        .card-lucky {
          font-family: 'Cormorant Garamond', serif;
          font-style: italic;
          font-size: 17px;
          color: #e0438a;
          margin-bottom: 10px;
          animation: shimmer 2.5s ease-in-out infinite;
        }

        .card-sign {
          font-size: 11px;
          font-weight: 300;
          color: rgba(160,80,120,0.55);
          letter-spacing: .04em;
        }
      `}</style>

      {/* petal rain — outside page flow, fixed on screen */}
      {petals.map((p) => (
        <PetalEl key={p.id} p={p} onDone={removePetal} />
      ))}

      <div className="page">
        <div className="bg-blob" style={{ width:380,height:380,top:-100,left:-100,background:"rgba(255,182,215,0.5)",animationDuration:"9s" }} />
        <div className="bg-blob" style={{ width:280,height:280,bottom:-80,right:-80,background:"rgba(255,140,195,0.4)",animationDuration:"12s",animationDelay:"-5s" }} />
        <div className="bg-blob" style={{ width:200,height:200,top:"45%",left:"60%",background:"rgba(255,100,175,0.25)",animationDuration:"7s",animationDelay:"-2s" }} />

        <div className="center">
          <span className="hint">
            {opened ? "je t'aime pour toujours 💕" : "clique sur le cœur 🌸"}
          </span>

          <div
            ref={wrapRef}
            className="heart-wrap"
            onClick={handleClick}
            style={{ transform: `scale(${heartScale})`, transition: "transform 0.1s" }}
          >
            <div className="heart-glow" />
            {ripple && <div className="ripple" />}

            <div className="sparkles">
              {["🌸","🌷","🌹","🌺","🌸","🌷"].map((e, i) => (
                <span key={i} className="sp" style={{
                  top:`${[4,0,4,72,82,74][i]}%`,
                  left:`${[4,44,82,0,44,84][i]}%`,
                  animationDuration:`${2.5+i*0.4}s`,
                  animationDelay:`${i*0.3}s`,
                  opacity: opened ? 1 : 0.4,
                  transition:"opacity 0.6s",
                }}>
                  {e}
                </span>
              ))}
            </div>

            <svg className="heart-svg" width="170" height="160" viewBox="0 0 170 160">
              <defs>
                <radialGradient id="hg" cx="45%" cy="32%" r="68%">
                  <stop offset="0%" stopColor="#ffb3d4" />
                  <stop offset="40%" stopColor={heartColor} />
                  <stop offset="100%" stopColor="#c4104e" />
                </radialGradient>
                <radialGradient id="shine" cx="38%" cy="28%" r="35%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.38)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
              </defs>
              <path
                d="M85 140 C85 140 12 88 12 44 C12 18 32 2 55 2 C67 2 77 8 85 17 C93 8 103 2 115 2 C138 2 158 18 158 44 C158 88 85 140 85 140Z"
                fill="url(#hg)"
              />
              <path
                d="M85 140 C85 140 12 88 12 44 C12 18 32 2 55 2 C67 2 77 8 85 17 C93 8 103 2 115 2 C138 2 158 18 158 44 C158 88 85 140 85 140Z"
                fill="url(#shine)"
              />
              <path d="M46 28 C42 16 52 6 66 6" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="4.5" strokeLinecap="round"/>
              <ellipse cx="64" cy="18" rx="8" ry="5.5" fill="rgba(255,255,255,0.22)" />
            </svg>
          </div>

          {opened && (
            <div className="card">
              <span className="card-flowers">🌹 🌸 🤍 🌺 🌷</span>
              <div className="card-divider">
                <div className="card-divider-line" />
                <span style={{ fontSize:14, color:"#f4a0c8" }}>🌸</span>
                <div className="card-divider-line" />
              </div>
              <p className="card-body">
                je suis toujours là pour envoyer des fleurs<br />
                et de l&apos;amour dans ta vie ma chérie,<br />
                même dans les moments difficiles.
              </p>
              <p className="card-lucky">✨ Bonne courage my baby ✨</p>
              <p className="card-sign">— Je t&apos;aime pour toujours 🌹</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}