/* Materials: One shared set of surfaces for the whole scene, in the colours of the site: solder-mask black for
   boards, gold for contacts, copper for whatever is being shown. Textures are drawn on a canvas at start, so
   the scene downloads no pictures.
   glow: The lit strips and fan rings. Each kind of part has its own colour, the same one the pages use for it.
   Silk: Silkscreen lettering. The face is the site's own mono, read from the page, with a plain fallback.
   pcb: The motherboard surface: traces, vias, outlines and the names of the sockets.
   mark: The copper that marks a target. It ignores depth, so a place is visible behind other parts. */
import {
  CanvasTexture,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';
import type { Layout } from './layout';

type Draw = (context: CanvasRenderingContext2D, width: number, height: number) => void;

function monoFace(): string {
  const face = getComputedStyle(document.documentElement).getPropertyValue('--font-martian').trim();
  return face || getComputedStyle(document.body).getPropertyValue('--font-martian').trim();
}

function canvasTexture(width: number, height: number, draw: Draw, anisotropy = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context) draw(context, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

const solid = (color: string, metalness: number, roughness: number, envMapIntensity = 1) =>
  new MeshStandardMaterial({ color, metalness, roughness, envMapIntensity });

const glow = (color: string) =>
  new MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.9,
    metalness: 0,
    roughness: 0.5,
  });

export type Materials = ReturnType<typeof createMaterials>;

