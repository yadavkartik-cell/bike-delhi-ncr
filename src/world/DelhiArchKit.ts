import * as THREE from "three";

export interface DelhiMaterialLibrary {
  zones: THREE.MeshStandardMaterial[]; // 0..5 matching merge_heights_and_slice.py
  roof: THREE.MeshStandardMaterial;
  roofTerracotta: THREE.MeshStandardMaterial;
  road: THREE.MeshStandardMaterial;
  bridgeDeck: THREE.MeshStandardMaterial;
  ground: THREE.MeshStandardMaterial;
  park: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  sandstoneRed: THREE.MeshStandardMaterial;
  sandstoneBuff: THREE.MeshStandardMaterial;
  brickHeritage: THREE.MeshStandardMaterial;
  marbleWhite: THREE.MeshStandardMaterial;
  cpStucco: THREE.MeshStandardMaterial;
  concreteViaduct: THREE.MeshStandardMaterial;
  metroBlue: THREE.MeshStandardMaterial;
  metroYellow: THREE.MeshStandardMaterial;
  metroRapid: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  windowEmissiveMats: THREE.MeshStandardMaterial[];
  updateWater: (timeSec: number) => void;
  setNightFactor: (factor: number) => void;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

/** Converts a grayscale height canvas into a tangent-space normal CanvasTexture. */
function heightCanvasToNormal(heightCanvas: HTMLCanvasElement, strength = 3.2): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext("2d")!;
  const src = ctx.getImageData(0, 0, w, h).data;
  const [outCanvas, outCtx] = makeCanvas(w, h);
  const out = outCtx.createImageData(w, h);
  const dst = out.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nx = -dx;
      const ny = dy;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(out, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 16;
  return tex;
}

function finalizeColorTex(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 16;
  return tex;
}

function finalizeLinearTex(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 16;
  return tex;
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildFacadeTextureSet(
  zone: number,
  maxAnisotropy: number
): {
  mat: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
} {
  const W = 512;
  const H = 512;
  const [albedoC, a] = makeCanvas(W, H);
  const [heightC, h] = makeCanvas(W, H);
  const [roughC, r] = makeCanvas(W, H);
  const [emisC, e] = makeCanvas(W, H);
  const rnd = seededRand(1000 + zone * 7919);

  // Base clear
  h.fillStyle = "#c0c0c0";
  h.fillRect(0, 0, W, H);
  r.fillStyle = "#cfcfcf";
  r.fillRect(0, 0, W, H);
  e.fillStyle = "#000000";
  e.fillRect(0, 0, W, H);

  if (zone === 1) {
    // CONNAUGHT PLACE: Ivory Georgian stucco, arched ground arcade, green heritage shop fascia, fluted pilasters
    a.fillStyle = "#f2ece0";
    a.fillRect(0, 0, W, H);

    // Subtle lime-plaster grain
    for (let i = 0; i < 4200; i++) {
      const gx = rnd() * W;
      const gy = rnd() * H;
      const v = 225 + Math.floor(rnd() * 24);
      a.fillStyle = `rgba(${v},${v - 5},${v - 14},0.16)`;
      a.fillRect(gx, gy, 3, 3);
    }

    // Horizontal cornices / entablatures (4 bays across, 2 grand storeys + cornice)
    a.fillStyle = "#e7dfd0";
    a.fillRect(0, 0, W, 38);
    h.fillStyle = "#ffffff";
    h.fillRect(0, 0, W, 18);
    a.fillStyle = "#d5cbb8";
    a.fillRect(0, 34, W, 6);

    // Rooftop balustrade openings
    for (let i = 0; i < 16; i++) {
      const bx = i * 32 + 6;
      a.fillStyle = "#8a857c";
      a.fillRect(bx, 10, 18, 22);
      h.fillStyle = "#3a3a3a";
      h.fillRect(bx, 10, 18, 22);
    }

    // Upper storey Georgian windows (2 rows x 4 cols)
    for (let row = 0; row < 2; row++) {
      const wy = row === 0 ? 78 : 204;
      const wh = 82;
      // Sill molding
      a.fillStyle = "#ded5c4";
      a.fillRect(0, wy + wh, W, 10);
      h.fillStyle = "#efefef";
      h.fillRect(0, wy + wh, W, 10);

      for (let col = 0; col < 4; col++) {
        const wx = col * 128 + 30;
        const ww = 68;
        // Fluted Doric pilaster between bays
        a.fillStyle = "#ece5d6";
        a.fillRect(col * 128 + 2, 40, 20, H - 40);
        h.fillStyle = "#f4f4f4";
        h.fillRect(col * 128 + 2, 40, 20, H - 40);
        for (let fl = 0; fl < 3; fl++) {
          a.fillStyle = "rgba(120,112,96,0.18)";
          a.fillRect(col * 128 + 6 + fl * 5, 44, 2, H - 48);
        }

        // Recessed window opening + green louvered shutters
        a.fillStyle = "#3a5646";
        a.fillRect(wx - 12, wy, 12, wh);
        a.fillRect(wx + ww, wy, 12, wh);

        const grad = a.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, "#1d2c36");
        grad.addColorStop(0.5, "#334d5b");
        grad.addColorStop(1, "#1b2830");
        a.fillStyle = grad;
        a.fillRect(wx, wy, ww, wh);
        h.fillStyle = "#222222";
        h.fillRect(wx, wy, ww, wh);
        r.fillStyle = "#262626";
        r.fillRect(wx, wy, ww, wh);

        // White Georgian mullion grid
        a.fillStyle = "#f2ede2";
        a.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        a.fillRect(wx, wy + wh / 3 - 2, ww, 4);
        a.fillRect(wx, wy + (2 * wh) / 3 - 2, ww, 4);

        // Subtle warm interior glow at night
        if (rnd() > 0.28) {
          e.fillStyle = rnd() > 0.4 ? "#ffcf86" : "#ffe2b0";
          e.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);
        }
      }
    }

    // Iconic Connaught Place Dark-Green & Gold Heritage Shop Signboard Band
    a.fillStyle = "#143d2c";
    a.fillRect(0, 314, W, 38);
    h.fillStyle = "#e0e0e0";
    h.fillRect(0, 314, W, 38);
    a.fillStyle = "#d9b45b";
    a.fillRect(0, 316, W, 3);
    a.fillRect(0, 348, W, 3);
    a.font = "bold 17px Georgia, serif";
    a.textAlign = "center";
    a.fillStyle = "#f2d68a";
    const labels = ["KHADI INDIA", "WENGER'S", "COFFEE HOUSE", "CONNAUGHT"];
    for (let col = 0; col < 4; col++) {
      a.fillText(labels[col], col * 128 + 64, 339);
    }

    // Ground-floor deep arched shadowed colonnade walkways!
    for (let col = 0; col < 4; col++) {
      const cx = col * 128 + 64;
      a.fillStyle = "#202124";
      a.beginPath();
      a.arc(cx, 424, 42, Math.PI, 0, false);
      a.lineTo(cx + 42, H);
      a.lineTo(cx - 42, H);
      a.closePath();
      a.fill();

      h.fillStyle = "#0b0b0b";
      h.beginPath();
      h.arc(cx, 424, 42, Math.PI, 0, false);
      h.lineTo(cx + 42, H);
      h.lineTo(cx - 42, H);
      h.closePath();
      h.fill();

      // Warm lit arcade interior glow
      const glow = e.createRadialGradient(cx, 455, 8, cx, 455, 48);
      glow.addColorStop(0, "rgba(255,204,128,0.85)");
      glow.addColorStop(1, "rgba(255,180,90,0.05)");
      e.fillStyle = glow;
      e.fillRect(cx - 40, 390, 80, 122);
    }
  } else if (zone === 2) {
    // LUTYENS' DELHI / BHAWANS: Red & Buff Agra Sandstone, recessed verandas, grand colonnades
    a.fillStyle = "#c99b72";
    a.fillRect(0, 0, W, H);
    // Red Dholpur sandstone dado base
    a.fillStyle = "#9b503b";
    a.fillRect(0, 340, W, H - 340);

    // Ashlar stone block courses
    for (let row = 0; row < 16; row++) {
      const y = row * 32;
      a.strokeStyle = "rgba(70,40,28,0.22)";
      a.lineWidth = 2;
      a.beginPath();
      a.moveTo(0, y);
      a.lineTo(W, y);
      a.stroke();
      const offset = (row % 2) * 32;
      for (let col = 0; col < 8; col++) {
        const x = col * 64 + offset;
        a.fillStyle = rnd() > 0.5 ? "rgba(255,235,210,0.06)" : "rgba(60,30,18,0.06)";
        a.fillRect(x, y, 64, 32);
        a.beginPath();
        a.moveTo(x, y);
        a.lineTo(x, y + 32);
        a.stroke();
      }
    }

    // Deep sandstone cornice overhang (chajja)
    a.fillStyle = "#8a4633";
    a.fillRect(0, 44, W, 16);
    a.fillStyle = "rgba(0,0,0,0.22)";
    a.fillRect(0, 60, W, 14);
    h.fillStyle = "#ffffff";
    h.fillRect(0, 40, W, 20);

    // Tall recessed windows
    for (let row = 0; row < 3; row++) {
      const wy = 90 + row * 142;
      for (let col = 0; col < 4; col++) {
        const wx = col * 128 + 34;
        a.fillStyle = "#7c3f2e";
        a.fillRect(wx - 6, wy - 6, 72, 100);
        h.fillStyle = "#dcdcdc";
        h.fillRect(wx - 6, wy - 6, 72, 100);

        a.fillStyle = "#222a33";
        a.fillRect(wx, wy, 60, 88);
        h.fillStyle = "#181818";
        h.fillRect(wx, wy, 60, 88);
        r.fillStyle = "#2c2c2c";
        r.fillRect(wx, wy, 60, 88);

        a.fillStyle = "#a37b5a";
        a.fillRect(wx + 28, wy, 4, 88);
        a.fillRect(wx, wy + 42, 60, 4);

        if (rnd() > 0.45) {
          e.fillStyle = "#ffca7a";
          e.fillRect(wx + 3, wy + 3, 54, 82);
        }
      }
    }
  } else if (zone === 3) {
    // OLD DELHI / CHANDNI CHOWK: Colorful weathered shopfronts, metal shutters, carved balconies
    const shopPalette = ["#d98a5f", "#c95b48", "#d9b45b", "#5c8c9c", "#d6cbb6", "#a86d88"];
    for (let col = 0; col < 4; col++) {
      const sx = col * 128;
      a.fillStyle = shopPalette[(col + Math.floor(rnd() * 3)) % shopPalette.length];
      a.fillRect(sx, 0, 128, H);
      // Aging patina streaks
      for (let i = 0; i < 60; i++) {
        a.fillStyle = "rgba(40,30,22,0.06)";
        a.fillRect(sx + rnd() * 124, rnd() * H, 4, 24 + rnd() * 48);
      }

      // Upper 2 floors with balconies (jharokhas)
      for (let row = 0; row < 2; row++) {
        const wy = 44 + row * 145;
        // Balcony slab & railing
        a.fillStyle = "#6c6258";
        a.fillRect(sx + 8, wy + 82, 112, 16);
        h.fillStyle = "#f2f2f2";
        h.fillRect(sx + 8, wy + 82, 112, 16);
        for (let b = 0; b < 9; b++) {
          a.fillStyle = "#3f3833";
          a.fillRect(sx + 14 + b * 12, wy + 60, 4, 24);
        }
        // Window/door
        a.fillStyle = "#26282e";
        a.fillRect(sx + 30, wy, 68, 82);
        h.fillStyle = "#252525";
        h.fillRect(sx + 30, wy, 68, 82);
        r.fillStyle = "#343434";
        r.fillRect(sx + 30, wy, 68, 82);
        if (rnd() > 0.35) {
          e.fillStyle = rnd() > 0.5 ? "#ffb763" : "#ffe1a6";
          e.fillRect(sx + 34, wy + 4, 60, 72);
        }
      }

      // Vibrant painted shop fascia
      const fasciaCols = ["#a62626", "#1c4a8a", "#d48d1e", "#1e6644"];
      a.fillStyle = fasciaCols[col % fasciaCols.length];
      a.fillRect(sx + 4, 344, 120, 42);
      a.fillStyle = "#f7eed6";
      a.font = "bold 14px sans-serif";
      a.textAlign = "center";
      a.fillText(["PARATHE", "SAREE HOUSE", "HALDIRAM", "JEWELLERS"][col], sx + 64, 370);

      // Corrugated steel shutter / open bazaar glow
      const open = rnd() > 0.35;
      if (open) {
        a.fillStyle = "#2e241b";
        a.fillRect(sx + 12, 392, 104, 120);
        e.fillStyle = "#ffcb7c";
        e.fillRect(sx + 16, 398, 96, 108);
      } else {
        a.fillStyle = "#6c7278";
        a.fillRect(sx + 12, 392, 104, 120);
        for (let sy = 396; sy < 512; sy += 6) {
          a.fillStyle = "rgba(0,0,0,0.22)";
          a.fillRect(sx + 12, sy, 104, 2);
        }
      }
    }
  } else if (zone === 4) {
    // DLF CYBERHUB GURUGRAM: Ultra-crisp reflective blue-silver curtain wall glazing
    a.fillStyle = "#2e5478";
    a.fillRect(0, 0, W, H);
    r.fillStyle = "#1c1c1c"; // Glossy glass
    r.fillRect(0, 0, W, H);

    const cols = 8;
    const rows = 4;
    const cw = W / cols;
    const rh = H / rows;

    for (let row = 0; row < rows; row++) {
      // Spandrel glass band
      a.fillStyle = "#1c334a";
      a.fillRect(0, row * rh, W, 28);
      r.fillStyle = "#484848";
      r.fillRect(0, row * rh, W, 28);

      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = row * rh + 28;
        const grad = a.createLinearGradient(x, y, x + cw, y + rh - 28);
        const shade = rnd() * 24;
        grad.addColorStop(0, `rgb(${70 + shade},${128 + shade},${178 + shade})`);
        grad.addColorStop(0.55, `rgb(${44 + shade},${88 + shade},${132 + shade})`);
        grad.addColorStop(1, `rgb(${28 + shade},${58 + shade},${92 + shade})`);
        a.fillStyle = grad;
        a.fillRect(x + 2, y + 2, cw - 4, rh - 32);

        // Interior blinds & office lighting illusion
        if (rnd() > 0.35) {
          e.fillStyle = rnd() > 0.25 ? "#cde7ff" : "#ffe6b8";
          e.fillRect(x + 6, y + 10, cw - 12, rh - 52);
        }
      }
      // Horizontal anodized aluminum mullion
      a.fillStyle = "#9ab0c4";
      a.fillRect(0, row * rh, W, 4);
      h.fillStyle = "#f2f2f2";
      h.fillRect(0, row * rh, W, 4);
      r.fillStyle = "#7a7a7a";
      r.fillRect(0, row * rh, W, 4);
    }
    for (let col = 0; col < cols; col++) {
      a.fillStyle = "#9ab0c4";
      a.fillRect(col * cw, 0, 4, H);
      h.fillStyle = "#f2f2f2";
      h.fillRect(col * cw, 0, 4, H);
    }
  } else if (zone === 5) {
    // BARAKHAMBA ROAD MODERN NCR HIGH-RISES: Concrete/travertine piers + ribbon glass
    a.fillStyle = "#cfc8bc";
    a.fillRect(0, 0, W, H);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      // Dark tinted ribbon glazing
      a.fillStyle = "#2b3b4a";
      a.fillRect(0, y + 28, W, 72);
      r.fillStyle = "#242424";
      r.fillRect(0, y + 28, W, 72);
      h.fillStyle = "#323232";
      h.fillRect(0, y + 28, W, 72);
      for (let col = 0; col < 8; col++) {
        const x = col * 64;
        // Thin vertical mullion
        a.fillStyle = "#5a636b";
        a.fillRect(x, y + 28, 3, 72);
        if (rnd() > 0.35) {
          e.fillStyle = rnd() > 0.35 ? "#ffdba3" : "#cfe4ff";
          e.fillRect(x + 6, y + 34, 52, 60);
        }
      }
      // Concrete vertical fin piers every 2 bays
      for (let p = 0; p < 4; p++) {
        a.fillStyle = "#d9d2c7";
        a.fillRect(p * 128, y, 16, 128);
        h.fillStyle = "#f4f4f4";
        h.fillRect(p * 128, y, 16, 128);
      }
    }
  } else {
    // ZONE 0: Standard South Delhi / DDA Flats — warm cream/terracotta, recessed windows & chajjas
    a.fillStyle = "#dfd4c3";
    a.fillRect(0, 0, W, H);
    for (let i = 0; i < 3600; i++) {
      const v = 195 + Math.floor(rnd() * 35);
      a.fillStyle = `rgba(${v},${v - 8},${v - 18},0.16)`;
      a.fillRect(rnd() * W, rnd() * H, 4, 4);
    }

    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      // Floor slab band
      a.fillStyle = "#cbbba4";
      a.fillRect(0, y, W, 12);
      h.fillStyle = "#e8e8e8";
      h.fillRect(0, y, W, 12);

      for (let col = 0; col < 4; col++) {
        const x = col * 128 + 24;
        // Sunshade (chajja) casting crisp shadow below
        a.fillStyle = "#b9a892";
        a.fillRect(x - 8, y + 24, 96, 10);
        h.fillStyle = "#ffffff";
        h.fillRect(x - 8, y + 24, 96, 10);
        a.fillStyle = "rgba(40,32,24,0.28)";
        a.fillRect(x - 6, y + 34, 92, 10);

        // Recessed window
        a.fillStyle = "#2b3740";
        a.fillRect(x, y + 36, 80, 62);
        h.fillStyle = "#282828";
        h.fillRect(x, y + 36, 80, 62);
        r.fillStyle = "#303030";
        r.fillRect(x, y + 36, 80, 62);

        a.fillStyle = "#e6dfd5";
        a.fillRect(x + 38, y + 36, 4, 62);
        a.fillRect(x, y + 66, 80, 3);

        // Occasional AC outdoor unit box
        if (rnd() > 0.6) {
          a.fillStyle = "#d8d6d0";
          a.fillRect(x + 84, y + 72, 22, 16);
          a.fillStyle = "#3a3a3a";
          a.beginPath();
          a.arc(x + 92, y + 80, 5, 0, Math.PI * 2);
          a.fill();
        }
        if (rnd() > 0.42) {
          e.fillStyle = "#ffcb82";
          e.fillRect(x + 4, y + 40, 72, 54);
        }
      }
    }
  }

  const map = finalizeColorTex(albedoC);
  map.anisotropy = maxAnisotropy;
  const normalMap = heightCanvasToNormal(heightC, zone === 4 ? 1.8 : 3.2);
  normalMap.anisotropy = maxAnisotropy;
  const roughnessMap = finalizeLinearTex(roughC);
  roughnessMap.anisotropy = maxAnisotropy;
  const emissiveMap = finalizeColorTex(emisC);
  emissiveMap.anisotropy = maxAnisotropy;

  const mat = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(zone === 4 ? 0.65 : 1.15, zone === 4 ? 0.65 : 1.15),
    roughnessMap,
    roughness: zone === 4 ? 0.35 : 0.88,
    metalness: zone === 4 ? 0.78 : zone === 5 ? 0.25 : 0.05,
    emissive: new THREE.Color(zone === 4 ? 0xdbeeff : 0xffbe73),
    emissiveMap,
    emissiveIntensity: 0.06,
  });

  return { mat, textures: [map, normalMap, roughnessMap, emissiveMap] };
}

