import React, { useEffect, useRef } from 'react';
import { TerminalTheme } from '../types';

interface MatrixBackgroundProps {
  theme: TerminalTheme;
  opacity?: number;
  glyphSet?: 'matrix' | 'hex' | 'binary' | 'cyber';
  speed?: number;
}

export const MatrixBackground: React.FC<MatrixBackgroundProps> = ({
  theme,
  opacity = 0.2,
  glyphSet = 'matrix',
  speed = 1.0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const resizeCanvas = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Glyphs
    const glyphsMap = {
      matrix: 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      hex: '0123456789ABCDEFabcdef',
      binary: '01',
      cyber: 'MILYES-IA-010101-SUPER-EMULATOR-CYBER-CORE-SYS'
    };

    const characters = glyphsMap[glyphSet] || glyphsMap.matrix;
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(columns).fill(1).map(() => Math.floor(Math.random() * -100));

    // Colors according to theme
    const getThemeColor = () => {
      switch (theme) {
        case 'matrix':
        case 'cyberpunk':
          return '#00ff66';
        case 'synthwave':
          return '#ff007f';
        case 'amber':
          return '#ffb000';
        case 'dracula':
          return '#bd93f9';
        case 'cobalt':
          return '#00e5ff';
        case 'monochrome':
        default:
          return '#e0e0e0';
      }
    };

    let lastTime = 0;
    const interval = 33 / speed; // Frame rate throttling based on speed

    const draw = (currentTime: number) => {
      if (currentTime - lastTime > interval) {
        lastTime = currentTime;

        // Semi-transparent black rectangle to create trail effect
        ctx.fillStyle = 'rgba(10, 14, 23, 0.12)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = getThemeColor();
        ctx.font = `${fontSize}px monospace`;

        for (let i = 0; i < drops.length; i++) {
          const text = characters.charAt(Math.floor(Math.random() * characters.length));
          const x = i * fontSize;
          const y = drops[i] * fontSize;

          // Highlight lead character
          if (Math.random() > 0.85) {
            ctx.fillStyle = '#ffffff';
          } else {
            ctx.fillStyle = getThemeColor();
          }

          ctx.fillText(text, x, y);

          if (y > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
          }

          drops[i]++;
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, glyphSet, speed]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity }}
    />
  );
};
