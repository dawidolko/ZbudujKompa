/* Builder: Collects simple solids by material and merges them, so a part made of two hundred pieces costs the
   phone a handful of draw calls instead of two hundred.
   box takes a centre and a size, slab takes two opposite corners. Both round their edges when `r` is given.
   shape extrudes a flat outline along its normal, which is how every sheet with holes is made.
   Cable: A bundle of wires that can be drawn part by part. The rings of all wires share one index order, so a
   single draw range lets the whole bundle grow from the supply towards its socket.
   fan: A framed fan whose axis is z. The blades are a separate object, so they can turn. With a
   `ring` material both faces get a lit ring. */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Euler,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  Quaternion,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec2, Vec3 } from './layout';

type Placement = { r?: number; rot?: Vec3; segments?: number };

const matrixOf = (pos: Vec3, rot: Vec3 = [0, 0, 0]) =>
  new Matrix4().compose(
    new Vector3(...pos),
    new Quaternion().setFromEuler(new Euler(...rot)),
    new Vector3(1, 1, 1),
  );

export class Builder {
  private bins = new Map<Material, BufferGeometry[]>();

  add(material: Material, geometry: BufferGeometry, pos: Vec3 = [0, 0, 0], rot?: Vec3): this {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const name of Object.keys(flat.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') flat.deleteAttribute(name);
    }
    if (!flat.attributes.uv) {
      const count = flat.attributes.position!.count;
      flat.setAttribute('uv', new BufferAttribute(new Float32Array(count * 2), 2));
    }
    flat.morphAttributes = {};
    flat.applyMatrix4(matrixOf(pos, rot));
    const bin = this.bins.get(material);
    if (bin) bin.push(flat);
    else this.bins.set(material, [flat]);
    return this;
  }

  box(material: Material, pos: Vec3, size: Vec3, { r = 0, rot, segments = 2 }: Placement = {}) {
    const geometry =
      r > 0
        ? new RoundedBoxGeometry(size[0], size[1], size[2], segments, r)
        : new BoxGeometry(size[0], size[1], size[2]);
    return this.add(material, geometry, pos, rot);
  }

  slab(material: Material, a: Vec3, b: Vec3, placement?: Placement) {
    const pos: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const size: Vec3 = [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])];
    return this.box(material, pos, size, placement);
  }

  cyl(
    material: Material,
    pos: Vec3,
    radius: number,
    length: number,
    axis: 'x' | 'y' | 'z' = 'z',
    sides = 20,
    top = radius,
  ) {
    const rot: Vec3 =
      axis === 'y' ? [0, 0, 0] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, -Math.PI / 2];
    return this.add(material, new CylinderGeometry(top, radius, length, sides), pos, rot);
  }

  shape(material: Material, shape: Shape, depth: number, pos: Vec3 = [0, 0, 0], rot?: Vec3) {
    const geometry = new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 14,
    });
    return this.add(material, geometry, pos, rot);
  }

  decal(material: Material, pos: Vec3, size: Vec2, rot?: Vec3) {
    return this.add(material, new PlaneGeometry(size[0], size[1]), pos, rot);
  }

  tube(material: Material, points: Vec3[], radius: number, segments = 32, sides = 8) {
    const curve = new CatmullRomCurve3(
      points.map((point) => new Vector3(...point)),
      false,
      'centripetal',
    );
    return this.add(material, new TubeGeometry(curve, segments, radius, sides));
  }

  build(name = ''): Group {
    const group = new Group();
    group.name = name;
    for (const [material, geometries] of this.bins) {
      const merged = mergeGeometries(geometries);
      geometries.forEach((geometry) => geometry.dispose());
      const mesh = new Mesh(merged, material);
      const see = material as MeshStandardMaterial;
      mesh.castShadow = !see.transparent;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    this.bins.clear();
    return group;
  }
}

export function rectShape(x0: number, y0: number, x1: number, y1: number, r = 0): Shape {
  const shape = new Shape();
  tracePath(shape, x0, y0, x1, y1, r);
  return shape;
}

export function rectHole(x0: number, y0: number, x1: number, y1: number, r = 0): Path {
  const path = new Path();
  tracePath(path, x0, y0, x1, y1, r);
  return path;
}

export function circleHole(x: number, y: number, radius: number): Path {
  const path = new Path();
  path.absarc(x, y, radius, 0, Math.PI * 2, true);
  return path;
}

function tracePath(path: Path, x0: number, y0: number, x1: number, y1: number, r: number) {
  if (r <= 0) {
    path.moveTo(x0, y0);
    path.lineTo(x1, y0);
    path.lineTo(x1, y1);
    path.lineTo(x0, y1);
    path.closePath();
    return;
  }
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.quadraticCurveTo(x1, y0, x1, y0 + r);
  path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1);
  path.lineTo(x0 + r, y1);
  path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r);
  path.quadraticCurveTo(x0, y0, x0 + r, y0);
}

export class Cable extends Group {
  private mesh: Mesh;
  private total: number;
  centre: CatmullRomCurve3;
  private plug: Group | null = null;