export function createMaterials(layout: Layout) {
  const face = monoFace();
  const font = (px: number, weight = 600) =>
    `${weight} ${px}px ${face ? `${face}, ` : ''}ui-monospace, Menlo, Consolas, monospace`;

  const label = (
    lines: { text: string; size: number; x: number; y: number; color?: string }[],
    background: string,
    width: number,
    height: number,
    extra?: Draw,
  ) =>
    new MeshStandardMaterial({
      roughness: 0.6,
      metalness: 0,
      map: canvasTexture(width, height, (context) => {
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);
        extra?.(context, width, height);
        context.textBaseline = 'middle';
        for (const line of lines) {
          context.font = font(line.size);
          context.fillStyle = line.color ?? '#f4f6ff';
          context.fillText(line.text, line.x, line.y);
        }
      }),
    });

  const contacts = new MeshStandardMaterial({
    roughness: 0.45,
    metalness: 0.35,
    map: (() => {
      const texture = canvasTexture(256, 256, (context) => {
        context.fillStyle = '#24242c';
        context.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            context.fillStyle = '#f3cf72';
            context.beginPath();
            context.ellipse(x * 32 + 16, y * 32 + 16, 9, 7, 0.6, 0, Math.PI * 2);
            context.fill();
          }
        }
      });
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.repeat.set(4, 4);
      return texture;
    })(),
  });

  const pinGrid = new MeshStandardMaterial({
    roughness: 0.62,
    metalness: 0,
    map: canvasTexture(256, 256, (context) => {
      context.fillStyle = '#e6e8f0';
      context.fillRect(0, 0, 256, 256);
      context.fillStyle = '#262a38';
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (x >= 6 && x <= 9 && y >= 6 && y <= 9) continue;
          if (x === 0 && y === 15) continue;
          context.beginPath();
          context.arc(x * 16 + 8, y * 16 + 8, 3.6, 0, Math.PI * 2);
          context.fill();
        }
      }
      context.fillStyle = '#8a8e9c';
      context.beginPath();
      context.moveTo(2, 254);
      context.lineTo(15, 254);
      context.lineTo(2, 241);
      context.closePath();
      context.fill();
    }),
  });

  return {
    pcb: new MeshStandardMaterial({
      roughness: 0.5,
      metalness: 0.12,
      map: canvasTexture(1024, Math.round((1024 * layout.board.h) / layout.board.w), (c, w, h) =>
        drawBoard(c, w, h, layout, font),
      ),
    }),
    pcbEdge: solid('#101015', 0.1, 0.6),
    pcbDark: solid('#1a1a21', 0.15, 0.55),
    cpuGreen: solid('#2f7d4f', 0.15, 0.5),
    contacts,
    pinGrid,
    black: solid('#1b1d26', 0.05, 0.62),
    blackSoft: solid('#2a2d3a', 0.05, 0.7),
    graphite: solid('#3c4152', 0.55, 0.42),
    graphiteDark: solid('#262a38', 0.5, 0.45),
    ivory: solid('#e6e8f0', 0, 0.62),
    aluminium: solid('#cdd2dd', 0.86, 0.34),
    fins: solid('#d8dce6', 0.75, 0.4),
    steel: solid('#b8bdc9', 0.9, 0.3),
    lid: solid('#b8bdc9', 0.85, 0.4),
    brass: solid('#d9a441', 0.9, 0.32),
    gold: solid('#f0c35c', 0.95, 0.28),
    copper: solid('#d98d50', 0.92, 0.3),
    sheet: solid('#ececf1', 0.35, 0.55),
    sheetInner: solid('#cfcfda', 0.3, 0.6),
    sheetDark: solid('#686874', 0.35, 0.55),
    mesh: solid('#4a4a56', 0.4, 0.6),
    fanFrame: solid('#262a38', 0.05, 0.6),
    fanBlade: solid('#6a6a7a', 0.05, 0.5),
    fanHub: solid('#42424e', 0.1, 0.5),
    glowCpu: glow('#ff8a3d'),
    glowRam: glow('#ffc928'),
    glowGpu: glow('#35e06f'),
    glowPsu: glow('#ff4d63'),
    glowCase: glow('#ff5cb0'),
    glowCooler: glow('#28ccf5'),
    cable: solid('#23273a', 0, 0.72),
    cableAccent: solid('#35c46a', 0, 0.7),
    sata: solid('#e0395a', 0, 0.6),
    pasteGrey: solid('#7d8683', 0.1, 0.55),
    rubber: solid('#15171f', 0, 0.9),
    cardboard: solid('#b58d5e', 0, 0.92),
    cardboardEdge: solid('#93703f', 0, 0.95),
    foam: solid('#4b5068', 0, 1),
    cpuLabel: label(
      [
        { text: 'CPU', size: 58, x: 40, y: 92, color: '#5c6763' },
        { text: '8 CORES', size: 24, x: 42, y: 146, color: '#6d7874' },
      ],
      '#c6ccc9',
      256,
      256,
    ),
    m2Label: label(
      [
        { text: 'M.2 NVMe', size: 44, x: 34, y: 66 },
        { text: '2280 / 2 TB', size: 26, x: 34, y: 116, color: '#d9c9ff' },
      ],
      '#3b2a7a',
      512,
      170,
    ),
    ssdLabel: label(
      [
        { text: 'SATA', size: 54, x: 34, y: 80 },
        { text: '2.5" SSD', size: 34, x: 34, y: 140, color: '#d9c9ff' },
      ],
      '#3b2a7a',
      384,
      512,
      (c, w, h) => {
        c.fillStyle = '#a678ff';
        c.fillRect(0, h - 26, w, 26);
      },
    ),
    psuLabel: label(
      [
        { text: '750 W', size: 92, x: 44, y: 90 },
        { text: 'ATX 3.1', size: 40, x: 46, y: 170, color: '#ff8089' },
      ],
      '#1b1b22',
      640,
      256,
    ),
    gpuLabel: label(
      [{ text: 'GRAPHICS', size: 62, x: 30, y: 52, color: '#f4f6ff' }],
      '#2b3230',
      512,
      104,
    ),
    boxLabel: label(
      [
        { text: 'MOTHERBOARD', size: 44, x: 30, y: 56, color: '#4c3718' },
        {
          text: layout.board.h > 30 ? 'ATX' : layout.board.w > 20 ? 'MICRO-ATX' : 'MINI-ITX',
          size: 30,
          x: 30,
          y: 108,
          color: '#6d5126',
        },
      ],
      '#b58d5e',
      512,
      144,
    ),
    mat: new MeshStandardMaterial({
      roughness: 0.92,
      metalness: 0,
      map: canvasTexture(1024, 768, drawMat),
    }),
    stand: solid('#7440f0', 0.1, 0.55),
    standTop: solid('#4d22b8', 0.1, 0.7),
    mark: new MeshBasicMaterial({
      color: new Color('#ff9a3d'),
      transparent: true,
      opacity: 0.95,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
    markFill: new MeshBasicMaterial({
      color: new Color('#ff9a3d'),
      transparent: true,
      opacity: 0.22,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      side: DoubleSide,
    }),
  };
}

function drawMat(context: CanvasRenderingContext2D, width: number, height: number) {
  context.fillStyle = '#2b2b35';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = 'rgba(235,235,250,0.13)';
  context.lineWidth = 1.5;
  const step = width / 32;
  for (let x = step; x < width; x += step) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = step; y < height; y += step) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  context.strokeStyle = 'rgba(160,125,255,0.95)';
  context.lineWidth = 4;
  context.strokeRect(step, step, width - 2 * step, height - 2 * step);
}

