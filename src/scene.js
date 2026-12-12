import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/*
 * "Yapının görünmeyen gücü" — özgün, prosedürel bir yapı kesiti.
 * Kaydırma ilerledikçe yapının kabuğu röntgen gibi şeffaflaşır ve içindeki
 * dört mekanik sistem sırayla canlanır: iklimlendirme, havalandırma,
 * mekanik tesisat, enerji/PV. Kanallarda hava, borularda su, kablolarda
 * enerji akar. Harici model veya doku kullanılmaz.
 */

const COLOR = {
  navy: 0x0b1f3b,
  steel: 0x466a8e,
  steelSoft: 0x8fb0d0,
  ivory: 0xf4ede3,
  paper: 0xfbf8f3,
  grey: 0x9ba6b2,
  ghost: 0xc9d0d8,
};

const W = 8; // yapı genişliği (x)
const D = 5; // derinlik (z)
const FH = 1.35; // kat yüksekliği
const FLOORS = 4;
const H = FH * FLOORS;

export { CHAPTERS } from "./chapters.js";

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const window01 = (p, a, b, ramp = 0.04) =>
  Math.min(smooth(a - ramp, a + ramp, p), 1 - smooth(b - ramp, b + ramp, p));

/** Köşeleri yuvarlatılmış eksen hizalı çoklu çizgi. */
function routedPath(points, radius = 0.18) {
  const path = new THREE.CurvePath();
  const v = points.map((p) => new THREE.Vector3(...p));
  let cursor = v[0].clone();
  for (let i = 1; i < v.length; i++) {
    const corner = v[i];
    const next = v[i + 1];
    if (!next) {
      path.add(new THREE.LineCurve3(cursor, corner));
      break;
    }
    const inDir = corner
      .clone()
      .sub(v[i - 1])
      .normalize();
    const outDir = next.clone().sub(corner).normalize();
    const r = Math.min(
      radius,
      corner.distanceTo(v[i - 1]) / 2,
      corner.distanceTo(next) / 2,
    );
    const a = corner.clone().addScaledVector(inDir, -r);
    const b = corner.clone().addScaledVector(outDir, r);
    if (cursor.distanceTo(a) > 1e-4) path.add(new THREE.LineCurve3(cursor, a));
    path.add(new THREE.QuadraticBezierCurve3(a, corner.clone(), b));
    cursor = b;
  }
  return path;
}

/** Eksen hizalı dikdörtgen kanal: her düz parça için bir kutu. */
function ductGeometry(points, w, h) {
  const geos = [];
  for (let i = 1; i < points.length; i++) {
    const a = new THREE.Vector3(...points[i - 1]);
    const b = new THREE.Vector3(...points[i]);
    const len = a.distanceTo(b) + w;
    const dx = Math.abs(b.x - a.x),
      dy = Math.abs(b.y - a.y);
    const size =
      dx > 1e-3 ? [len, h, w] : dy > 1e-3 ? [w, len, w] : [w, h, len];
    const g = new THREE.BoxGeometry(...size);
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    geos.push(g);
  }
  return geos;
}