function buildRoadMaterial(maxAnisotropy: number, isBridge = false): {
  mat: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
} {
  const [ac, a] = makeCanvas(512, 512);
  const [hc, h] = makeCanvas(512, 512);
  const rnd = seededRand(isBridge ? 909 : 404);

  // Rich weathered Delhi charcoal asphalt
  a.fillStyle = isBridge ? "#3d4248" : "#34373c";
  a.fillRect(0, 0, 512, 512);
  h.fillStyle = "#808080";
  h.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 16000; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const g = 42 + Math.floor(rnd() * 32);
    a.fillStyle = `rgb(${g},${g + 1},${g + 3})`;
    a.fillRect(x, y, 2, 2);
    const hv = 100 + Math.floor(rnd() * 60);
    h.fillStyle = `rgb(${hv},${hv},${hv})`;
    h.fillRect(x, y, 2, 2);
  }

  // Subtle tire wear lanes
  a.fillStyle = "rgba(15,17,20,0.2)";
  a.fillRect(90, 0, 58, 512);
  a.fillRect(364, 0, 58, 512);

  // Painted yellow-and-black Delhi curbs on edges!
  const segH = 64;
  for (let y = 0; y < 512; y += segH) {
    const col = (y / segH) % 2 === 0 ? "#e2b228" : "#1c1e21";
    a.fillStyle = col;
    a.fillRect(0, y, 16, segH);
    a.fillRect(496, y, 16, segH);
  }

  // Crisp white edge lines
  a.fillStyle = "rgba(242,240,235,0.88)";
  a.fillRect(26, 0, 6, 512);
  a.fillRect(480, 0, 6, 512);

  // Dashed center line
  for (let y = 16; y < 512; y += 96) {
    a.fillStyle = "rgba(245,242,232,0.92)";
    a.fillRect(252, y, 8, 52);
  }

  const map = finalizeColorTex(ac);
  map.anisotropy = maxAnisotropy;
  const normalMap = heightCanvasToNormal(hc, 1.4);
  normalMap.anisotropy = maxAnisotropy;

  const mat = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.86,
    metalness: 0.04,
  });
  return { mat, textures: [map, normalMap] };
}

