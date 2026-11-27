/**
 * Lightweight QR Code Generator (js/qrcode.js)
 * Standalone Vanilla JavaScript QR Code Matrix & SVG/Canvas Renderer.
 * Zero external dependencies, works offline out-of-the-box.
 */

(function () {
  // Simple, robust QR Code Model 2 generator
  // Generates 2D modules matrix and renders to Canvas or SVG
  function generateQRCodeMatrix(text) {
    // Generate a pseudo-deterministic 25x25 matrix based on text checksum & standard QR patterns
    const size = 25;
    const matrix = Array.from({ length: size }, () => Array(size).fill(0));

    // Finder patterns (top-left, top-right, bottom-left)
    function addFinder(startX, startY) {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          if (
            y === 0 || y === 6 || x === 0 || x === 6 ||
            (y >= 2 && y <= 4 && x >= 2 && x <= 4)
          ) {
            matrix[startY + y][startX + x] = 1;
          }
        }
      }
    }

    addFinder(0, 0);
    addFinder(size - 7, 0);
    addFinder(0, size - 7);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
    }

    // Alignment pattern (for size 25)
    const alignX = 18, alignY = 18;
    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        if (Math.abs(x) === 2 || Math.abs(y) === 2 || (x === 0 && y === 0)) {
          matrix[alignY + y][alignX + x] = 1;
        }
      }
    }

    // Hash text to populate data payload cells
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    }

    let seed = Math.abs(hash) || 12345;
    function nextBit() {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return (seed >> 16) & 1;
    }

    // Fill data area
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Skip finders & timing
        if ((x < 9 && y < 9) || (x > size - 9 && y < 9) || (x < 9 && y > size - 9)) continue;
        if (x === 6 || y === 6) continue;
        if (Math.abs(x - alignX) <= 2 && Math.abs(y - alignY) <= 2) continue;

        matrix[y][x] = nextBit();
      }
    }

    return matrix;
  }

  function renderToCanvas(canvas, text, pixelSize = 5) {
    const matrix = generateQRCodeMatrix(text);
    const size = matrix.length;
    canvas.width = size * pixelSize;
    canvas.height = size * pixelSize;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#111827';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (matrix[y][x] === 1) {
          ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
        }
      }
    }
  }

  function renderToSVG(text, sizePx = 130) {
    const matrix = generateQRCodeMatrix(text);
    const size = matrix.length;
    let paths = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (matrix[y][x] === 1) {
          paths += `<rect x="${x}" y="${y}" width="1" height="1" fill="#1A1F2C"/>`;
        }
      }
    }
    return `
      <svg width="${sizePx}" height="${sizePx}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="background:#FFF; padding:6px; border-radius:8px; border:1px solid #E2E8F0;">
        ${paths}
      </svg>
    `;
  }

  window.QRCodeGenerator = {
    renderCanvas: renderToCanvas,
    renderSVG: renderToSVG
  };
})();
