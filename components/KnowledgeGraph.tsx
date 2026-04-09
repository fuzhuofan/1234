
import React, { useRef, useEffect } from 'react';
import { GraphNode, GraphLink, Theme } from '../types';

interface KnowledgeGraphProps {
  nodes: GraphNode[];
  links: GraphLink[];
  theme: Theme;
}

const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ nodes, links, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Physics simulation state
  const simulationRef = useRef<{
    nodes: any[], 
    links: any[],
    animationId: number,
    pulse: number
  }>({ nodes: [], links: [], animationId: 0, pulse: 0 });

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current || nodes.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // --- High-DPI Scaling Function ---
    const resize = () => {
       const dpr = window.devicePixelRatio || 1;
       const rect = containerRef.current?.getBoundingClientRect();
       if (!rect) return;

       canvas.width = rect.width * dpr;
       canvas.height = rect.height * dpr;
       canvas.style.width = `${rect.width}px`;
       canvas.style.height = `${rect.height}px`;
    };

    resize();
    window.addEventListener('resize', resize);

    // Initialize physics
    const rect = containerRef.current.getBoundingClientRect();
    const logicalWidth = rect.width;
    const logicalHeight = rect.height;

    const simNodes = nodes.map(n => ({
      ...n,
      x: Math.random() * logicalWidth,
      y: Math.random() * logicalHeight,
      vx: 0,
      vy: 0
    }));

    const simLinks = links.map(l => ({
      ...l,
      source: l.source,
      target: l.target
    }));

    simulationRef.current = { nodes: simNodes, links: simLinks, animationId: 0, pulse: 0 };

    // --- Animation Loop ---
    const animate = () => {
      const dpr = window.devicePixelRatio || 1;
      const currentRect = containerRef.current?.getBoundingClientRect();
      const width = currentRect?.width || 800;
      const height = currentRect?.height || 600;

      simulationRef.current.pulse += 0.05;
      const pulseFactor = (Math.sin(simulationRef.current.pulse) + 1) / 2; 

      const nodes = simulationRef.current.nodes;
      const links = simulationRef.current.links;

      // Theme Colors
      const isDark = theme === 'dark';
      const colorLinkStart = isDark ? 'rgba(100, 116, 139, 0.2)' : 'rgba(71, 85, 105, 0.2)';
      const colorLinkMid = isDark ? 'rgba(148, 163, 184, 0.6)' : 'rgba(51, 65, 85, 0.5)';
      const colorLinkEnd = isDark ? 'rgba(100, 116, 139, 0.2)' : 'rgba(71, 85, 105, 0.2)';
      
      const labelBg = isDark ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.9)';
      const labelText = isDark ? '#94A3B8' : '#475569';
      const nodeBorder = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.8)';

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      // --- Physics Step ---
      const k = 120;
      const linkDist = 120;
      
      // 1. Repulsion
      for(let i=0; i<nodes.length; i++) {
        for(let j=i+1; j<nodes.length; j++) {
           const dx = nodes[j].x - nodes[i].x;
           const dy = nodes[j].y - nodes[i].y;
           const distSq = dx*dx + dy*dy + 0.1;
           const dist = Math.sqrt(distSq);
           const force = k*k / distSq;
           const fx = (dx/dist) * force;
           const fy = (dy/dist) * force;
           nodes[j].vx += fx * 0.05;
           nodes[j].vy += fy * 0.05;
           nodes[i].vx -= fx * 0.05;
           nodes[i].vy -= fy * 0.05;
        }
      }

      // 2. Attraction
      links.forEach(link => {
          const sNode = nodes.find(n => n.id === link.source);
          const tNode = nodes.find(n => n.id === link.target);
          if(sNode && tNode) {
              const dx = tNode.x - sNode.x;
              const dy = tNode.y - sNode.y;
              const dist = Math.sqrt(dx*dx + dy*dy);
              const force = (dist - linkDist) * 0.06;
              const fx = (dx/dist) * force;
              const fy = (dy/dist) * force;
              sNode.vx += fx;
              sNode.vy += fy;
              tNode.vx -= fx;
              tNode.vy -= fy;
          }
      });

      // 3. UI Collision Avoidance (Dashboard Title at Top-Left)
      // The Title box is approx 280px wide and 100px high.
      // We apply a repulsive force if nodes enter this area.
      const titleAreaW = 300; 
      const titleAreaH = 120;
      nodes.forEach(node => {
         if (node.x < titleAreaW && node.y < titleAreaH) {
             // Push right and down
             const pushStrength = 0.08;
             node.vx += pushStrength;
             node.vy += pushStrength;
         }
      });

      // 4. Gravity & Boundary Update
      nodes.forEach(node => {
         const dx = (width/2) - node.x;
         const dy = (height/2) - node.y;
         node.vx += dx * 0.015;
         node.vy += dy * 0.015;
         node.vx *= 0.85;
         node.vy *= 0.85;
         node.x += node.vx;
         node.y += node.vy;
         const margin = 30;
         if(node.x < margin) node.x = margin;
         if(node.x > width-margin) node.x = width-margin;
         if(node.y < margin) node.y = margin;
         if(node.y > height-margin) node.y = height-margin;
      });

      // --- Draw ---
      
      // Links
      links.forEach(link => {
          const sNode = nodes.find(n => n.id === link.source);
          const tNode = nodes.find(n => n.id === link.target);
          if(sNode && tNode) {
              const grad = ctx.createLinearGradient(sNode.x, sNode.y, tNode.x, tNode.y);
              grad.addColorStop(0, colorLinkStart);
              grad.addColorStop(0.5, colorLinkMid);
              grad.addColorStop(1, colorLinkEnd);

              ctx.beginPath();
              ctx.moveTo(sNode.x, sNode.y);
              ctx.lineTo(tNode.x, tNode.y);
              ctx.strokeStyle = grad;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              // Link Label
              const midX = (sNode.x + tNode.x)/2;
              const midY = (sNode.y + tNode.y)/2;
              
              ctx.font = '10px "Inter", sans-serif';
              const text = link.type;
              const metrics = ctx.measureText(text);
              const padding = 4;
              
              ctx.fillStyle = labelBg;
              ctx.shadowColor = 'rgba(0,0,0,0.1)';
              ctx.shadowBlur = 4;
              ctx.fillRect(midX - metrics.width/2 - padding, midY - 7 - padding, metrics.width + padding*2, 14 + padding);
              ctx.shadowBlur = 0;
              
              ctx.fillStyle = labelText;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, midX, midY);
          }
      });

      // Nodes
      nodes.forEach(node => {
          const radius = node.group === 1 ? 28 : (node.group === 2 ? 22 : 16);
          
          if (node.group === 1) {
             ctx.beginPath();
             ctx.arc(node.x, node.y, radius + 5 + (pulseFactor * 5), 0, Math.PI * 2);
             ctx.fillStyle = `rgba(245, 101, 101, ${0.1 + (pulseFactor * 0.15)})`;
             ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
          
          const grad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius);
          if (node.group === 1) { 
              grad.addColorStop(0, '#FEB2B2');
              grad.addColorStop(1, '#C53030');
          } else if (node.group === 2) { 
              grad.addColorStop(0, '#FBD38D');
              grad.addColorStop(1, '#C05621');
          } else { 
              grad.addColorStop(0, '#90CDF4');
              grad.addColorStop(1, '#2B6CB0');
          }
          
          ctx.fillStyle = grad;
          ctx.shadowColor = 'rgba(0,0,0,0.3)';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0; 

          ctx.strokeStyle = nodeBorder;
          ctx.lineWidth = 1;
          ctx.stroke();
          
          // Node Label
          ctx.fillStyle = '#FFFFFF'; 
          ctx.font = node.group === 1 ? 'bold 12px "Inter", sans-serif' : '11px "Inter", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          // Use text shadow for readability
          ctx.shadowColor = 'rgba(0,0,0,0.5)';
          ctx.shadowBlur = 4;
          
          const labelParts = node.label.split(':');
          if (labelParts.length > 1) {
             ctx.fillText(labelParts[0], node.x, node.y - 6);
             ctx.font = '10px "Inter", sans-serif';
             ctx.fillText(labelParts[1], node.x, node.y + 8);
          } else {
             ctx.fillText(node.label, node.x, node.y);
          }
          ctx.shadowBlur = 0;
      });

      ctx.restore();
      simulationRef.current.animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
        window.removeEventListener('resize', resize);
        cancelAnimationFrame(simulationRef.current.animationId);
    };
  }, [nodes, links, theme]);

  return (
    <div className="w-full h-full relative bg-base rounded-lg border border-border overflow-hidden" ref={containerRef}>
      {/* Legend: Moved to TOP-RIGHT to avoid overlapping with the Dashboard Title (Top-Left) */}
      <div className="absolute top-3 right-3 z-10 bg-surface/90 px-3 py-2 rounded-lg backdrop-blur-md border border-border shadow-lg">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-3 h-3 rounded-full bg-gradient-to-br from-red-300 to-red-600 shadow-sm"></span> 
            <span className="text-xs text-main font-medium">核心风险源</span>
          </div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-3 h-3 rounded-full bg-gradient-to-br from-orange-300 to-orange-600 shadow-sm"></span> 
            <span className="text-xs text-main font-medium">直接关联方</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-gradient-to-br from-blue-300 to-blue-600 shadow-sm"></span> 
            <span className="text-xs text-main font-medium">间接影响</span>
          </div>
      </div>
      <canvas ref={canvasRef} className="block w-full h-full" style={{ touchAction: 'none' }} />
    </div>
  );
};

export default KnowledgeGraph;