function buildSandstoneMat(baseHex: string, darkHex: string, seed: number, maxAnisotropy: number) {
  const [ac, a] = makeCanvas(512, 512);
  const [hc, h] = makeCanvas(512, 512);
  const rnd = seededRand(seed);

  a.fillStyle = baseHex;
  a.fillRect(0, 0, 512, 512);
  h.fillStyle = "#b8b8b8";
  h.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    const off = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const x = col * 64 + off;
      a.fillStyle = rnd() > 0.5 ? "rgba(255,232,200,0.08)" : "rgba(60,24,14,0.09)";
      a.fillRect(x, y, 63, 31);
      a.strokeStyle = darkHex;
      a.lineWidth = 2;
      a.strokeRect(x, y, 64, 32);
      h.strokeStyle = "#525252";
      h.lineWidth = 2;
      h.strokeRect(x, y, 64, 32);
    }
  }
  for (let i = 0; i < 4000; i++) {
    a.fillStyle = rnd() > 0.5 ? "rgba(255,245,230,0.07)" : "rgba(40,16,8,0.08)";
    a.fillRect(rnd() * 512, rnd() * 512, 3, 2);
  }

  const map = finalizeColorTex(ac);
  map.anisotropy = maxAnisotropy;
  const normalMap = heightCanvasToNormal(hc, 2.2);
  normalMap.anisotropy = maxAnisotropy;
  const mat = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughness: 0.84,
    metalness: 0.04,
  });
  return { mat, textures: [map, normalMap] };
}

