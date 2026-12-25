import React, { useEffect, useRef } from 'react';
import { VisualizerMode } from '../types';
import { audioEngine } from '../lib/audioEngine';

interface Props {
  mode: VisualizerMode;
  isPlaying: boolean;
  className?: string;
}

export const AudioVisualizer: React.FC<Props> = ({ mode, isPlaying, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      const width = (canvas.width = canvas.offsetWidth * window.devicePixelRatio);
      const height = (canvas.height = canvas.offsetHeight * window.devicePixelRatio);
      ctx.clearRect(0, 0, width, height);

      // Get FFT audio data if available
      let audioValues = new Float32Array(64).fill(-100);
      if (audioEngine.analyser) {
        try {
          audioValues = audioEngine.analyser.getValue() as Float32Array;
        } catch {
          // Fallback if not started yet
        }
      }

      phase += isPlaying ? 0.02 : 0.005;

      if (mode === 'waves') {
        // Fluid Sine Wave
        ctx.lineWidth = 3 * window.devicePixelRatio;
        const waveCount = 3;

        for (let w = 0; w < waveCount; w++) {
          ctx.beginPath();
          const gradient = ctx.createLinearGradient(0, 0, width, 0);
          gradient.addColorStop(0, w === 0 ? '#818cf8' : w === 1 ? '#34d399' : '#f472b6');
          gradient.addColorStop(1, w === 0 ? '#6366f1' : w === 1 ? '#059669' : '#db2777');
          ctx.strokeStyle = gradient;

          for (let x = 0; x < width; x += 8) {
            const index = Math.floor((x / width) * 32);
            const rawVal = audioValues[index] || -60;
            const normVal = Math.max(0, (rawVal + 80) / 80); // 0 to 1

            const frequencyAmp = isPlaying ? normVal * 40 * window.devicePixelRatio : 5;
            const y =
              height / 2 +
              Math.sin(x * 0.005 + phase + w * 1.5) * (30 * window.devicePixelRatio + frequencyAmp) +
              Math.cos(x * 0.01 - phase) * 15;

            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (mode === 'aura') {
        // Concentric Glowing Aura Rings
        const centerX = width / 2;
        const centerY = height / 2;
        const ringCount = 5;

        for (let r = 0; r < ringCount; r++) {
          const index = r * 8;
          const rawVal = audioValues[index] || -60;
          const normVal = Math.max(0, (rawVal + 80) / 80);

          const radius =
            (60 + r * 35) * window.devicePixelRatio +
            (isPlaying ? normVal * 45 * window.devicePixelRatio : Math.sin(phase + r) * 10);

          ctx.beginPath();
          ctx.arc(centerX, centerY, Math.max(10, radius), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(129, 140, 248, ${0.15 + (ringCount - r) * 0.12})`;
          ctx.lineWidth = (2 + r * 0.5) * window.devicePixelRatio;
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#6366f1';
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      } else if (mode === 'equalizer') {
        // Minimalist Smooth Bar Equalizer
        const barCount = 28;
        const barWidth = (width / barCount) * 0.6;
        const gap = (width / barCount) * 0.4;

        for (let i = 0; i < barCount; i++) {
          const rawVal = audioValues[i % 32] || -60;
          const normVal = Math.max(0.08, (rawVal + 85) / 85);
          const barHeight = isPlaying
            ? normVal * height * 0.6
            : (0.1 + Math.sin(phase + i * 0.3) * 0.05) * height;

          const x = i * (barWidth + gap) + gap / 2;
          const y = (height - barHeight) / 2;

          const barGrad = ctx.createLinearGradient(x, y, x, y + barHeight);
          barGrad.addColorStop(0, '#a7f3d0');
          barGrad.addColorStop(1, '#6366f1');

          ctx.fillStyle = barGrad;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 6 * window.devicePixelRatio);
          ctx.fill();
        }
      } else if (mode === 'starfield') {
        // Twinkling Starfield / Particles
        const particleCount = 45;
        for (let i = 0; i < particleCount; i++) {
          const pX = ((Math.sin(i * 99 + phase * 0.2) + 1) / 2) * width;
          const pY = ((Math.cos(i * 33 + phase * 0.15) + 1) / 2) * height;

          const rawVal = audioValues[i % 32] || -60;
          const normVal = Math.max(0.2, (rawVal + 80) / 80);
          const size = (2 + (i % 4) * 1.5) * window.devicePixelRatio * (isPlaying ? normVal * 1.8 : 1);

          ctx.beginPath();
          ctx.arc(pX, pY, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 231, 255, ${0.2 + Math.sin(phase + i) * 0.3})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#818cf8';
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      } else if (mode === 'zen') {
        // Breathing Zen Pulsing Mandala
        const centerX = width / 2;
        const centerY = height / 2;
        const breathRadius =
          (90 + Math.sin(phase * 0.5) * 25) * window.devicePixelRatio;

        ctx.beginPath();
        ctx.arc(centerX, centerY, breathRadius, 0, Math.PI * 2);
        const zenGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, breathRadius);
        zenGrad.addColorStop(0, 'rgba(167, 243, 208, 0.25)');
        zenGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = zenGrad;
        ctx.fill();

        ctx.strokeStyle = 'rgba(167, 243, 208, 0.4)';
        ctx.lineWidth = 2 * window.devicePixelRatio;
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [mode, isPlaying]);

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-slate-950/80 border border-slate-800/80 backdrop-blur-md ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
