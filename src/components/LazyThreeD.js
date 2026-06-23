"use client";

import React, { useRef, useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function LazyThreeD() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const { language } = useLanguage();
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;
    let width = canvas.width = 400;
    let height = canvas.height = 400;

    // Resize observer to make it responsive
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        const rect = entry.contentRect;
        width = canvas.width = rect.width;
        height = canvas.height = rect.width; // Keep square ratio
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // 3D Point projection math
    const fov = 400; // Focal length
    const cameraDistance = 7; // Distance from camera

    // Define vertices for a Najdi tower (fortress tower)
    // Tower base is a decagonal prism
    const vertices = [];
    const segments = 10;
    const towerRadiusBase = 1.6;
    const towerRadiusTop = 1.2;
    const towerHeight = 3.5;

    // Generate cylinder vertices
    // 0 to 9: Bottom base
    // 10 to 19: Top base
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      // Bottom circle
      vertices.push({ x: cos * towerRadiusBase, y: -towerHeight / 2, z: sin * towerRadiusBase });
    }
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      // Top circle
      vertices.push({ x: cos * towerRadiusTop, y: towerHeight / 2, z: sin * towerRadiusTop });
    }

    // Generate triangular crenellations (battlements) at the top
    // 20 to 29: Battlements tips (pyramids pointing up)
    for (let i = 0; i < segments; i++) {
      const angle = ((i + 0.5) / segments) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      // Battlements peaks
      vertices.push({ 
        x: cos * (towerRadiusTop * 1.1), 
        y: (towerHeight / 2) + 0.4, 
        z: sin * (towerRadiusTop * 1.1) 
      });
    }

    // Define connections (edges)
    const edges = [];
    // Bottom circle edges
    for (let i = 0; i < segments; i++) {
      edges.push([i, (i + 1) % segments]);
    }
    // Top circle edges
    for (let i = 0; i < segments; i++) {
      edges.push([segments + i, segments + ((i + 1) % segments)]);
    }
    // Vertical columns
    for (let i = 0; i < segments; i++) {
      edges.push([i, segments + i]);
    }
    // Battlement peaks connection
    for (let i = 0; i < segments; i++) {
      // Connect each peak to adjacent vertices on the top circle
      edges.push([segments + i, 20 + i]);
      edges.push([segments + ((i + 1) % segments), 20 + i]);
    }

    // Rotation angles
    let rx = -0.2; // slight x-axis tilt
    let ry = 0.5; // continuous y-axis rotation
    let targetRx = -0.2;
    let targetRy = 0.5;

    // Track mouse interactions
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setMouse({ x, y });
      targetRy = y * 2.5;
      targetRx = x * 2.5;
    };

    const handleMouseEnter = () => setHovered(true);
    const handleMouseLeave = () => {
      setHovered(false);
      targetRx = -0.2;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseenter', handleMouseEnter);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth interpolation for rotation based on mouse inputs
      if (hovered) {
        rx += (targetRy - rx) * 0.1;
        ry += (targetRx - ry) * 0.1;
      } else {
        // Normal continuous spin
        ry += 0.006;
        rx += (-0.2 - rx) * 0.05;
      }

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);

      // Project 3D points to 2D
      const projected = vertices.map(v => {
        // Rotate around Y axis
        let x1 = v.x * cosY - v.z * sinY;
        let z1 = v.x * sinY + v.z * cosY;

        // Rotate around X axis
        let y2 = v.y * cosX - z1 * sinX;
        let z2 = v.y * sinX + z1 * cosX;

        // Perspective Projection
        const scale = fov / (z2 + cameraDistance);
        // Canvas center offsets (y-up in WebGL is mapped to y-down in Canvas 2D)
        const px = x1 * scale + width / 2;
        const py = -y2 * scale + height / 2;

        return { x: px, y: py, depth: z2 };
      });

      // Draw background glow
      const glowGrad = ctx.createRadialGradient(width/2, height/2, 20, width/2, height/2, width/1.6);
      glowGrad.addColorStop(0, 'rgba(136, 185, 134, 0.15)'); // primary transparent glow
      glowGrad.addColorStop(1, 'rgba(250, 249, 246, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw traditional Najdi triangular decorations on the floor (shadow/reflection)
      ctx.beginPath();
      ctx.arc(width/2, height/2 + 100, 70, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(94, 83, 80, 0.08)'; // secondary color
      ctx.lineWidth = 1;
      ctx.stroke();

      // Render shadows/back-faces (simple sorting by depth)
      // Sort edges based on the average depth of their endpoints
      const sortedEdges = edges.map(([i1, i2]) => {
        const avgDepth = (projected[i1].depth + projected[i2].depth) / 2;
        return { i1, i2, avgDepth };
      }).sort((a, b) => b.avgDepth - a.avgDepth); // Draw furthest first (painters algorithm)

      // Render edges
      sortedEdges.forEach(({ i1, i2 }) => {
        const p1 = projected[i1];
        const p2 = projected[i2];

        // Highlight based on depth (closer edges are brighter and thicker)
        const maxDepth = 2.0;
        const minDepth = -2.0;
        const normalizedDepth = (p1.depth + p2.depth) / 2;
        const alpha = Math.max(0.15, Math.min(0.9, 1 - (normalizedDepth - minDepth) / (maxDepth - minDepth)));
        const thickness = Math.max(1, Math.min(2.5, 3 * (1 - (normalizedDepth - minDepth) / (maxDepth - minDepth))));

        // Color transitions: primary (green) at the top/front, secondary (mud-clay) at the bottom/back
        const isBattlement = i1 >= 20 || i2 >= 20;
        const color = isBattlement 
          ? `rgba(136, 185, 134, ${alpha})` // primary green for tops
          : `rgba(94, 83, 80, ${alpha})`; // secondary clay brown for body
        
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.stroke();
      });

      // Draw subtle holographic nodes (circles) at vertices
      projected.forEach((p, idx) => {
        const maxDepth = 2.0;
        const minDepth = -2.0;
        const alpha = Math.max(0.2, Math.min(1.0, 1 - (p.depth - minDepth) / (maxDepth - minDepth)));
        const radius = idx >= 20 ? 4 : 2.5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = idx >= 20 
          ? `rgba(194, 157, 102, ${alpha})` // Najdi gold for peaks
          : `rgba(136, 185, 134, ${alpha})`; // Primary green for main vertices
        ctx.fill();

        // Extra ring for highlights
        if (hovered && idx % 3 === 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(136, 185, 134, ${alpha * 0.3})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });

      // Render subtle decorative center text inside the 3D model
      ctx.fillStyle = 'rgba(94, 83, 80, 0.4)';
      ctx.font = '10px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        language === 'ar' ? 'بوابة الدرعية التفاعلية 3D' : 'Diriyah Gate 3D Hologram', 
        width / 2, 
        height - 15
      );

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseenter', handleMouseEnter);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [language, hovered]);

  return (
    <div 
      ref={containerRef} 
      className="relative w-full max-w-[420px] mx-auto flex items-center justify-center p-4 aspect-square bg-gradient-to-tr from-white/20 to-white/50 border border-secondary/10 shadow-inner rounded-3xl overflow-hidden glass-panel group transition-all duration-300 hover:shadow-2xl hover:border-primary/30"
    >
      {/* Decorative Najdi corner elements */}
      <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-secondary/20 group-hover:border-primary transition-colors"></div>
      <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-secondary/20 group-hover:border-primary transition-colors"></div>
      <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-secondary/20 group-hover:border-primary transition-colors"></div>
      <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-secondary/20 group-hover:border-primary transition-colors"></div>

      <canvas 
        ref={canvasRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
      
      {/* Hover prompt */}
      <div className="absolute top-4 text-xs font-semibold px-3 py-1 rounded-full text-secondary bg-secondary-light/40 border border-secondary/10 transition-opacity duration-300 opacity-60 group-hover:opacity-100">
        {language === 'ar' ? 'حرّك الماوس للتفاعل' : 'Move mouse to interact'}
      </div>
    </div>
  );
}
