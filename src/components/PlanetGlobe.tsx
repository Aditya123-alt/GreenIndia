import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface PlanetGlobeProps {
  withGreenery: boolean;
}

function createEarthTextures(withGreenery: boolean): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 2048;
  const height = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  // Rich ocean bathymetry base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  if (withGreenery) {
    oceanGrad.addColorStop(0, '#092B56');
    oceanGrad.addColorStop(0.25, '#0F4C8A');
    oceanGrad.addColorStop(0.5, '#1360A8');
    oceanGrad.addColorStop(0.75, '#0F4C8A');
    oceanGrad.addColorStop(1, '#092B56');
  } else {
    oceanGrad.addColorStop(0, '#16283D');
    oceanGrad.addColorStop(0.5, '#1F3E5E');
    oceanGrad.addColorStop(1, '#16283D');
  }
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle deep ocean currents
  for (let i = 0; i < 65; i++) {
    const cx = ((i * 317) % width);
    const cy = ((i * 193) % height);
    const rad = 110 + (i % 5) * 45;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rad);
    g.addColorStop(
      0,
      withGreenery ? 'rgba(38, 148, 208, 0.22)' : 'rgba(65, 118, 158, 0.14)',
    );
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  // Ocean is smooth & glossy (low roughness)
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, width, height);

  const pt = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];

  const traceCoords = (targetCtx: CanvasRenderingContext2D, coords: Array<[number, number]>) => {
    targetCtx.beginPath();
    coords.forEach(([lon, lat], idx) => {
      const [x, y] = pt(lon, lat);
      if (idx === 0) targetCtx.moveTo(x, y);
      else targetCtx.lineTo(x, y);
    });
    targetCtx.closePath();
  };

  // Helper to draw shallow turquoise coastal shelf + landmass + matte roughness
  const drawContinent = (coords: Array<[number, number]>, baseFill: string) => {
    // Coastal shelf glow
    traceCoords(ctx, coords);
    ctx.lineJoin = 'round';
    ctx.lineWidth = withGreenery ? 22 : 12;
    ctx.strokeStyle = withGreenery
      ? 'rgba(42, 182, 212, 0.35)'
      : 'rgba(84, 134, 158, 0.22)';
    ctx.stroke();

    traceCoords(ctx, coords);
    ctx.lineWidth = withGreenery ? 9 : 5;
    ctx.strokeStyle = withGreenery
      ? 'rgba(72, 208, 224, 0.45)'
      : 'rgba(110, 152, 168, 0.25)';
    ctx.stroke();

    // Landmass fill
    traceCoords(ctx, coords);
    ctx.fillStyle = baseFill;
    ctx.fill();

    // Land is matte (high roughness)
    traceCoords(rCtx, coords);
    rCtx.fillStyle = '#E0E0E0';
    rCtx.fill();
  };

  const drawBiome = (coords: Array<[number, number]>, fill: string, alpha = 0.92) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    traceCoords(ctx, coords);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  };

  const savannaTan = withGreenery ? '#BEB87A' : '#B88A5A';
  const desertSand = withGreenery ? '#D4C78D' : '#C69969';
  const lushForest = withGreenery ? '#479C43' : '#9B754E';
  const deepJungle = withGreenery ? '#296E32' : '#7F593A';
  const alpineRock = withGreenery ? '#8F967B' : '#7D6A5B';

  // North America
  drawContinent(
    [
      [-168, 65], [-156, 71], [-134, 69], [-115, 73], [-92, 74], [-76, 63],
      [-55, 51], [-66, 44], [-75, 36], [-81, 25], [-88, 30], [-97, 26],
      [-96, 18], [-88, 16], [-83, 10], [-78, 8], [-85, 11], [-94, 15],
      [-105, 20], [-112, 28], [-118, 34], [-124, 42], [-126, 49], [-138, 58],
      [-152, 60], [-164, 55],
    ],
    savannaTan,
  );
  drawBiome(
    [
      [-148, 63], [-112, 65], [-70, 52], [-77, 36], [-94, 31], [-115, 42], [-130, 54],
    ],
    lushForest,
  );
  drawBiome(
    [[-118, 40], [-104, 38], [-102, 26], [-112, 28]],
    desertSand,
    0.75,
  );

  // Greenland
  drawContinent(
    [[-52, 60], [-42, 60], [-20, 72], [-22, 82], [-48, 82], [-66, 76], [-54, 67]],
    withGreenery ? '#E4EFF4' : '#C7D2D9',
  );

  // South America
  drawContinent(
    [
      [-79, 10], [-68, 12], [-60, 10], [-48, 0], [-35, -6], [-38, -15],
      [-41, -22], [-49, -29], [-57, -38], [-65, -45], [-68, -54], [-74, -52],
      [-75, -42], [-72, -26], [-78, -14], [-81, -5],
    ],
    savannaTan,
  );
  drawBiome(
    [[-77, 6], [-54, 5], [-43, -12], [-56, -24], [-68, -20], [-75, -6]],
    deepJungle,
  );
  drawBiome(
    [[-74, -5], [-68, -28], [-70, -48], [-73, -44], [-72, -16]],
    alpineRock,
    0.75,
  );

  // Europe
  drawContinent(
    [
      [-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 56], [5, 61],
      [16, 69], [30, 71], [44, 67], [52, 64], [46, 46], [29, 41], [23, 37],
      [15, 38], [12, 43], [4, 43], [0, 38],
    ],
    lushForest,
  );

  // UK & Ireland
  drawContinent([[-6, 50], [-2, 51], [-2, 58], [-6, 58], [-8, 54]], lushForest);

  // Africa
  drawContinent(
    [
      [-17, 15], [-12, 28], [-6, 35], [10, 37], [24, 32], [33, 31], [38, 22],
      [43, 12], [51, 11], [44, 1], [40, -10], [35, -24], [28, -33], [19, -35],
      [15, -26], [12, -14], [9, 3], [2, 6], [-8, 5], [-15, 11],
    ],
    desertSand,
  );
  drawBiome(
    [[-13, 12], [18, 9], [34, 4], [38, -12], [26, -20], [13, -10], [8, 4]],
    deepJungle,
  );

  // Madagascar
  drawContinent([[44, -25], [47, -25], [50, -13], [46, -15]], lushForest);

  // Asia + Middle East + India + SE Asia
  drawContinent(
    [
      [28, 41], [42, 42], [52, 55], [68, 70], [104, 75], [145, 70], [172, 65],
      [160, 56], [142, 46], [132, 42], [128, 35], [122, 30], [118, 22],
      [109, 18], [109, 10], [103, 2], [99, 8], [96, 16], [90, 22], [84, 18],
      [79, 8], [75, 14], [70, 22], [62, 25], [56, 26], [49, 29], [58, 22],
      [52, 16], [43, 13], [35, 29], [35, 36], [27, 38],
    ],
    savannaTan,
  );

  // Boreal Eurasian forests
  drawBiome(
    [[44, 65], [102, 68], [156, 62], [136, 48], [88, 52], [48, 54]],
    lushForest,
  );

  // Indian Subcontinent lush green canopy
  drawBiome(
    [[70, 23], [78, 30], [89, 27], [88, 21], [80, 9], [74, 15]],
    lushForest,
  );
  drawBiome(
    [[74, 18], [80, 22], [84, 19], [79, 9], [75, 13]],
    deepJungle,
  );

  // Southeast Asia & East China forests
  drawBiome(
    [[94, 23], [118, 26], [122, 32], [110, 12], [102, 2], [97, 15]],
    deepJungle,
  );

  // Himalayas / Tibetan Plateau
  drawBiome(
    [[74, 36], [96, 37], [103, 30], [88, 27], [76, 31]],
    alpineRock,
  );

  // Indonesia & Japan islands
  drawContinent([[96, 5], [105, -6], [114, -8], [106, 0]], deepJungle);
  drawContinent([[110, 2], [118, 4], [117, -3], [111, -3]], deepJungle);
  drawContinent([[131, 32], [140, 36], [144, 44], [138, 42], [133, 34]], lushForest);

  // Australia
  drawContinent(
    [
      [114, -22], [122, -16], [131, -12], [137, -15], [143, -11], [153, -26],
      [149, -37], [138, -36], [128, -32], [115, -34],
    ],
    desertSand,
  );
  drawBiome(
    [[143, -14], [153, -27], [147, -37], [140, -31]],
    lushForest,
  );

  // Polar ice caps with organic edge
  ctx.fillStyle = withGreenery ? '#ECF5F9' : '#C8D3DC';
  ctx.fillRect(0, 0, width, 48);
  ctx.fillRect(0, height - 52, width, 52);

  // Procedural topographic micro-texture noise so land has natural satellite grain
  for (let i = 0; i < 4500; i++) {
    const nx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const ny = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const x = Math.abs(nx) * width;
    const y = Math.abs(ny) * height;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(15,35,20,0.04)';
    ctx.fillRect(x, y, 4, 4);
  }

  // Subtle amber beacon marker on India
  const [indiaX, indiaY] = pt(79, 20.5);
  const beaconGrad = ctx.createRadialGradient(indiaX, indiaY, 2, indiaX, indiaY, 24);
  beaconGrad.addColorStop(0, 'rgba(242, 162, 46, 0.95)');
  beaconGrad.addColorStop(0.4, 'rgba(242, 162, 46, 0.45)');
  beaconGrad.addColorStop(1, 'rgba(242, 162, 46, 0)');
  ctx.fillStyle = beaconGrad;
  ctx.beginPath();
  ctx.arc(indiaX, indiaY, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(indiaX, indiaY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#F5A623';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 252, 235, 0.95)';
  ctx.stroke();

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.needsUpdate = true;

  return { colorMap, roughnessMap };
}

function createCloudTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  // Wispy cyclonic cloud bands & trade-wind trails matching reference Earth
  const clusters = 95;
  for (let i = 0; i < clusters; i++) {
    const seed1 = Math.abs(Math.sin(i * 19.31) * 43758.54) % 1;
    const seed2 = Math.abs(Math.sin(i * 47.17) * 29183.12) % 1;
    const seed3 = Math.abs(Math.sin(i * 83.73) * 17392.91) % 1;

    const cx = seed1 * width;
    const cy = (0.14 + seed2 * 0.72) * height;
    const puffs = 5 + Math.floor(seed3 * 6);

    for (let p = 0; p < puffs; p++) {
      const ox = (Math.sin(i * 7 + p * 3.1) * 0.5 + 0.5 - 0.5) * 95;
      const oy = (Math.cos(i * 5 + p * 2.3) * 0.5 + 0.5 - 0.5) * 32;
      const rx = 24 + ((i + p) % 4) * 14;
      const ry = 9 + ((i + p) % 3) * 6;

      const grad = ctx.createRadialGradient(
        cx + ox,
        cy + oy,
        2,
        cx + ox,
        cy + oy,
        rx,
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
      grad.addColorStop(0.55, 'rgba(244, 250, 255, 0.22)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.save();
      ctx.translate(cx + ox, cy + oy);
      ctx.rotate(-0.22 + (seed3 - 0.5) * 0.5);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function PlanetGlobe({ withGreenery }: PlanetGlobeProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const earthMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const cloudMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const atmoMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const texturesRef = useRef<{
    green: { colorMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
    bare: { colorMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
  } | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    // Position camera facing India & Indian Ocean
    const phi = THREE.MathUtils.degToRad(90 - 18);
    const theta = THREE.MathUtils.degToRad(77 + 90);
    const radius = 3.05;
    camera.position.set(
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta),
    );
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Crisp sunlight & cool space fill
    const hemiLight = new THREE.HemisphereLight(0xd9f1ff, 0x162b42, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff9ed, 2.25);
    keyLight.position.set(4.5, 2.5, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x63c4ff, 0.9);
    rimLight.position.set(-4.5, -1.5, -3.5);
    scene.add(rimLight);

    // Earth textures
    const greenTex = createEarthTextures(true);
    const bareTex = createEarthTextures(false);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    greenTex.colorMap.anisotropy = maxAniso;
    bareTex.colorMap.anisotropy = maxAniso;
    texturesRef.current = { green: greenTex, bare: bareTex };

    const earthGeom = new THREE.SphereGeometry(1, 72, 54);
    earthGeom.rotateY(-Math.PI / 2);

    const earthMat = new THREE.MeshStandardMaterial({
      map: withGreenery ? greenTex.colorMap : bareTex.colorMap,
      roughnessMap: withGreenery ? greenTex.roughnessMap : bareTex.roughnessMap,
      roughness: 0.92,
      metalness: 0.04,
      envMapIntensity: 0.55,
    });
    earthMatRef.current = earthMat;

    const earthMesh = new THREE.Mesh(earthGeom, earthMat);
    scene.add(earthMesh);

    // Independent 3D wispy cloud layer
    const cloudTex = createCloudTexture();
    cloudTex.anisotropy = maxAniso;
    const cloudGeom = new THREE.SphereGeometry(1.016, 64, 48);
    cloudGeom.rotateY(-Math.PI / 2);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      opacity: withGreenery ? 0.92 : 0.42,
      depthWrite: false,
      roughness: 0.95,
      metalness: 0,
    });
    cloudMatRef.current = cloudMat;
    const cloudMesh = new THREE.Mesh(cloudGeom, cloudMat);
    scene.add(cloudMesh);

    // Custom GLSL Fresnel Atmospheric Rim Glow
    const atmoGeom = new THREE.SphereGeometry(1.065, 64, 48);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(withGreenery ? 0x4fb8ff : 0xc4956a) },
        intensity: { value: withGreenery ? 0.85 : 0.45 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float intensity;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float rim = clamp(0.68 - dot(vNormal, viewDir), 0.0, 1.0);
          float glow = pow(rim, 2.6) * intensity;
          gl_FragColor = vec4(glowColor, glow);
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    atmoMatRef.current = atmoMat;
    const atmoMesh = new THREE.Mesh(atmoGeom, atmoMat);
    scene.add(atmoMesh);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.68;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isDisposed = false;
    let isDragging = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (isDisposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !isDisposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    // Gentle cloud drift on GPU devices
    function animate(now: number) {
      if (isDisposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      if (!isDragging) {
        cloudMesh.rotation.y += dt * 0.025;
      }
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(() => {
          if (!isDisposed) frameId = requestAnimationFrame(animate);
        });
      } else {
        frameId = requestAnimationFrame(animate);
      }
    }

    const onControlChange = () => {
      if (isSoftwareGl) requestRender();
    };
    const onPointerDown = () => {
      isDragging = true;
      renderer.domElement.style.cursor = 'grabbing';
    };
    const onPointerUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    controls.addEventListener('change', onControlChange);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
      frameId = requestAnimationFrame(animate);
    } else {
      requestRender();
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      earthGeom.dispose();
      earthMat.dispose();
      cloudGeom.dispose();
      cloudMat.dispose();
      atmoGeom.dispose();
      atmoMat.dispose();
      cloudTex.dispose();
      greenTex.colorMap.dispose();
      greenTex.roughnessMap.dispose();
      bareTex.colorMap.dispose();
      bareTex.roughnessMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!earthMatRef.current || !texturesRef.current) return;
    const set = withGreenery ? texturesRef.current.green : texturesRef.current.bare;
    earthMatRef.current.map = set.colorMap;
    earthMatRef.current.roughnessMap = set.roughnessMap;
    earthMatRef.current.needsUpdate = true;

    if (cloudMatRef.current) {
      cloudMatRef.current.opacity = withGreenery ? 0.92 : 0.42;
      cloudMatRef.current.needsUpdate = true;
    }

    if (atmoMatRef.current) {
      atmoMatRef.current.uniforms.glowColor.value.setHex(
        withGreenery ? 0x4fb8ff : 0xc4956a,
      );
      atmoMatRef.current.uniforms.intensity.value = withGreenery ? 0.85 : 0.45;
    }

    requestRenderRef.current?.();
  }, [withGreenery]);

  return (
    <div className="relative w-full aspect-square max-w-[520px] mx-auto flex items-center justify-center">
      {/* Subtle ambient glow floating behind the transparent globe — zero box or border */}
      <div
        className={`pointer-events-none absolute inset-6 rounded-full blur-3xl transition-colors duration-500 ${
          withGreenery ? 'bg-[#6BC5F8]/20' : 'bg-[#D69B66]/20'
        }`}
        aria-hidden="true"
      />
      <div
        ref={mountRef}
        className="relative z-10 w-full h-full select-none"
        aria-label="Interactive floating 3D Earth globe showing global greenery"
      />
    </div>
  );
}
