// Rotating hex-dot globe for the home hero.
// Draws into the same frame as the poster image (2000 x 760, sphere radius = half the width,
// sphere top 40 units below the frame top), so the swap from image to 3D is seamless.
import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, SphereGeometry, CircleGeometry,
  ShaderMaterial, MeshBasicMaterial, InstancedMesh, Object3D, Vector3, Color,
} from 'three';

const FRAME = 760 / 1000;            // frame height in sphere radii
const TOP = 1.04;                    // frame top, in sphere radii above the centre
const TILT = (-26 * Math.PI) / 180;  // latitude that faces the viewer
const START_LNG = 80;                // longitude that faces the viewer at load (South Asia)
const DOT_RADIUS = 0.0052;           // in sphere radii; matches H3 resolution 3 spacing

export async function start(wrap, speed) {
  // check for WebGL first, so browsers without it simply keep the poster image
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false });
  } catch {
    return false; // caller falls back to the 2D globe
  }
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, TOP, TOP - FRAME, 0.1, 10);
  camera.position.set(0, 0, 5);

  const tilt = new Group();
  tilt.rotation.x = TILT;
  const spin = new Group();
  spin.rotation.y = (-START_LNG * Math.PI) / 180;
  tilt.add(spin);
  scene.add(tilt);

  // the sphere: navy, lit softly from the top, with a teal rim
  spin.add(new Mesh(new SphereGeometry(1, 128, 96), new ShaderMaterial({
    uniforms: {
      cDeep: { value: new Color('#0D1A40') }, cLit: { value: new Color('#1D3D78') }, cRim: { value: new Color('#2C7FA3') },
    },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 cDeep, cLit, cRim; varying vec3 vN;
      void main(){
        float light = clamp(dot(vN, normalize(vec3(-0.15, 0.85, 0.5))), 0.0, 1.0);
        float rim = pow(1.0 - clamp(vN.z, 0.0, 1.0), 2.6);
        vec3 c = mix(cDeep, cLit, light * 0.9) + cRim * rim * 0.75;
        gl_FragColor = vec4(c, 1.0);
      }`,
  })));

  // land dots
  const res = await fetch('/img/globe-dots.bin');
  if (!res.ok) return false;
  const pairs = new Int16Array(await res.arrayBuffer());
  const n = pairs.length / 2;
  const dots = new InstancedMesh(new CircleGeometry(DOT_RADIUS, 16), new MeshBasicMaterial({ color: '#8FD0E4' }), n);
  const o = new Object3D();
  const p = new Vector3();
  for (let i = 0; i < n; i++) {
    const lat = (pairs[2 * i] / 100) * (Math.PI / 180), lng = (pairs[2 * i + 1] / 100) * (Math.PI / 180);
    p.set(Math.cos(lat) * Math.sin(lng), Math.sin(lat), Math.cos(lat) * Math.cos(lng));
    o.position.copy(p).multiplyScalar(1.0015);
    o.lookAt(p.multiplyScalar(2));
    o.updateMatrix();
    dots.setMatrixAt(i, o.matrix);
  }
  dots.instanceMatrix.needsUpdate = true;
  spin.add(dots);

  // size the drawing buffer to the frame, capped so large screens stay smooth
  const fit = () => {
    const w = wrap.clientWidth;
    if (!w) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, 3200 / w);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, Math.round((w * FRAME) / 2), false); // frame is 2 radii wide
    draw();
  };
  const draw = () => renderer.render(scene, camera);

  let visible = true, last = 0, raf = 0;
  const covered = () => document.hidden || document.documentElement.classList.contains('mopen'); // tab hidden or mobile menu open
  const loop = (t) => {
    raf = 0;
    if (!visible || covered()) return;
    const dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
    last = t;
    spin.rotation.y += speed * dt;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf && visible && !covered()) { last = 0; raf = requestAnimationFrame(loop); } };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(wrap);
  new ResizeObserver(fit).observe(wrap);
  document.addEventListener('visibilitychange', run);
  document.addEventListener('mnav', run);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); wrap.classList.remove('live'); });
  canvas.addEventListener('webglcontextrestored', () => { fit(); wrap.classList.add('live'); run(); });

  wrap.appendChild(canvas);
  fit();
  // make sure something was really drawn (a GPU or driver can fail without throwing):
  // the pixel just below the top of the sphere must be painted
  const gl = renderer.getContext();
  const px = new Uint8Array(4);
  gl.readPixels(Math.floor(gl.drawingBufferWidth / 2), Math.floor(gl.drawingBufferHeight * (1 - 0.1 / FRAME)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  if (!gl.drawingBufferWidth || px[3] === 0) {
    canvas.remove();
    renderer.dispose();
    return false;
  }
  requestAnimationFrame(() => { wrap.classList.add('live'); run(); });
  return true;
}
