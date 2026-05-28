import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Compass, RotateCw, ZoomIn, ZoomOut, Maximize2, RefreshCw, Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const PanoramaViewer = ({ panoramaData, cityName, cityId }) => {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const statsRef = useRef(null); // Direct DOM ref to avoid high-frequency React re-renders
  
  const [isRotating, setIsRotating] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [vrMode, setVrMode] = useState('real'); // 'real' = photographic texture, 'hologram' = procedural city scan

  // References to keep ThreeJS instances accessible across events
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const sphereMaterialRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Reset VR Mode and loading states when selected city changes
  useEffect(() => {
    setVrMode('real');
    setIsLoading(false);
  }, [cityId]);

  // Generate a stunning, high-fidelity city-specific cyberpunk 360° panoramic canvas texture
  const generateProceduralCityTexture = (id = 'general') => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    const primaryColor = id === 'astana' ? '#22d3ee' : id === 'almaty' ? '#c084fc' : id === 'aktau' ? '#38bdf8' : id === 'baikonur' ? '#f43f5e' : '#a855f7';
    const secondaryColor = id === 'astana' ? '#a855f7' : id === 'almaty' ? '#3b82f6' : id === 'aktau' ? '#fbbf24' : id === 'baikonur' ? '#f97316' : '#ec4899';

    // 1. Deep cosmic gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, '#020308');
    bgGrad.addColorStop(0.5, '#0b0615');
    bgGrad.addColorStop(1, '#05020c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Glowing cosmic nebulae dust
    ctx.globalAlpha = 0.15;
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = 180 + Math.random() * 260;
      const dustGrad = ctx.createRadialGradient(x, y, 10, x, y, radius);
      dustGrad.addColorStop(0, Math.random() > 0.5 ? primaryColor : secondaryColor);
      dustGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = dustGrad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Thousands of sparkling stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const size = Math.random() * 1.8;
      ctx.globalAlpha = 0.3 + Math.random() * 0.7;
      ctx.fillRect(x, y, size, size);

      if (i % 80 === 0) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y);
        ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5);
        ctx.stroke();
      }
    }

    // 4. Neon cyber coordinate grid wrapping around sphere
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.12;
    const gridSpacing = 64;
    for (let y = 0; y < canvas.height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    for (let x = 0; x < canvas.width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    // 5. Build City Skyline Silhouettes
    const horizonY = canvas.height * 0.72;
    ctx.globalAlpha = 0.9;

    // Draw mountains for mountain-basin regions (Almaty, Taldykorgan, Oskemen)
    if (id === 'almaty' || id === 'taldykorgan' || id === 'oskemen') {
      ctx.fillStyle = '#060714';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      
      const mountainCount = 10;
      const step = canvas.width / mountainCount;
      for (let i = 0; i <= mountainCount; i++) {
        const x = i * step;
        const peakHeight = 120 + Math.sin(i * 1.5) * 60 + Math.random() * 50;
        ctx.lineTo(x, horizonY - peakHeight);
      }
      ctx.lineTo(canvas.width, horizonY);
      ctx.closePath();
      ctx.fill();

      // Neon mountain ridges outline
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let i = 0; i <= mountainCount; i++) {
        const x = i * step;
        const peakHeight = 120 + Math.sin(i * 1.5) * 60 + Math.random() * 50;
        ctx.lineTo(x, horizonY - peakHeight);
      }
      ctx.stroke();
      ctx.globalAlpha = 0.9;
    }

    // Draw sea horizon waves for Caspian seaside (Aktau) or river basins (Atyrau, Kyzylorda, Pavlodar, Petropavlovsk)
    if (id === 'aktau' || id === 'atyrau' || id === 'kyzylorda') {
      ctx.fillStyle = '#030510';
      ctx.fillRect(0, horizonY, canvas.width, canvas.height - horizonY);

      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.3;
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const waveY = horizonY + 15 + w * 45;
        ctx.moveTo(0, waveY);
        for (let x = 0; x <= canvas.width; x += 30) {
          ctx.lineTo(x, waveY + Math.sin(x * 0.04 + w * 2) * 5);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
    }

    // Standard cyberpunk skyline base
    ctx.fillStyle = '#020308';
    ctx.fillRect(0, horizonY, canvas.width, canvas.height - horizonY);

    // Neon towers across horizon (skipping center to preserve landmarks)
    const buildingWidth = 85;
    for (let x = 30; x < canvas.width; x += 115) {
      if (Math.abs(x - canvas.width / 2) < 180) continue; // Reserve center for landmarks

      const h = 90 + Math.random() * 190;
      ctx.fillStyle = '#04050e';
      ctx.fillRect(x, horizonY - h, buildingWidth, h);

      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = 0.5;
      ctx.globalAlpha = 0.25;
      ctx.strokeRect(x, horizonY - h, buildingWidth, h);

      // Light windows
      ctx.fillStyle = primaryColor;
      ctx.globalAlpha = 0.12;
      for (let wx = x + 12; wx < x + buildingWidth - 12; wx += 16) {
        for (let wy = horizonY - h + 15; wy < horizonY - 15; wy += 25) {
          if (Math.random() > 0.45) {
            ctx.fillRect(wx, wy, 8, 12);
          }
        }
      }
      ctx.globalAlpha = 0.9;
    }

    // 6. Draw Special Glowing Hologram Landmark in the Center (YAW 180°)
    const centerX = canvas.width / 2;
    ctx.shadowBlur = 0;

    if (id === 'astana') {
      // Draw Baiterek Monument Outline
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      
      // Curve left pillar
      ctx.moveTo(centerX - 16, horizonY);
      ctx.quadraticCurveTo(centerX - 24, horizonY - 110, centerX - 50, horizonY - 210);
      
      // Curve right pillar
      ctx.moveTo(centerX + 16, horizonY);
      ctx.quadraticCurveTo(centerX + 24, horizonY - 110, centerX + 50, horizonY - 210);

      // Inner connecting beams
      for (let ly = horizonY - 30; ly > horizonY - 190; ly -= 35) {
        ctx.moveTo(centerX - 18, ly);
        ctx.lineTo(centerX + 18, ly);
      }
      ctx.stroke();

      // Golden solar orb at top
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.arc(centerX, horizonY - 232, 28, 0, Math.PI * 2);
      ctx.fill();

      // Halo rays
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.2;
      for (let r = 0; r < 8; r++) {
        const angle = (r * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(centerX + Math.cos(angle) * 34, horizonY - 232 + Math.sin(angle) * 34);
        ctx.lineTo(centerX + Math.cos(angle) * 70, horizonY - 232 + Math.sin(angle) * 70);
        ctx.stroke();
      }
    } 
    else if (id === 'baikonur') {
      // Rocket launch tower and ascending rocket
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 15;
      
      // Left service tower
      ctx.strokeRect(centerX - 65, horizonY - 170, 18, 170);
      // Right service tower
      ctx.strokeRect(centerX + 47, horizonY - 170, 18, 170);

      // Main rocket fuselage
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(centerX - 8, horizonY - 100);
      ctx.lineTo(centerX - 8, horizonY - 250);
      ctx.quadraticCurveTo(centerX, horizonY - 280, centerX + 8, horizonY - 250);
      ctx.lineTo(centerX + 8, horizonY - 100);
      ctx.closePath();
      ctx.fill();

      // Fire plume exhaust
      ctx.fillStyle = '#f97316';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 35;
      ctx.beginPath();
      ctx.moveTo(centerX - 14, horizonY - 95);
      ctx.quadraticCurveTo(centerX, horizonY + 10, centerX + 14, horizonY - 95);
      ctx.closePath();
      ctx.fill();
    }
    else if (id === 'almaty') {
      // TV Tower Kok-Tobe
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 14;

      ctx.beginPath();
      ctx.moveTo(centerX - 5, horizonY);
      ctx.lineTo(centerX - 2, horizonY - 270);
      ctx.lineTo(centerX + 2, horizonY - 270);
      ctx.lineTo(centerX + 5, horizonY);
      ctx.stroke();

      // Round cabin pods
      ctx.fillStyle = '#0a0515';
      ctx.fillRect(centerX - 14, horizonY - 210, 28, 25);
      ctx.strokeRect(centerX - 14, horizonY - 210, 28, 25);

      // Spire antenna
      ctx.beginPath();
      ctx.moveTo(centerX, horizonY - 270);
      ctx.lineTo(centerX, horizonY - 325);
      ctx.stroke();
    }
    else {
      // General futuristic geographical coordinates mapping radar grid
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1;
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.arc(centerX, horizonY - 110, 75, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(centerX, horizonY - 110, 35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(centerX - 95, horizonY - 110); ctx.lineTo(centerX + 95, horizonY - 110);
      ctx.moveTo(centerX, horizonY - 200); ctx.lineTo(centerX, horizonY - 20);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = primaryColor;
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${id.toUpperCase()} GEOGRAPHIC DOME SCAN`, centerX, 140);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText("HOLOGRAPHIC VR 360 CYBER SCANNER", centerX, 175);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Setup ThreeJS Scene & WebGLRenderer
    const width = containerRef.current.clientWidth || 380;
    const height = containerRef.current.clientHeight || 210;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(70, width / height, 1, 1000);
    cameraRef.current = camera;
    camera.position.set(0, 0, 0.1); // Camera inside sphere

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    rendererRef.current = renderer;

    // Flush previous DOM elements
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // 2. Build Sphere Geometry (inverted)
    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    // 3. Load or Synthesize Texture with robust CORS handling
    let texture;
    if (vrMode === 'hologram') {
      setIsLoading(false);
      texture = generateProceduralCityTexture(cityId || 'general');
    } else {
      setIsLoading(true);
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous'); // CRITICAL: Fix CORS blocks for external CDNs!
      
      const url = panoramaData?.url || 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=2048&q=80';

      texture = loader.load(
        url,
        () => setIsLoading(false),
        undefined,
        (err) => {
          console.warn("Failed to load photo sphere texture, loading custom holographic scan fallback:", err);
          setIsLoading(false);
          // Fall back gracefully to the gorgeous cyberpunk coordinate scanner
          setVrMode('hologram');
          const fallback = generateProceduralCityTexture(cityId || 'general');
          sphereMaterialRef.current.map = fallback;
          sphereMaterialRef.current.needsUpdate = true;
        }
      );
    }

    const material = new THREE.MeshBasicMaterial({ map: texture });
    sphereMaterialRef.current = material;

    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    // 4. Interactive Drag Logic (Manual Orbit Controls)
    let isUserInteracting = false;
    let onPointerDownMouseX = 0;
    let onPointerDownMouseY = 0;
    let onPointerDownLon = 0;
    let onPointerDownLat = 0;
    let lon = 0;
    let lat = 0;

    const handlePointerDown = (event) => {
      isUserInteracting = true;
      const clientX = event.clientX || event.touches?.[0]?.clientX;
      const clientY = event.clientY || event.touches?.[0]?.clientY;

      onPointerDownMouseX = clientX;
      onPointerDownMouseY = clientY;
      onPointerDownLon = lon;
      onPointerDownLat = lat;
    };

    const handlePointerMove = (event) => {
      if (!isUserInteracting) return;
      const clientX = event.clientX || event.touches?.[0]?.clientX;
      const clientY = event.clientY || event.touches?.[0]?.clientY;

      lon = (onPointerDownMouseX - clientX) * 0.16 + onPointerDownLon;
      lat = (clientY - onPointerDownMouseY) * 0.16 + onPointerDownLat;
      lat = Math.max(-85, Math.min(85, lat));
    };

    const handlePointerUp = () => {
      isUserInteracting = false;
    };

    const handleWheel = (event) => {
      camera.fov += event.deltaY * 0.05;
      camera.fov = Math.max(30, Math.min(100, camera.fov));
      camera.updateProjectionMatrix();
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', handlePointerDown);
    dom.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    dom.addEventListener('touchstart', handlePointerDown);
    dom.addEventListener('touchmove', handlePointerMove);
    window.addEventListener('touchend', handlePointerUp);
    dom.addEventListener('wheel', handleWheel);

    // 5. Render Loop (NO React State updates inside to prevent loop crashes!)
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      if (isRotating && !isUserInteracting) {
        lon += 0.05; // Slow ambient orbit
      }

      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon);

      const target = new THREE.Vector3();
      target.x = 500 * Math.sin(phi) * Math.cos(theta);
      target.y = 500 * Math.cos(phi);
      target.z = 500 * Math.sin(phi) * Math.sin(theta);

      camera.lookAt(target);

      if (statsRef.current) {
        statsRef.current.innerText = `YAW: ${Math.round(lon % 360)}° | PITCH: ${Math.round(lat)}° | FOV: ${Math.round(camera.fov)}°`;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      window.removeEventListener('resize', handleResize);
      
      dom.removeEventListener('mousedown', handlePointerDown);
      dom.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      dom.removeEventListener('touchstart', handlePointerDown);
      dom.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
      dom.removeEventListener('wheel', handleWheel);

      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, [panoramaData, isRotating, vrMode, cityId]);

  const adjustZoom = (amount) => {
    if (!cameraRef.current) return;
    cameraRef.current.fov = Math.max(30, Math.min(100, cameraRef.current.fov + amount));
    cameraRef.current.updateProjectionMatrix();
  };

  const toggleFullscreen = () => {
    const el = containerRef.current?.parentElement;
    if (!el) return;

    if (!isFullscreen) {
      if (el.requestFullscreen) el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-[#020308] overflow-hidden flex flex-col group rounded-xl">
      
      {/* 1. Cyber HUD Overlay */}
      <div className="absolute top-3 left-3 right-3 z-20 pointer-events-none flex items-center justify-between">
        
        {/* Dynamic Telemetry HUD using direct DOM reference to bypass React render threads */}
        <div className="glass-panel backdrop-blur-md border-purple-500/20 bg-slate-950/65 py-1 px-2.5 flex items-center space-x-2 text-[8px] font-mono select-none">
          <Compass className="w-3 h-3 animate-spin-slow text-purple-500" />
          <span ref={statsRef} className="text-gray-400">YAW: 0° | PITCH: 0° | FOV: 70°</span>
          <span className="text-white/10">|</span>
          <span className={`animate-pulse uppercase tracking-widest font-black ${
            vrMode === 'hologram' ? 'text-purple-400' : panoramaData?.type === 'iframe' ? 'text-amber-400' : 'text-cyan-400'
          }`}>
            {vrMode === 'hologram' ? 'CYBER_SCAN' : panoramaData?.type === 'iframe' ? 'STREET_VIEW' : 'REAL_PHOTO'}
          </span>
        </div>

        {/* HUD control sets */}
        <div className="flex items-center space-x-1.5 pointer-events-auto select-none">
          <button
            onClick={() => setVrMode(prev => prev === 'real' ? 'hologram' : 'real')}
            className={`p-1.5 rounded bg-slate-900/70 border transition-all hover:bg-slate-900 shadow-md ${
              vrMode === 'hologram' ? 'text-purple-400 border-purple-500/35' : panoramaData?.type === 'iframe' ? 'text-amber-400 border-amber-500/35' : 'text-cyan-400 border-cyan-500/35'
            }`}
            title={vrMode === 'hologram' ? (panoramaData?.type === 'iframe' ? "Switch to Street View" : "Switch to Real Photo") : "Switch to Hologram Scan"}
          >
            <Layers className="w-3 h-3" />
          </button>

          <button
            onClick={() => setIsRotating(prev => !prev)}
            className={`p-1.5 rounded bg-slate-900/70 border transition-all hover:bg-slate-900 shadow-md ${
              isRotating ? 'text-purple-400 border-purple-500/25' : 'text-gray-500 border-white/5'
            }`}
            title="Auto rotation"
          >
            <RotateCw className={`w-3 h-3 ${isRotating ? 'animate-spin-slow text-purple-400' : ''}`} />
          </button>
          
          <button
            onClick={() => adjustZoom(-5)}
            className="p-1.5 rounded bg-slate-900/70 border border-white/5 text-gray-400 hover:text-white transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-3 h-3" />
          </button>
          <button
            onClick={() => adjustZoom(5)}
            className="p-1.5 rounded bg-slate-900/70 border border-white/5 text-gray-400 hover:text-white transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-3 h-3" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded bg-slate-900/70 border border-white/5 text-gray-400 hover:text-white transition-colors"
            title="Toggle VR Fullscreen"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 2. Loading state Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center space-y-2">
          <RefreshCw className="w-6 h-6 text-purple-500 animate-spin" />
          <span className="text-[8px] font-mono uppercase text-purple-400 tracking-widest font-black animate-pulse">CONNECTING TO PHOTO SPHERE SENSOR...</span>
        </div>
      )}

      {/* 3. Three.js canvas container mounting point OR dynamic iframe */}
      {vrMode === 'real' && panoramaData?.type === 'iframe' ? (
        <iframe
          src={panoramaData.url}
          className="w-full h-full border-0 select-none"
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={`${cityName} Street View`}
        ></iframe>
      ) : (
        <div 
          ref={containerRef} 
          className="w-full h-full bg-[#020308] cursor-grab active:cursor-grabbing"
        ></div>
      )}

    </div>
  );
};

export default PanoramaViewer;
