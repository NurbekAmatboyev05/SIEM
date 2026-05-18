/* ----------------------------------------------------
   AEGIS SIEM // CYBER GEOGRAPHIC VECTORED MAP ENGINE
   CUSTOM HIGH-PERFORMANCE DOT-MATRIX CANVAS ENGINE
   ---------------------------------------------------- */

(function() {
  
  // Normalized continental polygon coordinate structures
  const LANDMASSES = [
    // North America
    [[0.10, 0.18], [0.24, 0.18], [0.29, 0.24], [0.35, 0.28], [0.32, 0.36], [0.27, 0.38], [0.26, 0.48], [0.22, 0.48], [0.22, 0.43], [0.18, 0.40], [0.13, 0.34], [0.08, 0.25]],
    // South America
    [[0.26, 0.48], [0.31, 0.52], [0.34, 0.58], [0.36, 0.68], [0.34, 0.82], [0.30, 0.85], [0.27, 0.72], [0.23, 0.60]],
    // Greenland
    [[0.30, 0.08], [0.38, 0.08], [0.36, 0.16], [0.31, 0.15]],
    // Eurasia (Europe & Asia)
    [[0.42, 0.20], [0.55, 0.16], [0.70, 0.14], [0.86, 0.14], [0.90, 0.22], [0.92, 0.30], [0.86, 0.38], [0.84, 0.48], [0.76, 0.52], [0.70, 0.45], [0.65, 0.48], [0.56, 0.48], [0.52, 0.42], [0.46, 0.40], [0.43, 0.32]],
    // Africa
    [[0.43, 0.42], [0.52, 0.42], [0.58, 0.48], [0.60, 0.54], [0.58, 0.62], [0.52, 0.78], [0.48, 0.78], [0.44, 0.66], [0.40, 0.54]],
    // Australia
    [[0.78, 0.62], [0.86, 0.62], [0.88, 0.74], [0.80, 0.74]],
    // Madagascar
    [[0.58, 0.66], [0.60, 0.66], [0.59, 0.72], [0.57, 0.70]]
  ];

  // Established SOC target nodes
  const CITIES = {
    NewYork: { x: 0.26, y: 0.34, name: 'Washington [US_NODE_3]', ip: '192.168.1.182', zone: 'USA' },
    London: { x: 0.46, y: 0.28, name: 'London [EU_NODE_1]', ip: '82.165.92.110', zone: 'EU' },
    Frankfurt: { x: 0.50, y: 0.29, name: 'Frankfurt [EU_NODE_2]', ip: '10.100.8.4', zone: 'EU' },
    Shenzhen: { x: 0.78, y: 0.42, name: 'Shenzhen [APAC_NODE_5]', ip: '103.201.88.12', zone: 'APAC' },
    Tokyo: { x: 0.84, y: 0.36, name: 'Tokyo [APAC_NODE_1]', ip: '202.101.44.82', zone: 'APAC' },
    Sydney: { x: 0.84, y: 0.70, name: 'Sydney [APAC_NODE_4]', ip: '142.250.64.46', zone: 'APAC' },
    Moscow: { x: 0.58, y: 0.24, name: 'Moscow [RU_NODE_8]', ip: '45.143.203.88', zone: 'RU' }
  };

  // State parameters for Canvas drawings
  let canvas, ctx;
  let mapDottedMatrix = []; // precomputed dots
  let activeArcs = [];      // currently traveling arcs
  let activeRipples = [];   // ripples
  let width = 0;
  let height = 0;
  
  // Point-in-Polygon Check (Ray-Casting Algorithm)
  function isLandPoint(x, y) {
    for (let l = 0; l < LANDMASSES.length; l++) {
      const polygon = LANDMASSES[l];
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i][0], yi = polygon[i][1];
        const xj = polygon[j][0], yj = polygon[j][1];
        
        const intersect = ((yi > y) !== (yj > y)) && 
                          (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
      }
      if (inside) return true;
    }
    return false;
  }

  // Pre-calculate world grid matrix to avoid expensive calculations on every frame loop
  function computeMapMatrix() {
    mapDottedMatrix = [];
    // Dynamic grid spacing based on size
    const spacingX = width / 75; 
    const spacingY = height / 36;
    
    for (let x = 0; x < width; x += spacingX) {
      for (let y = 0; y < height; y += spacingY) {
        const normX = x / width;
        const normY = y / height;
        
        const land = isLandPoint(normX, normY);
        mapDottedMatrix.push({
          x: x,
          y: y,
          isLand: land
        });
      }
    }
  }

  // Draw background continent grids
  function drawWorldDots() {
    ctx.fillStyle = 'rgba(0, 240, 255, 0.08)'; // faint ocean background
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    
    mapDottedMatrix.forEach(dot => {
      if (dot.isLand) {
        // Glowing cyan dot matrix for landmasses
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 1.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 240, 255, 0.28)';
        ctx.fill();
      } else {
        // Tiny dots for oceans
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 0.7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
        ctx.fill();
      }
    });
  }

  // Draw core SOC nodes
  function drawCityNodes() {
    Object.keys(CITIES).forEach(key => {
      const city = CITIES[key];
      const screenX = city.x * width;
      const screenY = city.y * height;
      
      // Node halo rings
      ctx.beginPath();
      ctx.arc(screenX, screenY, 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 102, 0.15)';
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.8)';
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();
      
      // Core glowing center
      ctx.beginPath();
      ctx.arc(screenX, screenY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'var(--color-neon-emerald)';
      ctx.shadowColor = 'var(--color-neon-emerald)';
      ctx.shadowBlur = 6;
      ctx.fill();
      
      // Reset shadows
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      
      // Small floating text labels
      ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
      ctx.font = '600 7px var(--font-header)';
      ctx.textAlign = 'center';
      ctx.fillText(key.toUpperCase(), screenX, screenY - 9);
    });
  }

  // Quadratic Bezier paths calculator
  function getQuadraticBezierPoint(p0, p1, p2, t) {
    const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
    const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
    return { x, y };
  }

  // Dynamic arcs drawer
  function drawActiveArcs() {
    ctx.lineWidth = 1.6;
    
    activeArcs.forEach((arc, index) => {
      const p0 = { x: arc.src.x * width, y: arc.src.y * height };
      const p2 = { x: arc.target.x * width, y: arc.target.y * height };
      
      // Control node: mid point shifted high into negative space to simulate trajectory arcs
      const midX = (p0.x + p2.x) / 2;
      const midY = Math.min(p0.y, p2.y) - 65; // arc height
      const p1 = { x: midX, y: midY };
      
      // Arc coloring gradient
      const gradient = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
      if (arc.severity === 'critical') {
        gradient.addColorStop(0, 'rgba(255, 0, 60, 0.15)');
        gradient.addColorStop(0.5, 'rgba(255, 0, 60, 0.85)');
        gradient.addColorStop(1, 'rgba(255, 0, 60, 0.15)');
        ctx.strokeStyle = gradient;
        ctx.shadowColor = 'rgba(255, 0, 60, 0.4)';
      } else {
        gradient.addColorStop(0, 'rgba(255, 170, 0, 0.15)');
        gradient.addColorStop(0.5, 'rgba(255, 170, 0, 0.85)');
        gradient.addColorStop(1, 'rgba(255, 170, 0, 0.15)');
        ctx.strokeStyle = gradient;
        ctx.shadowColor = 'rgba(255, 170, 0, 0.4)';
      }
      
      // Draw bezier line path
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
      ctx.stroke();
      ctx.shadowBlur = 0; // reset
      
      // Draw animated particle
      arc.t += arc.speed;
      if (arc.t > 1.0) {
        // Particle arrived! Spawn concentric shockwave ripple
        createShockwave(p2.x, p2.y, arc.severity);
        // Remove arc
        activeArcs.splice(index, 1);
        return;
      }
      
      const particle = getQuadraticBezierPoint(p0, p1, p2, arc.t);
      
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = arc.severity === 'critical' ? 'var(--color-neon-crimson)' : 'var(--color-neon-amber)';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0; // reset
    });
  }

  // Shockwave circles drawer
  function createShockwave(x, y, severity) {
    activeRipples.push({
      x: x,
      y: y,
      r: 1,
      maxR: 35,
      alpha: 1.0,
      severity: severity
    });
  }

  function drawRipples() {
    activeRipples.forEach((rip, index) => {
      rip.r += 1.2;
      rip.alpha -= 0.035;
      
      if (rip.alpha <= 0) {
        activeRipples.splice(index, 1);
        return;
      }
      
      ctx.strokeStyle = rip.severity === 'critical' ? 
                       `rgba(255, 0, 60, ${rip.alpha})` : 
                       `rgba(255, 170, 0, ${rip.alpha})`;
      ctx.lineWidth = 1.5;
      
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
      ctx.stroke();
    });
  }


  // --- Telemetry Sync Engine ---
  function updateTelemetryOverlay(src, target, severity) {
    const box = document.getElementById('map-telemetry-box');
    if (!box) return;
    
    // Animate glow borders
    if (severity === 'critical') {
      box.className = 'map-data-overlay glowing-critical';
    } else {
      box.className = 'map-data-overlay';
    }
    
    // Bind random or computed values
    document.getElementById('telemetry-src-ip').textContent = src.ip || '185.220.101.9';
    document.getElementById('telemetry-location').textContent = src.city || 'Shenzhen, China';
    document.getElementById('telemetry-target').textContent = target.name || 'Washington, USA';
    
    const exploitName = severity === 'critical' ? 'Exploit SQL Injection (Port 5432)' : 'Anomalous SSH Port Scan (Port 22)';
    const speedText = severity === 'critical' ? '82ms / 1.2 Mbps' : '185ms / 12.8 Kbps';
    const statusText = severity === 'critical' ? 'ATTACK DEFLECTED - IP BLACKLISTED' : 'MONITORING INTEL - ENFORCING SHIELDS';
    
    document.getElementById('telemetry-type').textContent = exploitName;
    document.getElementById('telemetry-speed').textContent = speedText;
    
    const badge = document.getElementById('telemetry-status');
    badge.textContent = statusText;
    
    if (severity === 'critical') {
      badge.style.borderColor = 'var(--color-neon-crimson)';
      badge.style.color = 'var(--color-neon-crimson)';
      badge.style.background = 'rgba(255, 0, 60, 0.15)';
    } else {
      badge.style.borderColor = 'var(--color-neon-amber)';
      badge.style.color = 'var(--color-neon-amber)';
      badge.style.background = 'rgba(255, 170, 0, 0.15)';
    }
  }


  // --- Export APIs globally ---
  window.siemMap = {
    
    // Draw Bezier attack trajectory
    drawAttackArc: function(srcObj, targetObj, severity = 'warning') {
      // Coordinate inputs are normalized (0.0 to 1.0)
      activeArcs.push({
        src: srcObj,
        target: targetObj,
        severity: severity,
        t: 0,
        speed: 0.012 // animation tick rate
      });
      
      // Update Telemetry overlays
      updateTelemetryOverlay(srcObj, targetObj, severity);
    },
    
    // Purge canvas Arcs
    clearActiveArcs: function() {
      activeArcs = [];
      activeRipples = [];
    }
  };


  // --- Animation loop frames ---
  function renderFrame() {
    ctx.clearRect(0, 0, width, height);
    
    // 1. Draw glowing dot continents map
    drawWorldDots();
    
    // 2. Draw static target nodes
    drawCityNodes();
    
    // 3. Draw Bezier threat arcs
    drawActiveArcs();
    
    // 4. Draw shockwave ripples
    drawRipples();
    
    requestAnimationFrame(renderFrame);
  }

  // --- Resize Canvas nodes ---
  function handleResize() {
    const parent = canvas.parentElement;
    width = parent.clientWidth;
    height = parent.clientHeight || 300; // safety fallback
    
    canvas.width = width;
    canvas.height = height;
    
    computeMapMatrix();
  }

  // Initialize Canvas
  document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('attack-map-canvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    
    // Force sizing
    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Seed initial periodic map attacks for cyber engagement!
    setInterval(() => {
      // Avoid firing map arcs if locked down or empty
      if (document.getElementById('lockdown-overlay').classList.contains('hidden')) {
        const keys = Object.keys(CITIES);
        // Exclude Moscow as victim since it acts as threat source here
        const filteredKeys = keys.filter(k => k !== 'Moscow');
        
        const victimKey = filteredKeys[Math.floor(Math.random() * filteredKeys.length)];
        const victim = CITIES[victimKey];
        
        // Attacker points
        const attackers = [
          { x: 0.58, y: 0.24, ip: '45.143.203.11', city: 'Moscow, RU' },
          { x: 0.78, y: 0.42, ip: '103.201.88.92', city: 'Shenzhen, CN' },
          { x: 0.44, y: 0.58, ip: '197.201.12.8', city: 'Lagos, NG' }
        ];
        
        const attacker = attackers[Math.floor(Math.random() * attackers.length)];
        
        // Randomize threat level
        const level = Math.random() > 0.75 ? 'critical' : 'warning';
        
        // Fire attack on map
        window.siemMap.drawAttackArc(attacker, victim, level);
      }
    }, 9000); // Fires every 9 seconds automatically
    
    // Start main animation
    renderFrame();
  });

})();
