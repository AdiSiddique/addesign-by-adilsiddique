const fs = require('fs');
const d = require('../portfolio_paths.json');

let svg = '<svg viewBox="0 0 690 170" class="portfolio-word-svg" preserveAspectRatio="xMidYMid meet" aria-label="PORTFOLIO">\n';
svg += '  <defs>\n';
svg += '    <linearGradient id="portGrad" x1="0" y1="0" x2="0" y2="1">\n';
svg += '      <stop offset="0%" stop-color="#ff3646" />\n';
svg += '      <stop offset="50%" stop-color="#d71727" />\n';
svg += '      <stop offset="100%" stop-color="#780812" />\n';
svg += '    </linearGradient>\n';
svg += '    <linearGradient id="portLaser" x1="0" y1="0" x2="1" y2="1">\n';
svg += '      <stop offset="0%" stop-color="#ffffff" />\n';
svg += '      <stop offset="60%" stop-color="#ff99aa" />\n';
svg += '      <stop offset="100%" stop-color="#ff2244" />\n';
svg += '    </linearGradient>\n';
svg += '    <filter id="portGlow" x="-30%" y="-30%" width="160%" height="160%">\n';
svg += '      <feGaussianBlur stdDeviation="5" result="blur" />\n';
svg += '      <feMerge>\n';
svg += '        <feMergeNode in="blur" />\n';
svg += '        <feMergeNode in="blur" />\n';
svg += '        <feMergeNode in="SourceGraphic" />\n';
svg += '      </feMerge>\n';
svg += '    </filter>\n';
svg += '  </defs>\n';

d.paths.forEach((p, i) => {
  svg += `  <g class="port-char port-char-${i}" data-index="${i}" data-char="${p.char}">\n`;
  svg += `    <path class="port-fill" d="${p.d}" fill="url(#portGrad)" />\n`;
  svg += `    <path class="port-stroke-glow" d="${p.d}" fill="none" stroke="#ff2244" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="1000" />\n`;
  svg += `    <path class="port-stroke-core" d="${p.d}" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1000" />\n`;
  svg += `  </g>\n`;
});
svg += '</svg>';

fs.writeFileSync('public/portfolio-svg.html', svg);
console.log('portfolio-svg.html written, length:', svg.length);