function drawBoard(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  layout: Layout,
  font: (px: number, weight?: number) => string,
) {
  const { board } = layout;
  const s = width / board.w;
  const at = (x: number) => x * s;
  context.fillStyle = '#1f1f28';
  context.fillRect(0, 0, width, height);

  context.lineCap = 'round';
  context.lineJoin = 'round';
  const trace = (points: [number, number][], color: string, size: number) => {
    context.strokeStyle = color;
    context.lineWidth = size * s;
    context.beginPath();
    points.forEach(([x, y], index) =>
      index ? context.lineTo(at(x), at(y)) : context.moveTo(at(x), at(y)),
    );
    context.stroke();
  };

  const dim = '#5a5a70';
  const [cx, cy] = board.cpu;
  const firstDimm = board.dimmX[0]!;
  for (let i = 0; i < 26; i++) {
    const y = board.dimmY[0] + 1 + (i * (board.dimmY[1] - board.dimmY[0] - 2)) / 25;
    const start = cy - 2.6 + (i * 5.2) / 25;
    trace(
      [
        [cx + 2.4, start],
        [cx + 3 + Math.abs(i - 12.5) * 0.05, start],
        [firstDimm - 0.7 - Math.abs(i - 12.5) * 0.05, y],
        [board.dimmX[board.dimmX.length - 1]! + 0.4, y],
      ],
      dim,
      0.07,
    );
  }
  for (let i = 0; i < 22; i++) {
    const x = 5 + i * 0.38;
    trace(
      [
        [cx - 2.2 + i * 0.2, cy + 2.4],
        [cx - 2.2 + i * 0.2, cy + 3.4 + Math.abs(i - 11) * 0.06],
        [x, board.pcieY - 1.6 - Math.abs(i - 11) * 0.06],
        [x, board.pcieY],
      ],
      dim,
      0.07,
    );
  }
  const lower = board.h - 2;
  for (let i = 0; i < 18; i++) {
    const y = board.pcieY + 2.4 + i * 0.42;
    if (y > lower) break;
    trace(
      [
        [1.2 + (i % 5) * 0.5, y],
        [9 + (i % 7), y],
        [9.6 + (i % 7), Math.min(lower, y + 0.6)],
        [board.w - 2.4 - (i % 4) * 0.4, Math.min(lower, y + 0.6)],
      ],
      dim,
      0.06,
    );
  }

  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 260; i++) {
    const x = random() * board.w;
    const y = random() * board.h;
    context.fillStyle = '#c9a24e';
    context.beginPath();
    context.arc(at(x), at(y), 0.055 * s, 0, Math.PI * 2);
    context.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = random() * (board.w - 2) + 1;
    const y = random() * (board.h - 2) + 1;
    const flat = random() > 0.5;
    context.fillStyle = i % 3 ? '#20262a' : '#8a6a3e';
    context.fillRect(at(x), at(y), (flat ? 0.3 : 0.16) * s, (flat ? 0.16 : 0.3) * s);
    context.fillStyle = '#c4ccc8';
    if (flat) {
      context.fillRect(at(x) - 0.06 * s, at(y), 0.06 * s, 0.16 * s);
      context.fillRect(at(x + 0.3), at(y), 0.06 * s, 0.16 * s);
    } else {
      context.fillRect(at(x), at(y) - 0.06 * s, 0.16 * s, 0.06 * s);
      context.fillRect(at(x), at(y + 0.3), 0.16 * s, 0.06 * s);
    }
  }

  const silk = '#eef1ff';
  context.strokeStyle = silk;
  context.lineWidth = 0.05 * s;
  const outline = (x0: number, y0: number, x1: number, y1: number) =>
    context.strokeRect(at(x0), at(y0), (x1 - x0) * s, (y1 - y0) * s);
  const [sx0, sy0, sx1, sy1] =
    layout.socket === 'LGA'
      ? [cx - 3.2, cy - 3.7, cx + 3.2, cy + 3.7]
      : layout.socket === 'AM4'
        ? [cx - 2.9, cy - 3.3, cx + 3.1, cy + 2.9]
        : [cx - 3.5, cy - 3.5, cx + 3.5, cy + 3.6];
  outline(sx0, sy0, sx1, sy1);
  outline(board.m2[0] - 0.3, board.m2[1] - 1.35, board.m2[0] + 9.2, board.m2[1] + 1.35);

  context.fillStyle = silk;
  context.beginPath();
  context.moveTo(at(sx0), at(sy1));
  context.lineTo(at(sx0 + 0.7), at(sy1));
  context.lineTo(at(sx0), at(sy1 - 0.7));
  context.fill();

  for (const [x, y] of board.holes) {
    context.fillStyle = '#c4ccc8';
    context.beginPath();
    context.arc(at(x), at(y), 0.42 * s, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#0b0b0e';
    context.beginPath();
    context.arc(at(x), at(y), 0.2 * s, 0, Math.PI * 2);
    context.fill();
  }

  const write = (text: string, x: number, y: number, size: number, turn = 0) => {
    context.save();
    context.translate(at(x), at(y));
    context.rotate(turn);
    context.font = font(size * s);
    context.fillStyle = silk;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, 0, 0);
    context.restore();
  };
  board.dimmX.forEach((x, index) => {
    const name = board.dimmX.length === 2 ? ['A', 'B'][index]! : ['A1', 'A2', 'B1', 'B2'][index]!;
    write(name, x, board.dimmY[1] + 0.5, 0.46);
  });
  write('PCIE1 x16', 17.2 > board.w ? 9 : 16.6, board.pcieY + 0.95, 0.5);
  if (board.pcieLowY) write('PCIE3 x4', 9.2, board.pcieLowY - 0.95, 0.5);
  write('M2_1', board.m2[0] + 4.4, board.m2[1], 0.6);
  write('CPU_PWR1', 4.6, 2.0, 0.4);
  write('ATX_PWR1', board.w - 2.1, board.atxY, 0.5, -Math.PI / 2);
  write('SATA', board.w - 2.6, board.sataY, 0.5, -Math.PI / 2);
  write('JFP1', board.jfp[0], board.jfp[1] - 0.85, 0.46);
  if (board.h > 30) write('ZK-ATX', 8.4, 27.1, 0.8);
}