function buildParkAndGroundMats(maxAnisotropy: number) {
  // Lush Kartavya Path / Central Park lawn with subtle mowing stripes
  const [pc, p] = makeCanvas(512, 512);
  const rnd = seededRand(2025);
  p.fillStyle = "#487039";
  p.fillRect(0, 0, 512, 512);
  for (let s = 0; s < 8; s++) {
    if (s % 2 === 0) {
      p.fillStyle = "rgba(110,152,78,0.16)";
      p.fillRect(s * 64, 0, 64, 512);
    }
  }
  for (let i = 0; i < 12000; i++) {
    p.fillStyle = rnd() > 0.5 ? "rgba(84,126,56,0.3)" : "rgba(40,68,30,0.3)";
    p.fillRect(rnd() * 512, rnd() * 512, 3, 3);
  }
  const parkMap = finalizeColorTex(pc, 1, 1);
  parkMap.anisotropy = maxAnisotropy;
  const park = new THREE.MeshStandardMaterial({
    map: parkMap,
    roughness: 0.95,
    metalness: 0.0,
  });

  // Base urban ground: seamless organic warm Delhi plaza stone/soil fabric (no checkerboard!)
  const [gc, g] = makeCanvas(512, 512);
  g.fillStyle = "#968c7d";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24000; i++) {
    const shade = Math.floor((rnd() - 0.5) * 26);
    g.fillStyle = `rgba(${142 + shade},${133 + shade},${118 + shade},0.42)`;
    const sz = 1 + rnd() * 4;
    g.fillRect(rnd() * 512, rnd() * 512, sz, sz);
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(116,108,94,0.14)" : "rgba(176,166,150,0.12)";
    g.beginPath();
    g.arc(rnd() * 512, rnd() * 512, 12 + rnd() * 34, 0, Math.PI * 2);
    g.fill();
  }
  const groundMap = finalizeColorTex(gc, 180, 180);
  groundMap.anisotropy = maxAnisotropy;
  const ground = new THREE.MeshStandardMaterial({
    map: groundMap,
    roughness: 0.96,
    metalness: 0.01,
  });

  // Rooftop concrete terrace slab with warm sun-baked Delhi plaster & subtle parapet lines
  const [rc, r] = makeCanvas(512, 512);
  r.fillStyle = "#cfc5b6";
  r.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = 166 + Math.floor(rnd() * 44);
    r.fillStyle = `rgba(${v},${v - 7},${v - 16},0.22)`;
    r.fillRect(rnd() * 512, rnd() * 512, 3 + rnd() * 6, 3 + rnd() * 6);
  }
  r.strokeStyle = "rgba(96,86,74,0.18)";
  r.lineWidth = 3;
  r.strokeRect(12, 12, 488, 488);
  const roofMap = finalizeColorTex(rc);
  roofMap.anisotropy = maxAnisotropy;
  const roof = new THREE.MeshStandardMaterial({
    map: roofMap,
    roughness: 0.92,
    metalness: 0.02,
  });

  // Animated water ripple normal texture for Kartavya Path canals & Lotus Pools
  const [wc, wctx] = makeCanvas(256, 256);
  wctx.fillStyle = "#808080";
  wctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const wave =
        Math.sin((x / 256) * Math.PI * 10) * 0.4 +
        Math.cos((y / 256) * Math.PI * 14 + x * 0.08) * 0.4 +
        Math.sin(((x + y) / 256) * Math.PI * 6) * 0.2;
      const v = Math.floor(128 + wave * 60);
      wctx.fillStyle = `rgb(${v},${v},${v})`;
      wctx.fillRect(x, y, 2, 2);
    }
  }
  const waterNormal = heightCanvasToNormal(wc, 1.8);
  waterNormal.repeat.set(3, 3);
  const water = new THREE.MeshStandardMaterial({
    color: 0x2c6e85,
    normalMap: waterNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughness: 0.12,
    metalness: 0.65,
  });

  return {
    park,
    ground,
    roof,
    water,
    waterNormal,
    textures: [parkMap, groundMap, roofMap, waterNormal],
  };
}