  constructor(
    material: Material,
    route: Vec3[],
    wires: ((point: number) => Vec3)[],
    radius: number,
    segments = 48,
    sides = 7,
  ) {
    super();
    const position: number[] = [];
    const normal: number[] = [];
    const rings: number[] = [];
    const point = new Vector3();
    const direction = new Vector3();

    wires.forEach((offset, wire) => {
      const curve = new CatmullRomCurve3(
        route.map((base, index) => {
          const [dx, dy, dz] = offset(index / (route.length - 1));
          return new Vector3(base[0] + dx, base[1] + dy, base[2] + dz);
        }),
        false,
        'centripetal',
      );
      const frames = curve.computeFrenetFrames(segments);
      rings[wire] = position.length / 3;
      for (let i = 0; i <= segments; i++) {
        curve.getPointAt(i / segments, point);
        for (let j = 0; j < sides; j++) {
          const angle = (j / sides) * Math.PI * 2;
          direction
            .copy(frames.normals[i]!)
            .multiplyScalar(Math.cos(angle))
            .addScaledVector(frames.binormals[i]!, Math.sin(angle));
          position.push(
            point.x + direction.x * radius,
            point.y + direction.y * radius,
            point.z + direction.z * radius,
          );
          normal.push(direction.x, direction.y, direction.z);
        }
      }
    });

    const index: number[] = [];
    for (let i = 0; i < segments; i++) {
      for (let wire = 0; wire < wires.length; wire++) {
        const start = rings[wire]! + i * sides;
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides;
          const a = start + j;
          const b = start + next;
          const c = a + sides;
          const d = b + sides;
          index.push(a, b, c, b, d, c);
        }
      }
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
    geometry.setIndex(index);
    this.total = index.length;
    this.mesh = new Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.add(this.mesh);
    this.centre = new CatmullRomCurve3(
      route.map((base) => new Vector3(...base)),
      false,
      'centripetal',
    );
  }

  withPlug(plug: Group): this {
    this.plug = plug;
    this.add(plug);
    return this;
  }

  reveal(t: number) {
    const segment = this.total / 48;
    this.mesh.geometry.setDrawRange(0, Math.round((t * this.total) / segment) * segment);
    this.visible = t > 0.001;
    if (this.plug) this.centre.getPointAt(Math.min(1, Math.max(0, t)), this.plug.position);
  }
}

export type Fan = Group & { rotor: Group };

export function fan(
  size: number,
  depth: number,
  materials: { frame: Material; blade: MeshStandardMaterial; hub: Material; ring?: Material },
  { frame = true, blades = 9 }: { frame?: boolean; blades?: number } = {},
): Fan {
  const half = size / 2;
  const radius = half * (frame ? 0.93 : 0.98);
  const group = new Group() as Fan;

  if (frame) {
    const outline = rectShape(-half, -half, half, half, size * 0.06);
    outline.holes.push(circleHole(0, 0, radius));
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const) {
      outline.holes.push(circleHole(x * half * 0.875, y * half * 0.875, size * 0.018));
    }
    const body = new Builder();
    body.shape(materials.frame, outline, depth, [0, 0, -depth / 2]);
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + 0.5;
      body.box(
        materials.frame,
        [Math.cos(angle) * half * 0.6, Math.sin(angle) * half * 0.6, -depth / 2 + 0.12],
        [half * 0.75, size * 0.022, 0.2],
        { rot: [0, 0, angle] },
      );
    }
    body.cyl(materials.frame, [0, 0, -depth / 2 + 0.12], size * 0.17, 0.24, 'z', 28);
    if (materials.ring) {
      const ring = new TorusGeometry(radius * 0.985, size * 0.018, 8, 64);
      body.add(materials.ring, ring, [0, 0, depth / 2]);
      body.add(materials.ring, ring.clone(), [0, 0, -depth / 2]);
    }
    group.add(body.build());
  }

  const rotor = new Builder();
  const hub = size * 0.165;
  rotor.cyl(materials.hub, [0, 0, 0.04], hub, depth * 0.8, 'z', 32, hub * 0.97);
  for (let i = 0; i < blades; i++) {
    rotor.add(
      materials.blade,
      bladeGeometry(hub * 0.95, radius * 0.96, depth * 0.72, blades),
      [0, 0, 0],
      [0, 0, (i / blades) * Math.PI * 2],
    );
  }
  group.rotor = rotor.build();
  group.add(group.rotor);
  materials.blade.side = DoubleSide;
  return group;
}

function bladeGeometry(inner: number, outer: number, depth: number, blades: number) {
  const radial = 6;
  const across = 5;
  const sweep = ((Math.PI * 2) / blades) * 1.06;
  const position: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= radial; i++) {
    const t = i / radial;
    const r = inner + (outer - inner) * t;
    const lean = t * t * 0.42;
    const width = sweep * (0.86 + 0.14 * t);
    for (let j = 0; j <= across; j++) {
      const s = j / across;
      const angle = lean + width * s;
      const z = depth * (0.5 - s) * (1 - 0.35 * t) + Math.sin(s * Math.PI) * depth * 0.1;
      position.push(Math.cos(angle) * r, Math.sin(angle) * r, z);
    }
  }
  const row = across + 1;
  for (let i = 0; i < radial; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * row + j;
      index.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
