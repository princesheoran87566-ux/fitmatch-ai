'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Rotate3d } from 'lucide-react';

interface BodyModel3DProps {
  shoulderCm: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  heightCm?: number;
  confidence?: number;
}

/**
 * Interactive pseudo-3D parametric wireframe avatar rendered on HTML5 Canvas.
 * Dynamically morphs torso ellipses and shoulder-to-hip contours from live body measurements.
 */
export function BodyModel3D({
  shoulderCm,
  chestCm,
  waistCm,
  hipCm,
  heightCm = 180,
  confidence = 96.4,
}: BodyModel3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [angle, setAngle] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);

  useEffect(() => {
    if (!autoSpin) return;
    let raf = 0;
    const tick = () => {
      setAngle((a) => (a + 0.012) % (Math.PI * 2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const scale = 1.65;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Subtle platform ring
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 106, 0, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, 336, 78, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const rings = [
      { y: 66, rx: 14, rz: 14, glow: false }, // head
      { y: 92, rx: 11, rz: 11, glow: false }, // neck
      { y: 114, rx: shoulderCm * 0.92 * scale * 0.55, rz: 15, glow: true, label: 'Shoulders' },
      { y: 142, rx: chestCm * 0.42 * scale * 0.55, rz: chestCm * 0.24 * scale * 0.55, glow: true, label: 'Chest' },
      { y: 178, rx: waistCm * 0.41 * scale * 0.55, rz: waistCm * 0.23 * scale * 0.55, glow: true, label: 'Waist' },
      { y: 210, rx: hipCm * 0.41 * scale * 0.55, rz: hipCm * 0.25 * scale * 0.55, glow: true, label: 'Hip' },
      { y: 266, rx: 22, rz: 14, glow: false }, // knees
      { y: 326, rx: 18, rz: 10, glow: false }, // ankles
    ];

    const project = (x: number, y: number, z: number) => {
      const rx = x * cosA - z * sinA;
      const rz = x * sinA + z * cosA;
      const depth = 1 + rz / 420;
      return { sx: cx + rx * depth, sy: y, sz: rz };
    };

    // Vertical mesh meridians
    const meridians = 12;
    for (let m = 0; m < meridians; m++) {
      const theta = (m / meridians) * Math.PI * 2;
      ctx.beginPath();
      rings.forEach((ring, i) => {
        const pt = project(Math.cos(theta) * ring.rx, ring.y, Math.sin(theta) * ring.rz);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      });
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Horizontal biometric contours
    rings.forEach((ring) => {
      ctx.beginPath();
      for (let s = 0; s <= 36; s++) {
        const theta = (s / 36) * Math.PI * 2;
        const pt = project(Math.cos(theta) * ring.rx, ring.y, Math.sin(theta) * ring.rz);
        if (s === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.strokeStyle = ring.glow ? 'rgba(255, 106, 0, 0.85)' : 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = ring.glow ? 1.8 : 1;
      ctx.stroke();
    });

    // Landmark nodes on shoulders, chest, waist, hip
    rings.filter((r) => r.glow).forEach((ring) => {
      [0, Math.PI].forEach((theta) => {
        const pt = project(Math.cos(theta) * ring.rx, ring.y, Math.sin(theta) * ring.rz);
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FF6A00';
        ctx.fill();
      });
    });

    // Head silhouette ring
    ctx.beginPath();
    ctx.arc(cx, 54, 16, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }, [angle, shoulderCm, chestCm, waistCm, hipCm]);

  return (
    <div className="glass-panel relative flex flex-col items-center rounded-3xl p-5">
      <div className="mb-2 flex w-full items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">3D Biometric Mesh</p>
          <p className="text-xs text-white/50">33 landmarks · {heightCm} cm reference</p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
          {confidence}% Match
        </span>
      </div>

      <canvas ref={canvasRef} width={300} height={360} className="max-w-full" />

      <div className="mt-2 flex w-full items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:border-white/25"
        >
          <Rotate3d className="h-3.5 w-3.5 text-primary" />
          {autoSpin ? 'Pause Rotation' : 'Auto Rotate'}
        </button>
        <input
          type="range"
          min={0}
          max={6.28}
          step={0.05}
          value={angle}
          onChange={(e) => {
            setAutoSpin(false);
            setAngle(Number(e.target.value));
          }}
          aria-label="Rotate 3D body model"
          className="h-1.5 flex-1 cursor-pointer accent-[#FF6A00]"
        />
      </div>
    </div>
  );
}
