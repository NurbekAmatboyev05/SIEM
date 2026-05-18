/* ----------------------------------------------------
   AEGIS SIEM // CYBER ANALYTICS & CHARTING ENGINE
   DYNAMICS DOCK-BOUND REALTIME GLOWING SVG CHARTS
   ---------------------------------------------------- */

(function() {

  // Event telemetry sparkline data history
  const sparklineData = [10, 15, 12, 18, 22, 19, 25, 22, 28, 32, 29, 36, 42, 38, 45];
  const maxSparkPoints = 15;

  // Failed login attempts over 12 hour span
  const failedHoursData = [8, 14, 28, 12, 6, 22, 38, 42, 18, 10, 24, 15];

  // --- Initialize SVGs ---
  function initSparkline() {
    const container = document.getElementById('sparkline-events');
    if (!container) return;
    
    // Draw SVG inline
    container.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 100 24" preserveAspectRatio="none">
        <defs>
          <linearGradient id="spark-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--color-neon-emerald)" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="var(--color-neon-emerald)" stop-opacity="0"/>
          </linearGradient>
          <filter id="spark-glow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="0.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <path id="sparkline-fill-path" d="" fill="url(#spark-grad)"></path>
        <path id="sparkline-stroke-path" d="" fill="none" stroke="var(--color-neon-emerald)" stroke-width="1.2" filter="url(#spark-glow)"></path>
      </svg>
    `;
    
    updateSparklineUI();
  }

  function updateSparklineUI() {
    const strokePath = document.getElementById('sparkline-stroke-path');
    const fillPath = document.getElementById('sparkline-fill-path');
    if (!strokePath || !fillPath) return;
    
    const w = 100;
    const h = 24;
    const padding = 1;
    
    const minVal = Math.min(...sparklineData);
    const maxVal = Math.max(...sparklineData);
    const range = (maxVal - minVal) || 1;
    
    let pathD = '';
    let fillD = '';
    
    sparklineData.forEach((val, idx) => {
      const x = (idx / (maxSparkPoints - 1)) * w;
      // Invert Y coordinates since SVG 0 is at top
      const y = h - padding - ((val - minVal) / range) * (h - padding * 2);
      
      if (idx === 0) {
        pathD += `M ${x} ${y}`;
        fillD += `M ${x} ${h} L ${x} ${y}`;
      } else {
        pathD += ` L ${x} ${y}`;
        fillD += ` L ${x} ${y}`;
      }
      
      if (idx === sparklineData.length - 1) {
        fillD += ` L ${x} ${h} Z`;
      }
    });
    
    strokePath.setAttribute('d', pathD);
    fillPath.setAttribute('d', fillD);
  }

  // Add dynamic nodes values inside Sparklines loop
  function tickSparklineData() {
    // Push new value, pop oldest
    const lastVal = sparklineData[sparklineData.length - 1];
    const fluctuation = Math.floor(Math.random() * 12 - 5); // fluctuate
    const newVal = Math.max(8, Math.min(80, lastVal + fluctuation));
    
    sparklineData.push(newVal);
    if (sparklineData.length > maxSparkPoints) {
      sparklineData.shift();
    }
    
    updateSparklineUI();
    
    // Update raw datarate speeds dynamically on HUD Cards footer
    const dataRateNode = document.getElementById('data-rate');
    if (dataRateNode) {
      const dataRate = (35 + Math.random() * 15).toFixed(1);
      dataRateNode.textContent = `${dataRate} MB/s`;
    }
  }


  // --- SVG Failed Login Bar Chart ---
  function initFailedLoginsChart() {
    const svg = document.getElementById('failed-logins-svg-chart');
    if (!svg) return;
    
    svg.innerHTML = `
      <defs>
        <linearGradient id="bar-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--color-neon-crimson)"/>
          <stop offset="100%" stop-color="var(--color-neon-amber)"/>
        </linearGradient>
        <filter id="bar-glow">
          <feGaussianBlur stdDeviation="1.2" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <g id="bars-group"></g>
    `;
    
    updateFailedLoginsUI();
  }

  function updateFailedLoginsUI() {
    const group = document.getElementById('bars-group');
    if (!group) return;
    
    group.innerHTML = '';
    
    const svgW = 200;
    const svgH = 60;
    const paddingX = 12;
    const paddingBottom = 4;
    
    const maxVal = Math.max(...failedHoursData) || 1;
    const barWidth = (svgW - paddingX * 2) / failedHoursData.length - 4;
    
    failedHoursData.forEach((val, idx) => {
      const x = paddingX + idx * (barWidth + 4);
      // Scaled height
      const h = (val / maxVal) * (svgH - paddingBottom - 10);
      const y = svgH - paddingBottom - h;
      
      // Draw background bar guides
      const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      bgRect.setAttribute('x', x);
      bgRect.setAttribute('y', 4);
      bgRect.setAttribute('width', barWidth);
      bgRect.setAttribute('height', svgH - paddingBottom - 4);
      bgRect.setAttribute('fill', 'rgba(255, 255, 255, 0.02)');
      bgRect.setAttribute('rx', '1');
      group.appendChild(bgRect);
      
      // Draw active glowing data bars
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', barWidth);
      rect.setAttribute('height', h);
      rect.setAttribute('fill', 'url(#bar-grad)');
      rect.setAttribute('filter', 'url(#bar-glow)');
      rect.setAttribute('rx', '1');
      rect.style.transition = 'height 0.5s ease, y 0.5s ease';
      
      // Mouse interactive hovering tooltips
      rect.addEventListener('mouseenter', () => {
        rect.setAttribute('fill', 'var(--color-accent-cyan)');
        rect.setAttribute('filter', 'drop-shadow(0 0 4px var(--color-accent-cyan))');
      });
      rect.addEventListener('mouseleave', () => {
        rect.setAttribute('fill', 'url(#bar-grad)');
        rect.removeAttribute('filter');
        rect.setAttribute('filter', 'url(#bar-glow)');
      });
      
      group.appendChild(rect);
    });
  }

  // Update failed logins hourly loops
  function tickFailedLoginsData() {
    // Fluctuate
    const lastHour = failedHoursData[failedHoursData.length - 1];
    const shift = Math.floor(Math.random()*16 - 8);
    const newVal = Math.max(2, Math.min(50, lastHour + shift));
    
    failedHoursData.push(newVal);
    failedHoursData.shift();
    
    updateFailedLoginsUI();
    
    // Update maximum concurrency failures text indicators
    const maxFailedTextNode = document.getElementById('stat-max-failed');
    if (maxFailedTextNode) {
      const maxVal = Math.max(...failedHoursData);
      maxFailedTextNode.textContent = `${maxVal} Attempt/Hr`;
    }
  }


  // --- SVG Radial Threat Indices animation loops ---
  function tickRadialIndices() {
    const radCrit = document.getElementById('radial-critical');
    const radWarn = document.getElementById('radial-warning');
    const radSafe = document.getElementById('radial-safe');
    
    if (!radCrit || !radWarn || !radSafe) return;
    
    // Animate circular dashboard metrics (Stroke offsets calculations)
    // Critical (base dasharray: 251.2)
    const critOffset = 180 + Math.floor(Math.random() * 30 - 15);
    radCrit.style.strokeDashoffset = critOffset;
    
    // Warning (base dasharray: 201)
    const warnOffset = 110 + Math.floor(Math.random() * 20 - 10);
    radWarn.style.strokeDashoffset = warnOffset;
    
    // Safe (base dasharray: 150.7)
    const safeOffset = 25 + Math.floor(Math.random() * 10 - 5);
    radSafe.style.strokeDashoffset = safeOffset;
  }


  // --- Run Chart Intervals ---
  document.addEventListener('DOMContentLoaded', () => {
    initSparkline();
    initFailedLoginsChart();
    
    // High-frequency sparkline updates (every 2.5 seconds)
    setInterval(tickSparklineData, 2500);
    
    // Heatmap bar chart updates (every 6 seconds)
    setInterval(tickFailedLoginsData, 6000);
    
    // Radial gauge updates (every 4 seconds)
    setInterval(tickRadialIndices, 4000);
  });

})();