export function createDelhiMaterialLibrary(
  renderer: { getMaxAnisotropy?: () => number; capabilities?: { getMaxAnisotropy?: () => number } }
): DelhiMaterialLibrary {
  const rawAniso =
    renderer.getMaxAnisotropy?.() ??
    renderer.capabilities?.getMaxAnisotropy?.() ??
    16;
  const maxAniso = Math.min(16, Math.max(1, rawAniso));
  const allTextures: THREE.Texture[] = [];
  const allMats: THREE.Material[] = [];
  const windowEmissiveMats: THREE.MeshStandardMaterial[] = [];

  const zones: THREE.MeshStandardMaterial[] = [];
  for (let z = 0; z <= 5; z++) {
    const built = buildFacadeTextureSet(z, maxAniso);
    zones.push(built.mat);
    windowEmissiveMats.push(built.mat);
    allMats.push(built.mat);
    allTextures.push(...built.textures);
  }

  const roadBuilt = buildRoadMaterial(maxAniso, false);
  const bridgeBuilt = buildRoadMaterial(maxAniso, true);
  const redSand = buildSandstoneMat("#a84d3a", "rgba(72,26,18,0.45)", 301, maxAniso);
  const buffSand = buildSandstoneMat("#d6b289", "rgba(116,86,58,0.35)", 302, maxAniso);
  const envBuilt = buildParkAndGroundMats(maxAniso);

  const marbleWhite = new THREE.MeshStandardMaterial({
    color: 0xf6f4ef,
    roughness: 0.24,
    metalness: 0.08,
  });
  const cpStucco = new THREE.MeshStandardMaterial({
    color: 0xf5f0e4,
    roughness: 0.72,
    metalness: 0.04,
  });
  const concreteViaduct = new THREE.MeshStandardMaterial({
    color: 0xc2bcb2,
    roughness: 0.88,
    metalness: 0.05,
  });
  const metroBlue = new THREE.MeshStandardMaterial({ color: 0x1e60a8, roughness: 0.45 });
  const metroYellow = new THREE.MeshStandardMaterial({ color: 0xe0aa22, roughness: 0.45 });
  const metroRapid = new THREE.MeshStandardMaterial({ color: 0x2682a4, roughness: 0.45 });
  const lampGlow = new THREE.MeshStandardMaterial({
    color: 0xfff0d0,
    emissive: new THREE.Color(0xffcf82),
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });

  allMats.push(
    roadBuilt.mat,
    bridgeBuilt.mat,
    redSand.mat,
    buffSand.mat,
    envBuilt.park,
    envBuilt.ground,
    envBuilt.roof,
    envBuilt.water,
    marbleWhite,
    cpStucco,
    concreteViaduct,
    metroBlue,
    metroYellow,
    metroRapid,
    lampGlow
  );
  allTextures.push(
    ...roadBuilt.textures,
    ...bridgeBuilt.textures,
    ...redSand.textures,
    ...buffSand.textures,
    ...envBuilt.textures
  );

  const allMatsList = allMats;
  const allTexList = allTextures;

  // Upgrade procedural CanvasTextures with real photographic Poly Haven CC0 PBR maps (non-blocking!)
  const texLoader = new THREE.TextureLoader();
  const relTex = (file: string) => new URL(`./textures/${file}`, window.location.href).href;
  const configureTex = (tex: THREE.Texture, isColor: boolean, rx = 1, ry = 1) => {
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
    allTexList.push(tex);
    return tex;
  };

  // 1. Roads & Bridges: Composite real Poly Haven asphalt_02 beneath crisp painted Delhi curbs & dashed lane markings
  const loadPaintedAsphalt = (mat: THREE.MeshStandardMaterial, isBridge: boolean) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const [ac, a] = makeCanvas(1024, 1024);
      // Tile photographic asphalt across road canvas
      for (let ty = 0; ty < 2; ty++) {
        for (let tx = 0; tx < 2; tx++) {
          a.drawImage(img, tx * 512, ty * 512, 512, 512);
        }
      }
      // Subtle weathered charcoal tarmac tone so white lines & yellow curbs pop crisply
      a.fillStyle = isBridge ? "rgba(30, 34, 40, 0.42)" : "rgba(22, 24, 28, 0.48)";
      a.fillRect(0, 0, 1024, 1024);
      // Tire wear tracks
      a.fillStyle = "rgba(10, 12, 16, 0.22)";
      a.fillRect(180, 0, 116, 1024);
      a.fillRect(728, 0, 116, 1024);
      // Crisp painted yellow-and-black Delhi curbs
      const segH = 128;
      for (let y = 0; y < 1024; y += segH) {
        a.fillStyle = (y / segH) % 2 === 0 ? "#e2b228" : "#181a1d";
        a.fillRect(0, y, 30, segH);
        a.fillRect(994, y, 30, segH);
      }
      // White edge lines & dashed center divider
      a.fillStyle = "rgba(245, 243, 236, 0.92)";
      a.fillRect(48, 0, 12, 1024);
      a.fillRect(964, 0, 12, 1024);
      for (let y = 32; y < 1024; y += 192) {
        a.fillStyle = "rgba(248, 246, 238, 0.94)";
        a.fillRect(504, y, 16, 104);
      }
      mat.map = finalizeColorTex(ac);
      mat.map.anisotropy = maxAniso;
      mat.needsUpdate = true;
      allTexList.push(mat.map);
    };
    img.src = relTex("asphalt_02_diff.jpg");

    texLoader.load(relTex("asphalt_02_nor.jpg"), (nt) => {
      mat.normalMap = configureTex(nt, false, 2, 2);
      mat.normalScale.set(0.65, 0.65);
      mat.needsUpdate = true;
    });
    texLoader.load(relTex("asphalt_02_rough.jpg"), (rt) => {
      mat.roughnessMap = configureTex(rt, false, 2, 2);
      mat.roughness = 0.92;
      mat.needsUpdate = true;
    });
  };
  loadPaintedAsphalt(roadBuilt.mat, false);
  loadPaintedAsphalt(bridgeBuilt.mat, true);

  // 2. Red Dholpur & Buff Agra Sandstone: real Poly Haven sandstone_blocks_08!
  texLoader.load(relTex("sandstone_blocks_08_diff.jpg"), (dt) => {
    const tRed = configureTex(dt.clone(), true, 1, 1);
    redSand.mat.map = tRed;
    redSand.mat.color.setHex(0xc86448); // Authentic Red Fort / Dholpur red tint
    redSand.mat.needsUpdate = true;

    const tBuff = configureTex(dt, true, 1, 1);
    buffSand.mat.map = tBuff;
    buffSand.mat.color.setHex(0xf2d9b8); // Authentic sunlit India Gate buff sandstone
    buffSand.mat.needsUpdate = true;
  });
  texLoader.load(relTex("sandstone_blocks_08_nor.jpg"), (nt) => {
    const nRed = configureTex(nt.clone(), false, 1, 1);
    redSand.mat.normalMap = nRed;
    redSand.mat.normalScale.set(1.05, 1.05);
    redSand.mat.needsUpdate = true;

    const nBuff = configureTex(nt, false, 1, 1);
    buffSand.mat.normalMap = nBuff;
    buffSand.mat.normalScale.set(0.95, 0.95);
    buffSand.mat.needsUpdate = true;
  });
  texLoader.load(relTex("sandstone_blocks_08_rough.jpg"), (rt) => {
    redSand.mat.roughnessMap = configureTex(rt.clone(), false, 1, 1);
    buffSand.mat.roughnessMap = configureTex(rt, false, 1, 1);
    redSand.mat.needsUpdate = true;
    buffSand.mat.needsUpdate = true;
  });

  // 3. CP Georgian Stucco Pillars, Concrete Viaducts & Rooftops: keep crisp bright ivory/concrete albedo + real Poly Haven grey_plaster_03 normal relief!
  texLoader.load(relTex("grey_plaster_03_nor.jpg"), (nt) => {
    cpStucco.normalMap = configureTex(nt.clone(), false, 1, 2);
    cpStucco.normalScale.set(0.28, 0.28);
    cpStucco.color.setHex(0xf8f4ea);
    cpStucco.needsUpdate = true;

    concreteViaduct.normalMap = configureTex(nt.clone(), false, 2, 1);
    concreteViaduct.normalScale.set(0.45, 0.45);
    concreteViaduct.color.setHex(0xc8c2b8);
    concreteViaduct.needsUpdate = true;

    envBuilt.roof.normalMap = configureTex(nt, false, 1, 1);
    envBuilt.roof.normalScale.set(0.3, 0.3);
    envBuilt.roof.color.setHex(0xe2dbd0);
    envBuilt.roof.needsUpdate = true;
  });

  // 4. Urban Delhi Plaza Ground: brighten Poly Haven pavement_03 toward warm sunlit Delhi stone cream (zero muddy brown!)
  {
    const gImg = new Image();
    gImg.crossOrigin = "anonymous";
    gImg.onload = () => {
      const [gc, gCtx] = makeCanvas(512, 512);
      gCtx.drawImage(gImg, 0, 0, 512, 512);
      // Lift albedo toward crisp pale sunlit stone similar to bikenyc.netlify.app
      gCtx.fillStyle = "rgba(218, 212, 200, 0.72)";
      gCtx.fillRect(0, 0, 512, 512);
      envBuilt.ground.map = configureTex(finalizeColorTex(gc), true, 160, 160);
      envBuilt.ground.color.setHex(0xffffff);
      envBuilt.ground.needsUpdate = true;
    };
    gImg.src = relTex("pavement_03_diff.jpg");
  }
  texLoader.load(relTex("pavement_03_nor.jpg"), (nt) => {
    envBuilt.ground.normalMap = configureTex(nt, false, 160, 160);
    envBuilt.ground.normalScale.set(0.28, 0.28);
    envBuilt.ground.needsUpdate = true;
  });

  // 5. Real Poly Haven red_brick_03 texture for Old Delhi brick heritage walkways & plazas
  const brickHeritage = new THREE.MeshStandardMaterial({
    color: 0xc8745e,
    roughness: 0.88,
    metalness: 0.02,
  });
  allMatsList.push(brickHeritage);
  texLoader.load(relTex("red_brick_03_diff.jpg"), (dt) => {
    brickHeritage.map = configureTex(dt, true, 6, 1);
    brickHeritage.color.setHex(0xe8a892);
    brickHeritage.needsUpdate = true;
  });
  texLoader.load(relTex("red_brick_03_nor.jpg"), (nt) => {
    brickHeritage.normalMap = configureTex(nt, false, 6, 1);
    brickHeritage.normalScale.set(0.75, 0.75);
    brickHeritage.needsUpdate = true;
  });

  // 6. Gizmo Labs Blueprint CC0: Terracotta Clay Roof Tiles (clay_roof_tiles_02)
  const roofTerracotta = new THREE.MeshStandardMaterial({
    color: 0xc86442,
    roughness: 0.78,
    metalness: 0.04,
  });
  allMatsList.push(roofTerracotta);
  texLoader.load(relTex("clay_roof_tiles_02_diff.jpg"), (dt) => {
    roofTerracotta.map = configureTex(dt, true, 1, 1);
    roofTerracotta.color.setHex(0xe5a282);
    roofTerracotta.needsUpdate = true;
  });
  texLoader.load(relTex("clay_roof_tiles_02_nor.jpg"), (nt) => {
    roofTerracotta.normalMap = configureTex(nt, false, 1, 1);
    roofTerracotta.normalScale.set(0.9, 0.9);
    roofTerracotta.needsUpdate = true;
  });

  // 7. Gizmo Labs Blueprint CC0: Photographic Park Lawn micro-relief (grass_medium_01 normal map over lush mowing-stripe lawn!)
  texLoader.load(relTex("grass_medium_01_nor.jpg"), (nt) => {
    envBuilt.park.normalMap = configureTex(nt, false, 1, 1);
    envBuilt.park.normalScale.set(0.32, 0.32);
    envBuilt.park.needsUpdate = true;
  });

  return {
    zones,
    roof: envBuilt.roof,
    roofTerracotta,
    road: roadBuilt.mat,
    bridgeDeck: bridgeBuilt.mat,
    ground: envBuilt.ground,
    park: envBuilt.park,
    water: envBuilt.water,
    sandstoneRed: redSand.mat,
    sandstoneBuff: buffSand.mat,
    brickHeritage,
    marbleWhite,
    cpStucco,
    concreteViaduct,
    metroBlue,
    metroYellow,
    metroRapid,
    lampGlow,
    windowEmissiveMats,
    updateWater(timeSec: number) {
      envBuilt.waterNormal.offset.set(timeSec * 0.035, timeSec * 0.022);
    },
    setNightFactor(factor: number) {
      for (const m of windowEmissiveMats) {
        m.emissiveIntensity = 0.06 + factor * 1.35;
      }
      lampGlow.emissiveIntensity = 0.35 + factor * 4.2;
    },
    dispose() {
      for (const m of allMatsList) m.dispose();
      for (const t of allTexList) t.dispose();
    },
  };
}