export function createScene(host, { reduced = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  const small = innerWidth < 800;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(COLOR.ivory, 0);
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();

  // Işık: sıcak fildişi gökyüzü, lacivert zemin yansıması, tek gölgeli ana ışık.
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0x40536b, 0.75));
  const sun = new THREE.DirectionalLight(0xfff6ea, 3.1);
  sun.position.set(9, 16, 8);
  sun.castShadow = !small;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 11,
    top: 11,
    bottom: -11,
    near: 1,
    far: 45,
  });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const back = new THREE.DirectionalLight(0xcfe0f0, 0.9);
  back.position.set(-10, 6, -8);
  scene.add(back);

  const world = new THREE.Group();
  scene.add(world);
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // --- Zemin: gölge alan yüzey ve ölçü ızgarası ----------------------------
  const ground = new THREE.Mesh(
    track(new THREE.PlaneGeometry(80, 80)),
    track(new THREE.ShadowMaterial({ color: COLOR.navy, opacity: 0.2 })),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);
  const grid = new THREE.GridHelper(36, 36, COLOR.steel, COLOR.steel);
  grid.material.transparent = true;
  grid.material.opacity = 0.1;
  grid.material.depthWrite = false;
  grid.position.y = 0.012;
  world.add(grid);
  track(grid.geometry);
  track(grid.material);

  // --- Kabuk ---------------------------------------------------------------
  const shell = new THREE.Group();
  world.add(shell);
  const shellMat = track(
    new THREE.MeshStandardMaterial({
      color: COLOR.paper,
      roughness: 0.86,
      metalness: 0,
      transparent: true,
    }),
  );
  const coreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9cfc1,
      roughness: 0.9,
      transparent: true,
    }),
  );
  const glassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9fb4c8,
      roughness: 0.06,
      metalness: 0.3,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const lineMat = track(
    new THREE.LineBasicMaterial({
      color: COLOR.navy,
      transparent: true,
      opacity: 0.5,
    }),
  );
  const addBox = (group, size, pos, mat, shadow = true) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(...size)), mat);
    mesh.position.set(...pos);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  addBox(shell, [W + 1.2, 0.08, D + 1.2], [0, 0.04, 0], shellMat);
  for (let f = 0; f <= FLOORS; f++)
    addBox(shell, [W, 0.14, D], [0, f * FH + 0.07, 0], shellMat);
  // Çatı korkuluğu
  addBox(shell, [W, 0.32, 0.08], [0, H + 0.3, D / 2 - 0.04], shellMat);
  addBox(shell, [W, 0.32, 0.08], [0, H + 0.3, -D / 2 + 0.04], shellMat);
  addBox(shell, [0.08, 0.32, D], [W / 2 - 0.04, H + 0.3, 0], shellMat);
  addBox(shell, [0.08, 0.32, D], [-W / 2 + 0.04, H + 0.3, 0], shellMat);
  for (const x of [-W / 2 + 0.12, -W / 6, W / 6, W / 2 - 0.12])
    for (const z of [-D / 2 + 0.12, D / 2 - 0.12])
      addBox(shell, [0.16, H, 0.16], [x, H / 2, z], shellMat);
  // Çekirdek (merdiven / asansör / şaft)
  addBox(
    shell,
    [1.3, H + 0.7, 1.5],
    [-W / 2 + 1.1, (H + 0.7) / 2, -D / 2 + 1.0],
    coreMat,
  );
  // Cephe camları: ön ve sağ yüz
  const glassFront = new THREE.Mesh(
    track(new THREE.PlaneGeometry(W, H)),
    glassMat,
  );
  glassFront.position.set(0, H / 2, D / 2 + 0.025);
  const glassSide = new THREE.Mesh(
    track(new THREE.PlaneGeometry(D, H)),
    glassMat,
  );
  glassSide.position.set(W / 2 + 0.025, H / 2, 0);
  glassSide.rotation.y = Math.PI / 2;
  shell.add(glassFront, glassSide);
  // Cephe çizgileri: kat kenarları ve dikmeler
  const lines = [];
  const seg = (a, b) => lines.push(...a, ...b);
  for (let f = 0; f <= FLOORS; f++) {
    const y = f * FH + 0.14;
    seg([-W / 2, y, D / 2], [W / 2, y, D / 2]);
    seg([W / 2, y, D / 2], [W / 2, y, -D / 2]);
    seg([W / 2, y, -D / 2], [-W / 2, y, -D / 2]);
    seg([-W / 2, y, -D / 2], [-W / 2, y, D / 2]);
  }
  for (let x = -W / 2; x <= W / 2 + 1e-6; x += W / 10)
    seg([x, 0, D / 2], [x, H, D / 2]);
  for (let z = -D / 2; z <= D / 2 + 1e-6; z += D / 6)
    seg([W / 2, 0, z], [W / 2, H, z]);
  seg([-W / 2, 0, D / 2], [-W / 2, H, D / 2]);
  seg([-W / 2, 0, -D / 2], [-W / 2, H, -D / 2]);
  seg([W / 2, 0, -D / 2], [W / 2, H, -D / 2]);
  // Çizgiler yüzeylerle aynı düzlemde kalmasın (z-fighting = titreme).
  for (let i = 0; i < lines.length; i += 3) {
    const x = lines[i],
      z = lines[i + 2];
    if (Math.abs(Math.abs(x) - W / 2) < 1e-6) lines[i] += Math.sign(x) * 0.045;
    if (Math.abs(Math.abs(z) - D / 2) < 1e-6)
      lines[i + 2] += Math.sign(z) * 0.045;
  }
  const lineGeo = track(new THREE.BufferGeometry());
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));
  shell.add(new THREE.LineSegments(lineGeo, lineMat));

  // --- Sistemler -----------------------------------------------------------
  const systems = {};
  const ghost = new THREE.Color(COLOR.ghost);
  function system(id) {
    const group = new THREE.Group();
    world.add(group);
    const entry = {
      group,
      mats: [],
      flows: [],
      spinners: [],
      level: 0,
      show: 0,
    };
    entry.mat = (color, options = {}) => {
      const m = track(
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.42,
          metalness: 0.35,
          transparent: true,
          ...options,
        }),
      );
      m.userData.base = new THREE.Color(color);
      entry.mats.push(m);
      return m;
    };
    entry.mesh = (geo, mat, pos = [0, 0, 0]) => {
      const mesh = new THREE.Mesh(track(geo), mat);
      mesh.position.set(...pos);
      mesh.castShadow = true;
      group.add(mesh);
      return mesh;
    };
    entry.duct = (points, w, h, mat) =>
      ductGeometry(points, w, h).forEach((g) => entry.mesh(g, mat));
    // Segment sayısı boru uzunluğuyla orantılı: kısa borular gereksiz
    // geometri taşımaz (mobilde kurulum süresi belirgin kısalır).
    entry.pipe = (points, r, mat) => {
      const path = routedPath(points);
      const segments = Math.min(
        96,
        Math.max(12, Math.round(path.getLength() * 9)),
      );
      return entry.mesh(
        new THREE.TubeGeometry(path, segments, r, small ? 8 : 10),
        mat,
      );
    };
    entry.flow = (points, { count = 14, size = 0.05, speed = 0.12, color }) => {
      const curve = routedPath(points);
      const length = curve.getLength();
      const n = Math.max(4, Math.round(count * (length / 8)));
      const material = track(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          depthTest: false,
        }),
      );
      const mesh = new THREE.InstancedMesh(
        track(new THREE.SphereGeometry(size, 10, 8)),
        material,
        n,
      );
      mesh.frustumCulled = false;
      group.add(mesh);
      // Eğri bir kez örneklenir; her karede yay uzunluğu araması yapılmaz.
      const steps = Math.max(64, Math.round(length * 24));
      const table = new Float32Array((steps + 1) * 3);
      for (let k = 0; k <= steps; k++) {
        curve.getPointAt(k / steps, point);
        table.set([point.x, point.y, point.z], k * 3);
      }
      entry.flows.push({
        table,
        steps,
        mesh,
        n,
        speed: (speed / Math.max(length, 1)) * 8,
        material,
      });
    };
    systems[id] = entry;
    return entry;
  }

  const matrix = new THREE.Matrix4();
  const UP = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  const ceiling = (f) => f * FH + FH - 0.3;
  const coreX = -W / 2 + 1.1;

  // 1) İklimlendirme: çatıda soğutma grupları, şaftta gidiş/dönüş boruları,
  //    katlarda fan coil üniteleri.
  {
    const s = system("hvac");
    const body = s.mat(0xdfe5ec, { metalness: 0.5, roughness: 0.32 });
    const pipeMat = s.mat(COLOR.steel, { metalness: 0.55, roughness: 0.3 });
    const fanMat = s.mat(COLOR.navy, { metalness: 0.4 });
    for (const x of [1.3, 3.0]) {
      s.mesh(new THREE.BoxGeometry(1.45, 0.62, 1.0), body, [
        x,
        H + 0.45,
        -1.35,
      ]);
      for (const dx of [-0.36, 0.36]) {
        const ring = s.mesh(
          new THREE.CylinderGeometry(0.27, 0.27, 0.06, 28),
          fanMat,
          [x + dx, H + 0.79, -1.35],
        );
        const blades = s.mesh(new THREE.BoxGeometry(0.46, 0.02, 0.07), body, [
          x + dx,
          H + 0.83,
          -1.35,
        ]);
        s.spinners.push(blades);
        ring.castShadow = false;
      }
    }
    const supply = [
      [3.0, H + 0.2, -2.05],
      [-1.75, H + 0.2, -2.05],
      [-1.75, 0.5, -2.05],
    ];
    s.pipe(supply, 0.055, pipeMat);
    s.pipe(
      [
        [3.2, H + 0.32, -2.2],
        [-1.5, H + 0.32, -2.2],
        [-1.5, 0.5, -2.2],
      ],
      0.055,
      pipeMat,
    );
    for (let f = 0; f < FLOORS; f++) {
      const y = ceiling(f) + 0.18;
      s.pipe(
        [
          [-1.75, y, -2.05],
          [3.3, y, -2.05],
        ],
        0.04,
        pipeMat,
      );
      for (const x of [-0.4, 1.2, 2.8]) {
        s.mesh(new THREE.BoxGeometry(0.62, 0.2, 0.42), body, [
          x,
          ceiling(f) + 0.08,
          -1.65,
        ]);
        s.pipe(
          [
            [x, y, -2.05],
            [x, y, -1.85],
          ],
          0.025,
          pipeMat,
        );
      }
      s.flow(
        [
          [-1.75, H + 0.2, -2.05],
          [-1.75, y, -2.05],
          [3.3, y, -2.05],
        ],
        {
          count: 10,
          size: 0.045,
          speed: 0.11,
          color: 0x2e6cb0,
        },
      );
    }
    s.flow(
      [
        [3.0, H + 0.2, -2.05],
        [-1.75, H + 0.2, -2.05],
      ],
      { count: 10, size: 0.05, speed: 0.11, color: 0x2e6cb0 },
    );
  }

  // 2) Havalandırma: çatıda klima santrali, şaft kanalı, katlarda ana kanal,
  //    tali kanallar ve menfezler; içinde akan hava.
  {
    const s = system("havalandirma");
    const sheet = s.mat(0xb7c6d5, { metalness: 0.62, roughness: 0.34 });
    const unit = s.mat(0xe7ecf1, { metalness: 0.3, roughness: 0.4 });
    const grille = s.mat(COLOR.steel, { metalness: 0.3 });
    s.mesh(new THREE.BoxGeometry(2.0, 0.85, 1.05), unit, [
      -1.55,
      H + 0.56,
      -0.75,
    ]);
    s.mesh(new THREE.BoxGeometry(0.06, 0.6, 0.8), grille, [
      -0.53,
      H + 0.56,
      -0.75,
    ]);
    const rx = -2.2,
      rz = -0.6;
    s.duct(
      [
        [rx, H + 0.4, rz],
        [rx, ceiling(0), rz],
      ],
      0.42,
      0.42,
      sheet,
    );
    for (let f = 0; f < FLOORS; f++) {
      const y = ceiling(f);
      const main = [
        [rx, y, rz],
        [rx, y, 0.75],
        [3.45, y, 0.75],
      ];
      s.duct(main, 0.4, 0.24, sheet);
      for (const x of [-0.7, 1.0, 2.7]) {
        s.duct(
          [
            [x, y, 0.75],
            [x, y, 2.0],
          ],
          0.24,
          0.16,
          sheet,
        );
        s.duct(
          [
            [x, y, 0.75],
            [x, y, -0.55],
          ],
          0.24,
          0.16,
          sheet,
        );
        s.mesh(new THREE.BoxGeometry(0.34, 0.03, 0.34), grille, [
          x,
          y - 0.1,
          2.0,
        ]);
        s.mesh(new THREE.BoxGeometry(0.34, 0.03, 0.34), grille, [
          x,
          y - 0.1,
          -0.55,
        ]);
        s.flow(
          [
            [x, y, 0.75],
            [x, y, 2.0],
          ],
          { count: 18, size: 0.035, speed: 0.1, color: 0x6f9ac4 },
        );
      }
      s.flow([[rx, H + 0.4, rz], ...main], {
        count: 12,
        size: 0.04,
        speed: 0.13,
        color: 0x6f9ac4,
      });
    }
  }

  // 3) Mekanik tesisat: su deposu ve pompalar, kolon hattı, kat dağıtımı.
  {
    const s = system("mekanik-tesisat");
    const pipe = s.mat(COLOR.navy, { metalness: 0.5, roughness: 0.32 });
    const tank = s.mat(0xd9dfe6, { metalness: 0.55, roughness: 0.28 });
    const pump = s.mat(COLOR.steel, { metalness: 0.4 });
    for (const x of [-3.25, -2.45])
      s.mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.95, 32), tank, [
        x,
        0.62,
        1.55,
      ]);
    s.mesh(new THREE.BoxGeometry(0.5, 0.36, 0.36), pump, [-1.6, 0.33, 1.6]);
    const riser = [
      [-1.6, 0.4, 1.95],
      [-3.2, 0.4, 1.95],
      [-3.2, H + 0.1, 1.95],
    ];
    s.pipe(
      [
        [-2.45, 0.4, 1.55],
        [-1.85, 0.4, 1.55],
      ],
      0.05,
      pipe,
    );
    s.pipe(riser, 0.06, pipe);
    for (let f = 0; f < FLOORS; f++) {
      const y = f * FH + 0.34;
      const run = [
        [-3.2, y, 1.95],
        [-3.2, y, 2.2],
        [2.0, y, 2.2],
        [2.0, y, 0.3],
      ];
      s.pipe(run, 0.04, pipe);
      for (const x of [-1.2, 0.4])
        s.pipe(
          [
            [x, y, 2.2],
            [x, y + 0.45, 2.2],
          ],
          0.03,
          pipe,
        );
      // Yangın hattı: tavan altında
      const sprinkler = [
        [-3.2, ceiling(f) + 0.22, 1.95],
        [3.3, ceiling(f) + 0.22, 1.95],
      ];
      s.pipe(sprinkler, 0.028, pump);
      for (let x = -2.2; x <= 3.2; x += 1.1)
        s.mesh(new THREE.CylinderGeometry(0.04, 0.02, 0.1, 10), pump, [
          x,
          ceiling(f) + 0.14,
          1.95,
        ]);
      s.flow(
        [
          [-1.6, 0.4, 1.95],
          [-3.2, 0.4, 1.95],
          [-3.2, y, 1.95],
          ...run.slice(1),
        ],
        {
          count: 12,
          size: 0.04,
          speed: 0.12,
          color: 0x1f5d99,
        },
      );
    }
  }

  // 4) Enerji ve PV: çatıda eğimli paneller, cephe boyunca kablo tavası,
  //    zemin katta invertör; panellerden binaya akan enerji.
  {
    const s = system("enerji");
    const cells = document.createElement("canvas");
    cells.width = 128;
    cells.height = 192;
    const cx = cells.getContext("2d");
    cx.fillStyle = "#0b1f3b";
    cx.fillRect(0, 0, 128, 192);
    cx.strokeStyle = "#5f84aa";
    cx.lineWidth = 2;
    for (let x = 0; x <= 128; x += 32) cx.strokeRect(x, 0, 0, 192);
    for (let y = 0; y <= 192; y += 32) cx.strokeRect(0, y, 128, 0);
    const texture = track(new THREE.CanvasTexture(cells));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const panel = s.mat(0xffffff, {
      map: texture,
      metalness: 0.6,
      roughness: 0.22,
    });
    const frame = s.mat(0xdfe5ec, { metalness: 0.6, roughness: 0.3 });
    const cable = s.mat(COLOR.steel, { metalness: 0.4 });
    const panelGeo = new THREE.BoxGeometry(0.92, 0.04, 1.3);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 2; j++) {
        const p = s.mesh(panelGeo.clone(), panel, [
          -1.35 + i * 1.02,
          H + 0.55,
          0.55 + j * 1.45,
        ]);
        p.rotation.x = -0.32;
        s.mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), frame, [
          -1.35 + i * 1.02,
          H + 0.35,
          0.95 + j * 1.45,
        ]);
      }
    panelGeo.dispose();
    s.mesh(new THREE.BoxGeometry(0.62, 0.85, 0.28), frame, [3.35, 0.55, 2.2]);
    const tray = [
      [3.9, H + 0.3, 2.0],
      [4.12, H + 0.3, 2.0],
      [4.12, 0.6, 2.0],
      [3.55, 0.6, 2.2],
    ];
    s.pipe(tray, 0.045, cable);
    s.pipe(
      [
        [3.7, H + 0.3, 1.2],
        [3.9, H + 0.3, 2.0],
      ],
      0.03,
      cable,
    );
    s.flow(
      [
        [-1.0, H + 0.36, 1.2],
        [3.7, H + 0.36, 1.2],
        [3.9, H + 0.3, 2.0],
        ...tray.slice(1),
      ],
      {
        count: 16,
        size: 0.06,
        speed: 0.2,
        color: 0x2f7fd0,
      },
    );
    for (let f = 0; f < FLOORS; f++) {
      const y = f * FH + 1.0;
      s.flow(
        [
          [3.35, 0.6, 2.2],
          [3.35, y, 2.25],
          [-3.0, y, 2.25],
        ],
        {
          count: 6,
          size: 0.04,
          speed: 0.16,
          color: 0x2f7fd0,
        },
      );
    }
  }

  // --- Kamera güzergâhı ----------------------------------------------------
  const keys = [
    { p: 0, pos: [15.5, 10, 17], look: [0.4, 2.6, 0] },
    { p: 0.16, pos: [12.5, 8, 14], look: [0.2, 2.7, 0] },
    { p: 0.3, pos: [7.5, 11.5, 9.5], look: [1.4, 4.9, -1.0] },
    { p: 0.46, pos: [9.5, 5.2, 10.5], look: [0.6, 2.9, 0.4] },
    { p: 0.62, pos: [-6.5, 4.8, 14.5], look: [-0.6, 2.3, 1.0] },
    { p: 0.78, pos: [12.5, 13, 13.5], look: [0.8, 4.4, 0.8] },
    { p: 0.94, pos: [16, 10.5, 18], look: [0.3, 2.6, 0] },
    { p: 1, pos: [16, 10.5, 18], look: [0.3, 2.6, 0] },
  ].map((k) => ({
    ...k,
    pos: new THREE.Vector3(...k.pos),
    look: new THREE.Vector3(...k.look),
  }));
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  function cameraAt(p) {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1].p) i++;
    const a = keys[i],
      b = keys[i + 1];
    const t = smooth(a.p, b.p, p);
    camPos.lerpVectors(a.pos, b.pos, t);
    tmpLook.lerpVectors(a.look, b.look, t);
  }

  // --- Durum ---------------------------------------------------------------
  let target = reduced ? 0.95 : 0,
    progress = target,
    paused = reduced,
    visible = true,
    frame = 0,
    lastTime = 0,
    clock = 0,
    disposed = false,
    revealed = false,
    entranceAt = reduced ? -Infinity : null,
    width = 1,
    height = 1;
  const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const order = ["hvac", "havalandirma", "mekanik-tesisat", "enerji"];
  const spans = {
    hvac: [0.22, 0.38],
    havalandirma: [0.38, 0.54],
    "mekanik-tesisat": [0.54, 0.7],
    enerji: [0.7, 0.86],
  };

  // Sinematik giriş: kamera uzaktan, hafif dönerek yapıya yaklaşır.
  const entrance = () => {
    if (entranceAt === null) return 0;
    const t = Math.min(1, Math.max(0, (clock - entranceAt) / 3.4));
    return 1 - Math.pow(1 - t, 3);
  };

  function applyState(p, dt) {
    const xray = smooth(0.06, 0.18, p);
    // Hero'da sistemler camın ardında hafifçe akar: görünmeyen güç ipucu.
    const hint = 0.55 * (1 - xray) * entrance();
    shellMat.opacity = 1 - xray * 0.86;
    shellMat.depthWrite = xray < 0.5;
    coreMat.opacity = 1 - xray * 0.8;
    coreMat.depthWrite = xray < 0.5;
    glassMat.opacity = 0.42 - xray * 0.36;
    lineMat.opacity = 0.5 + xray * 0.12;
    ground.material.opacity = 0.2 - xray * 0.11;
    const all = smooth(0.84, 0.92, p);
    for (const id of order) {
      const s = systems[id];
      const [a, b] = spans[id];
      const level = Math.max(window01(p, a, b), all);
      s.level += (level - s.level) * Math.min(1, dt * 6 || 1);
      const show = 0.35 + 0.65 * xray;
      s.group.visible = show > 0.01;
      for (const m of s.mats) {
        m.color.lerpColors(ghost, m.userData.base, s.level);
        m.opacity = show * (0.32 + 0.68 * s.level);
      }
      s.pulse = Math.max(s.level, hint);
      for (const f of s.flows) {
        f.material.opacity = show * s.pulse;
        f.mesh.visible = f.material.opacity > 0.02;
      }
    }
  }

  // Önceden örneklenmiş tablodan doğrusal ara değer.
  function sample(f, t) {
    const x = t * f.steps;
    const k = Math.min(f.steps - 1, Math.floor(x));
    const u = x - k;
    const a = k * 3,
      b = a + 3,
      T = f.table;
    point.set(
      T[a] + (T[b] - T[a]) * u,
      T[a + 1] + (T[b + 1] - T[a + 1]) * u,
      T[a + 2] + (T[b + 2] - T[a + 2]) * u,
    );
  }

  function updateFlows(dt) {
    for (const id of order) {
      const s = systems[id];
      if (!(s.pulse > 0.02)) continue;
      for (const blade of s.spinners) blade.rotation.y += dt * 6 * s.pulse;
      for (const f of s.flows) {
        if (!f.mesh.visible) continue;
        for (let i = 0; i < f.n; i++) {
          sample(f, (i / f.n + clock * f.speed) % 1);
          matrix.makeTranslation(point.x, point.y, point.z);
          f.mesh.setMatrixAt(i, matrix);
        }
        f.mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }
  // Akış noktalarına ilk konumlarını ver (azaltılmış harekette sabit kalır).
  updateFlowsInitial();
  function updateFlowsInitial() {
    for (const id of order)
      for (const f of systems[id].flows) {
        for (let i = 0; i < f.n; i++) {
          sample(f, i / f.n);
          matrix.makeTranslation(point.x, point.y, point.z);
          f.mesh.setMatrixAt(i, matrix);
        }
        f.mesh.instanceMatrix.needsUpdate = true;
      }
  }

  const draw = (time = 0) => {
    frame = 0;
    if (disposed) return;
    const dt = Math.min((time - lastTime) / 1000 || 0, 0.05);
    lastTime = time;
    const animate = !paused && !reduceQuery.matches;
    progress += (target - progress) * (animate ? Math.min(1, dt * 5) : 1);
    if (Math.abs(target - progress) < 1e-4) progress = target;
    if (animate) clock += dt;
    applyState(progress, animate ? dt : 1);
    if (animate) updateFlows(dt);

    cameraAt(progress);
    const portrait = width / height < 0.9;
    const scale =
      (portrait ? 1.66 : width / height < 1.3 ? 1.28 : 1.08) *
      (1 + (1 - smooth(0, 0.16, progress)) * 0.06);
    camPos.sub(tmpLook).multiplyScalar(scale).add(tmpLook);
    const e = entrance();
    if (e < 1) {
      // Uzaktan yaklaşma + yapı etrafında hafif dönüş + alçalan bakış.
      const k = 1 - e;
      camPos.sub(tmpLook);
      camPos.applyAxisAngle(UP, k * 0.55);
      camPos.multiplyScalar(1 + k * 0.42);
      camPos.y += k * 2.4;
      camPos.add(tmpLook);
    }
    // Yavaş, sabit hızlı yörünge nefesi (imleçten bağımsız).
    const drift = Math.sin(clock * 0.12) * 0.25;
    camera.position.copy(camPos);
    camera.position.x += drift;
    camLook.copy(tmpLook);
    camera.lookAt(camLook);
    renderer.render(scene, camera);
    if (!revealed) {
      revealed = true;
      requestAnimationFrame(() => (renderer.domElement.style.opacity = "1"));
      // Güvenlik: sayfa giriş sinyalini vermezse giriş yine başlar.
      setTimeout(() => entranceAt === null && (entranceAt = clock), 4500);
    }
    const settling = Math.abs(target - progress) > 1e-4;
    if (visible && !document.hidden && (animate || settling))
      frame = requestAnimationFrame(draw);
  };
  // Gölgelendiriciler önce (destekleyen tarayıcıda paralel) derlenir; ilk kare
  // hazır olduğunda tuval yumuşakça belirir, sayfa takılmaz.
  let compiled = false;
  const requestDraw = () => {
    if (compiled && !frame && !disposed) frame = requestAnimationFrame(draw);
  };

  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Masaüstünde yapı sağ yarıda, mobilde üst yarıda durur.
    const portrait = width / height < 0.9;
    const ox = portrait ? -width * 0.07 : -width * 0.215;
    const oy = portrait ? height * 0.13 : 0;
    camera.setViewOffset(width, height, ox, oy, width, height);
    camera.updateProjectionMatrix();
    requestDraw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) requestDraw();
    },
    { rootMargin: "100px" },
  );
  visibilityObserver.observe(host);
  const visibility = () => {
    if (!document.hidden) requestDraw();
  };
  const preference = () => requestDraw();
  const contextLost = (event) => {
    event.preventDefault();
    host.classList.remove("webgl-active");
    host.classList.add("webgl-fallback");
    paused = true;
  };
  document.addEventListener("visibilitychange", visibility);
  reduceQuery.addEventListener("change", preference);
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  // Sabit çizim sırası: kamera hareket ettikçe yarı saydam parçaların sırası
  // değişip yanıp sönmesin. Zemin → sistemler → kabuk → cam → çizgi → akış.
  let index = 0;
  const assign = (object, base) =>
    object.traverse((o) => (o.renderOrder = base + index++));
  assign(ground, 0);
  assign(grid, 10);
  order.forEach((id) => assign(systems[id].group, 1000));
  shell.children.forEach((child) => {
    if (child.isLineSegments) assign(child, 5000);
    else if (child.material === glassMat) assign(child, 4000);
    else assign(child, 3000);
  });
  order.forEach((id) =>
    systems[id].flows.forEach((f) => (f.mesh.renderOrder = 6000 + index++)),
  );
  renderer.domElement.style.opacity = "0";
  renderer.domElement.style.transition =
    "opacity 1.1s cubic-bezier(.22,1,.36,1)";
  applyState(progress, 1);
  resize();
  cameraAt(progress);
  camera.position.copy(camPos);
  camera.lookAt(tmpLook);
  Promise.resolve(renderer.compileAsync?.(scene, camera))
    .catch(() => {})
    .then(() => {
      compiled = true;
      requestDraw();
    });
  host.classList.add("webgl-active");

  return {
    start() {
      if (entranceAt === null) entranceAt = clock;
      requestDraw();
    },
    setProgress(value) {
      target = value;
      requestDraw();
    },
    setPaused(value) {
      paused = value;
      requestDraw();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      reduceQuery.removeEventListener("change", preference);
      disposables.forEach((d) => d.dispose?.());
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