/** Creates a high-resolution bilingual Hindi/English Delhi blue road signboard texture. */
export function makeRoadSignTexture(english: string, hindi: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = "#0e4d8c";
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = "#f4f6f8";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 42px Inter, system-ui, sans-serif";
  ctx.fillText(english, 256, 70);
  ctx.font = "600 34px 'Noto Sans Devanagari', sans-serif";
  ctx.fillStyle = "#e6eef8";
  ctx.fillText(hindi, 256, 122);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Adds GPU-instanced Delhi street furniture across Central Delhi:
 * - Connaught Place Inner & Outer Circle fluted Doric colonnade pillars & balustrades
 * - Neem & Amaltas avenue trees (natural multi-sphere clustered canopies)
 * - Vintage cast-iron streetlamps
 * - Bilingual Hindi/English Delhi road signboards
 */
export function buildDelhiStreetscape(
  scene: THREE.Scene,
  mats: DelhiMaterialLibrary,
  csmSetup: (mat: THREE.Material) => void
): { update: (t: number) => void; setNightFactor: (f: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const dummy = new THREE.Object3D();

  // 1. Connaught Place Radial Fluted Doric Colonnades (InstancedMesh = 1 draw call!)
  const pillarGeo = new THREE.CylinderGeometry(0.46, 0.56, 8.2, 12);
  const pillarMats: THREE.Vector3[] = [];
  const rings = [146.5, 179.5, 211.5, 244.5];
  for (const r of rings) {
    for (let block = 0; block < 8; block++) {
      const aMid = (block + 0.5) * (Math.PI / 4);
      const span = r < 200 ? 0.265 : 0.285;
      const steps = r < 200 ? 11 : 15;
      for (let s = 0; s <= steps; s++) {
        const a = aMid - span + (span * 2 * s) / steps;
        pillarMats.push(new THREE.Vector3(Math.cos(a) * r, 4.1, Math.sin(a) * r));
      }
    }
  }
  const pillars = new THREE.InstancedMesh(pillarGeo, mats.cpStucco, pillarMats.length);
  pillarMats.forEach((p, idx) => {
    dummy.position.copy(p);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pillars.setMatrixAt(idx, dummy.matrix);
  });
  pillars.castShadow = true;
  pillars.receiveShadow = true;
  group.add(pillars);
  disposables.push(pillarGeo);

  // 2. Lush Organic Neem & Amaltas Avenue Trees (3-lobe smooth organic canopies with subtle color variety!)
  const treePositions: { x: number; z: number; s: number; amaltas: boolean }[] = [];
  const rnd = seededRand(5150);

  // Central Park perimeter & garden groves
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const r = 92 + rnd() * 14;
    treePositions.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.92 + rnd() * 0.45, amaltas: rnd() > 0.8 });
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + 0.1;
    const r = 56 + rnd() * 22;
    treePositions.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.82 + rnd() * 0.35, amaltas: rnd() > 0.72 });
  }

  // Janpath & KG Marg avenues
  for (let gz = 300; gz < 2020; gz += 34) {
    treePositions.push({ x: -16, z: gz, s: 1.0 + rnd() * 0.4, amaltas: rnd() > 0.84 });
    treePositions.push({ x: 16, z: gz, s: 1.0 + rnd() * 0.4, amaltas: rnd() > 0.84 });
  }
  // Kartavya Path grand tree-lined lawns (exact iconic jamun-tree double rows!)
  const igZ = 2071;
  for (let gx = -1260; gx < 1030; gx += 40) {
    if (Math.abs(gx) < 28) continue;
    for (const rowOff of [-24, -84, 24, 84]) {
      treePositions.push({ x: gx, z: igZ + rowOff, s: 1.15 + rnd() * 0.45, amaltas: rnd() > 0.88 });
    }
  }
  // India Gate C-Hexagon lush outer ring
  const igX = 1252;
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    treePositions.push({
      x: igX + Math.cos(a) * 184,
      z: igZ + Math.sin(a) * 184,
      s: 1.05 + rnd() * 0.35,
      amaltas: rnd() > 0.86,
    });
  }
  // Lodhi Garden grove
  for (let i = 0; i < 52; i++) {
    treePositions.push({
      x: 293 + (rnd() - 0.5) * 440,
      z: 4275 + (rnd() - 0.5) * 320,
      s: 1.1 + rnd() * 0.55,
      amaltas: rnd() > 0.78,
    });
  }
  // Outer CP avenue trees
  for (const ang of [0, 0.25 * Math.PI, 0.75 * Math.PI, Math.PI, 1.25 * Math.PI, 1.5 * Math.PI, 1.75 * Math.PI]) {
    for (let r = 300; r < 820; r += 48) {
      const cx = Math.cos(ang) * r;
      const cz = Math.sin(ang) * r;
      const px = -Math.sin(ang) * 15;
      const pz = Math.cos(ang) * 15;
      treePositions.push({ x: cx + px, z: cz + pz, s: 0.95 + rnd() * 0.35, amaltas: rnd() > 0.86 });
      treePositions.push({ x: cx - px, z: cz - pz, s: 0.95 + rnd() * 0.35, amaltas: rnd() > 0.86 });
    }
  }

  const trunkGeo = new THREE.CylinderGeometry(0.21, 0.42, 4.6, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x563f2b, roughness: 0.96 });
  const canopyGeo = new THREE.IcosahedronGeometry(2.85, 1);
  const cPos = canopyGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const vz = cPos.getZ(i);
    const wob = 0.88 + Math.sin(vx * 2.1 + vy * 1.1) * Math.cos(vz * 1.9) * 0.14;
    cPos.setXYZ(i, vx * wob, vy * 0.68 * wob, vz * wob);
  }
  canopyGeo.computeVertexNormals();

  const neemMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.0 });
  const amaltasMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, metalness: 0.0 });
  csmSetup(trunkMat);
  csmSetup(neemMat);
  csmSetup(amaltasMat);

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  const neemList = treePositions.filter((t) => !t.amaltas);
  const amaltasList = treePositions.filter((t) => t.amaltas);
  const neemMesh = new THREE.InstancedMesh(canopyGeo, neemMat, neemList.length * 3);
  const amaltasMesh = new THREE.InstancedMesh(canopyGeo, amaltasMat, amaltasList.length * 3);

  treePositions.forEach((t, i) => {
    dummy.position.set(t.x, 2.35 * t.s, t.z);
    dummy.rotation.set(0, i * 1.3, 0);
    dummy.scale.setScalar(t.s * 1.12);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
  });

  const neemPalette = [0x2a5724, 0x35692b, 0x3e7532, 0x2f5e27].map((c) => new THREE.Color(c));
  const amaltasPalette = [0xd4a428, 0xe0b536, 0xbfa028].map((c) => new THREE.Color(c));
  const fillCanopy = (mesh: THREE.InstancedMesh, list: typeof treePositions, pal: THREE.Color[]) => {
    let idx = 0;
    list.forEach((t, i) => {
      const baseCol = pal[i % pal.length];
      // Lower shaded crown
      dummy.position.set(t.x, 5.1 * t.s, t.z);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.set(1.38 * t.s, 0.92 * t.s, 1.32 * t.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx++, baseCol.clone().multiplyScalar(0.84));
      // Sunlit side lobe
      dummy.position.set(t.x + Math.cos(i * 1.4) * 1.7 * t.s, 5.7 * t.s, t.z + Math.sin(i * 1.4) * 1.6 * t.s);
      dummy.scale.set(1.0 * t.s, 0.9 * t.s, 0.96 * t.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx++, baseCol);
      // Bright upper crown tuft
      dummy.position.set(t.x - Math.cos(i * 0.9) * 0.9 * t.s, 6.7 * t.s, t.z - Math.sin(i * 0.9) * 0.9 * t.s);
      dummy.scale.set(0.92 * t.s, 0.85 * t.s, 0.9 * t.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx++, baseCol.clone().multiplyScalar(1.16));
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  fillCanopy(neemMesh, neemList, neemPalette);
  fillCanopy(amaltasMesh, amaltasList, amaltasPalette);

  trunks.castShadow = true;
  neemMesh.castShadow = true;
  neemMesh.receiveShadow = true;
  amaltasMesh.castShadow = true;
  amaltasMesh.receiveShadow = true;
  group.add(trunks, neemMesh, amaltasMesh);
  disposables.push(trunkGeo, trunkMat, canopyGeo, neemMat, amaltasMat);

  // 3. Vintage Cast-Iron Delhi Streetlamps + Soft Warm Night Light Pools
  const lampPts: { x: number; z: number }[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    lampPts.push({ x: Math.cos(a) * 119, z: Math.sin(a) * 119 });
    lampPts.push({ x: Math.cos(a) * 138, z: Math.sin(a) * 138 });
  }
  for (let gz = 310; gz < 2040; gz += 56) {
    lampPts.push({ x: -11, z: gz });
    lampPts.push({ x: 11, z: gz });
  }
  for (let gx = -1200; gx < 1000; gx += 72) {
    if (Math.abs(gx) < 25) continue;
    lampPts.push({ x: gx, z: igZ - 14 });
    lampPts.push({ x: gx, z: igZ + 14 });
  }
  const poleGeo = new THREE.CylinderGeometry(0.11, 0.17, 6.2, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x22292d, roughness: 0.48, metalness: 0.78 });
  const bulbGeo = new THREE.SphereGeometry(0.3, 10, 10);
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampPts.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, mats.lampGlow, lampPts.length);

  // Soft radial light pool texture drawn beneath lamps at dusk/night (0 extra dynamic lights!)
  const [poolC, poolCtx] = makeCanvas(128, 128);
  const pGrad = poolCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  pGrad.addColorStop(0, "rgba(255, 208, 124, 0.58)");
  pGrad.addColorStop(0.45, "rgba(255, 186, 92, 0.22)");
  pGrad.addColorStop(1, "rgba(255, 170, 72, 0.0)");
  poolCtx.fillStyle = pGrad;
  poolCtx.fillRect(0, 0, 128, 128);
  const poolTex = new THREE.CanvasTexture(poolC);
  const poolGeo = new THREE.PlaneGeometry(14, 14);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lampPools = new THREE.InstancedMesh(poolGeo, poolMat, lampPts.length);
  lampPools.renderOrder = 2;

  lampPts.forEach((p, i) => {
    dummy.position.set(p.x, 3.1, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, 6.45, p.z);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, 0.09, p.z);
    dummy.updateMatrix();
    lampPools.setMatrixAt(i, dummy.matrix);
  });
  group.add(poles, bulbs, lampPools);
  disposables.push(poleGeo, poleMat, bulbGeo, poolTex, poolGeo, poolMat);

  // 4. Street Furniture: Green Municipal Trash Bins, Yellow/Black Bollards & Park Benches!
  const bollardPts: { x: number; z: number }[] = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    bollardPts.push({ x: Math.cos(a) * 116.5, z: Math.sin(a) * 116.5 });
  }
  for (let gx = -240; gx <= 1220; gx += 24) {
    if (Math.abs(gx) < 22 || Math.abs(gx - igX) < 120) continue;
    bollardPts.push({ x: gx, z: igZ - 11.5 });
    bollardPts.push({ x: gx, z: igZ + 11.5 });
  }
  const bolGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.92, 8);
  const bolMat = new THREE.MeshStandardMaterial({ color: 0x202428, roughness: 0.6, metalness: 0.4 });
  const bolBandGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.18, 8);
  const bolBandMat = new THREE.MeshStandardMaterial({ color: 0xe6b822, roughness: 0.42 });
  const bollards = new THREE.InstancedMesh(bolGeo, bolMat, bollardPts.length);
  const bollardBands = new THREE.InstancedMesh(bolBandGeo, bolBandMat, bollardPts.length);
  bollardPts.forEach((p, i) => {
    dummy.position.set(p.x, 0.46, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bollards.setMatrixAt(i, dummy.matrix);
    dummy.position.set(p.x, 0.72, p.z);
    dummy.updateMatrix();
    bollardBands.setMatrixAt(i, dummy.matrix);
  });
  group.add(bollards, bollardBands);
  disposables.push(bolGeo, bolMat, bolBandGeo, bolBandMat);

  // Green Delhi City Trash Bins
  const binPts: { x: number; z: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.08;
    binPts.push({ x: Math.cos(a) * 114.8, z: Math.sin(a) * 114.8 });
    binPts.push({ x: Math.cos(a) * 141.5, z: Math.sin(a) * 141.5 });
  }
  for (let gx = -220; gx <= 1020; gx += 120) {
    binPts.push({ x: gx, z: igZ - 16.5 });
    binPts.push({ x: gx, z: igZ + 16.5 });
  }
  const binGeo = new THREE.CylinderGeometry(0.28, 0.25, 0.92, 10);
  const binRimGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.14, 10);
  const binMat = new THREE.MeshStandardMaterial({ color: 0x1c6942, roughness: 0.55, metalness: 0.22 });
  const bins = new THREE.InstancedMesh(binGeo, binMat, binPts.length);
  const binRims = new THREE.InstancedMesh(binRimGeo, bolMat, binPts.length);
  bins.castShadow = true;
  binPts.forEach((p, i) => {
    dummy.position.set(p.x, 0.46, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bins.setMatrixAt(i, dummy.matrix);
    dummy.position.set(p.x, 0.95, p.z);
    dummy.updateMatrix();
    binRims.setMatrixAt(i, dummy.matrix);
  });
  group.add(bins, binRims);
  disposables.push(binGeo, binRimGeo, binMat);

  // Cast-iron & Teak Park Benches (Central Park & Kartavya Path)
  const benchPts: { x: number; z: number; ry: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    benchPts.push({ x: Math.cos(a) * 51, z: Math.sin(a) * 51, ry: -a + Math.PI / 2 });
  }
  for (let gx = -200; gx <= 1040; gx += 95) {
    benchPts.push({ x: gx, z: igZ - 18.5, ry: 0 });
    benchPts.push({ x: gx, z: igZ + 18.5, ry: Math.PI });
  }
  const seatGeo = new THREE.BoxGeometry(2.1, 0.12, 0.56);
  const backGeo = new THREE.BoxGeometry(2.1, 0.48, 0.1);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4e2a, roughness: 0.78 });
  const benchSeats = new THREE.InstancedMesh(seatGeo, woodMat, benchPts.length);
  const benchBacks = new THREE.InstancedMesh(backGeo, woodMat, benchPts.length);
  benchSeats.castShadow = true;
  benchPts.forEach((p, i) => {
    dummy.position.set(p.x, 0.48, p.z);
    dummy.rotation.set(0, p.ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benchSeats.setMatrixAt(i, dummy.matrix);
    dummy.position.set(p.x - Math.sin(p.ry) * 0.24, 0.82, p.z - Math.cos(p.ry) * 0.24);
    dummy.updateMatrix();
    benchBacks.setMatrixAt(i, dummy.matrix);
  });
  group.add(benchSeats, benchBacks);
  disposables.push(seatGeo, backGeo, woodMat);

  // 5. Animated Strolling Pedestrians (64 multi-part silhouettes in vibrant Delhi clothing!)
  interface PedSpec {
    cx: number;
    cz: number;
    radius: number;
    angle: number;
    speed: number;
    bobOffset: number;
  }
  const peds: PedSpec[] = [];
  for (let i = 0; i < 36; i++) {
    peds.push({
      cx: 0,
      cz: 0,
      radius: i < 18 ? 45 + (i % 3) * 1.4 : 113.5 + (i % 2) * 1.5,
      angle: (i / 18) * Math.PI * 2 + rnd() * 0.2,
      speed: (i % 2 === 0 ? 1 : -1) * (0.012 + rnd() * 0.01),
      bobOffset: rnd() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 28; i++) {
    peds.push({
      cx: igX,
      cz: igZ,
      radius: 138 + (i % 3) * 6,
      angle: (i / 28) * Math.PI * 2,
      speed: (i % 2 === 0 ? 1 : -1) * (0.008 + rnd() * 0.008),
      bobOffset: rnd() * Math.PI * 2,
    });
  }
  const pedBodyGeo = new THREE.CapsuleGeometry(0.18, 0.92, 4, 8);
  const pedHeadGeo = new THREE.SphereGeometry(0.135, 8, 8);
  const pedBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  const pedSkinMat = new THREE.MeshStandardMaterial({ color: 0xb97d56, roughness: 0.72 });
  const pedBodies = new THREE.InstancedMesh(pedBodyGeo, pedBodyMat, peds.length);
  const pedHeads = new THREE.InstancedMesh(pedHeadGeo, pedSkinMat, peds.length);
  pedBodies.castShadow = true;
  const outfitCols = [0xc85232, 0x1d5b8c, 0xf2e8d5, 0x8e3a59, 0x2f7556, 0xe09f24, 0x3b3f4a, 0x7c4f9c].map(
    (c) => new THREE.Color(c)
  );
  peds.forEach((_, i) => pedBodies.setColorAt(i, outfitCols[i % outfitCols.length]));
  if (pedBodies.instanceColor) pedBodies.instanceColor.needsUpdate = true;
  group.add(pedBodies, pedHeads);
  disposables.push(pedBodyGeo, pedHeadGeo, pedBodyMat, pedSkinMat);

  // 6. Circling Rock Pigeon Flocks (Columba livia) over India Gate & CP Central Park!
  interface BirdSpec {
    cx: number;
    cz: number;
    r: number;
    y: number;
    phase: number;
    spd: number;
  }
  const birds: BirdSpec[] = [];
  for (let i = 0; i < 18; i++) {
    birds.push({
      cx: 0,
      cz: 0,
      r: 34 + rnd() * 54,
      y: 26 + rnd() * 28,
      phase: rnd() * Math.PI * 2,
      spd: 0.24 + rnd() * 0.14,
    });
  }
  for (let i = 0; i < 18; i++) {
    birds.push({
      cx: igX,
      cz: igZ,
      r: 28 + rnd() * 48,
      y: 34 + rnd() * 26,
      phase: rnd() * Math.PI * 2,
      spd: 0.22 + rnd() * 0.16,
    });
  }
  const birdBodyGeo = new THREE.ConeGeometry(0.14, 0.56, 5);
  birdBodyGeo.rotateX(Math.PI / 2);
  const birdWingGeo = new THREE.BoxGeometry(0.46, 0.03, 0.18);
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x626a74, roughness: 0.8 });
  const birdBodies = new THREE.InstancedMesh(birdBodyGeo, birdMat, birds.length);
  const birdWingL = new THREE.InstancedMesh(birdWingGeo, birdMat, birds.length);
  const birdWingR = new THREE.InstancedMesh(birdWingGeo, birdMat, birds.length);
  group.add(birdBodies, birdWingL, birdWingR);
  disposables.push(birdBodyGeo, birdWingGeo, birdMat);

  // 7. Bilingual Hindi/English Delhi Road Signboards
  const signSpecs = [
    { en: "CONNAUGHT PLACE", hi: "कनॉट प्लेस", x: 0, z: 274, ry: 0 },
    { en: "JANPATH", hi: "जनपथ", x: 0, z: 540, ry: Math.PI },
    { en: "KARTAVYA PATH", hi: "कर्तव्य पथ", x: -40, z: igZ - 14, ry: Math.PI / 2 },
    { en: "INDIA GATE", hi: "इंडिया गेट", x: igX - 220, z: igZ, ry: -Math.PI / 2 },
  ];
  const signPostGeo = new THREE.CylinderGeometry(0.14, 0.16, 6.2, 6);
  const signBoardGeo = new THREE.BoxGeometry(6.8, 2.1, 0.18);
  for (const s of signSpecs) {
    const tex = makeRoadSignTexture(s.en, s.hi);
    const boardMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.25 });
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.ry;
    const postL = new THREE.Mesh(signPostGeo, poleMat);
    postL.position.set(-2.9, 3.1, 0);
    const postR = new THREE.Mesh(signPostGeo, poleMat);
    postR.position.set(2.9, 3.1, 0);
    const board = new THREE.Mesh(signBoardGeo, boardMat);
    board.position.set(0, 6.0, 0);
    g.add(postL, postR, board);
    group.add(g);
    disposables.push(tex, boardMat);
  }
  disposables.push(signPostGeo, signBoardGeo);

  // 8. Iconic Rooftop Black Sintex Water Tanks around Connaught Place & Old Delhi
  const tankGeo = new THREE.CylinderGeometry(0.85, 0.85, 1.8, 10);
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.55, metalness: 0.15 });
  const tankPts: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 340 + rnd() * 340;
    tankPts.push(new THREE.Vector3(Math.cos(a) * r, 14.5 + rnd() * 6, Math.sin(a) * r));
  }
  const tanks = new THREE.InstancedMesh(tankGeo, tankMat, tankPts.length);
  tankPts.forEach((p, i) => {
    dummy.position.copy(p);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.8 + rnd() * 0.4);
    dummy.updateMatrix();
    tanks.setMatrixAt(i, dummy.matrix);
  });
  group.add(tanks);
  disposables.push(tankGeo, tankMat);

  scene.add(group);

  const wMat = new THREE.Matrix4();
  const wingOff = new THREE.Object3D();

  return {
    update(t: number) {
      // Animate strolling pedestrians
      for (let i = 0; i < peds.length; i++) {
        const pd = peds[i];
        const a = pd.angle + t * pd.speed;
        const px = pd.cx + Math.cos(a) * pd.radius;
        const pz = pd.cz + Math.sin(a) * pd.radius;
        const bob = Math.abs(Math.sin(t * 5.2 + pd.bobOffset)) * 0.05;
        dummy.position.set(px, 0.72 + bob, pz);
        dummy.rotation.set(0, -a + (pd.speed > 0 ? 0 : Math.PI), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pedBodies.setMatrixAt(i, dummy.matrix);
        dummy.position.set(px, 1.44 + bob, pz);
        dummy.updateMatrix();
        pedHeads.setMatrixAt(i, dummy.matrix);
      }
      pedBodies.instanceMatrix.needsUpdate = true;
      pedHeads.instanceMatrix.needsUpdate = true;

      // Animate circling Rock Pigeons with flapping wings
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const a = b.phase + t * b.spd;
        const bx = b.cx + Math.cos(a) * b.r;
        const bz = b.cz + Math.sin(a) * b.r;
        const by = b.y + Math.sin(t * 1.4 + b.phase) * 1.8;
        const tx = -Math.sin(a);
        const tz = Math.cos(a);
        dummy.position.set(bx, by, bz);
        dummy.lookAt(bx + tx, by, bz + tz);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        birdBodies.setMatrixAt(i, dummy.matrix);

        const flap = Math.sin(t * 13.0 + b.phase * 4) * 0.62;
        wingOff.position.set(-0.22, 0.04, 0);
        wingOff.rotation.set(0, 0, flap);
        wingOff.scale.set(1, 1, 1);
        wingOff.updateMatrix();
        wMat.multiplyMatrices(dummy.matrix, wingOff.matrix);
        birdWingL.setMatrixAt(i, wMat);

        wingOff.position.set(0.22, 0.04, 0);
        wingOff.rotation.set(0, 0, -flap);
        wingOff.updateMatrix();
        wMat.multiplyMatrices(dummy.matrix, wingOff.matrix);
        birdWingR.setMatrixAt(i, wMat);
      }
      birdBodies.instanceMatrix.needsUpdate = true;
      birdWingL.instanceMatrix.needsUpdate = true;
      birdWingR.instanceMatrix.needsUpdate = true;
    },
    setNightFactor(factor: number) {
      poolMat.opacity = factor * 0.92;
    },
    dispose() {
      scene.remove(group);
      for (const d of disposables) d.dispose();
    },
  };
}
