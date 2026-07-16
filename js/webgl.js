export function initWebGL() {
  const canvas = document.getElementById('webgl');
  if (!canvas || typeof THREE === 'undefined') return null;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.z = 5.5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const geo = new THREE.TorusKnotGeometry(1.1, 0.32, 128, 24);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x22c55e,
    metalness: 0.15,
    roughness: 0.2,
    transmission: 0.7,
    thickness: 1,
    transparent: true,
    opacity: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(2.2, 0, 0);
  scene.add(mesh);

  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.3 })
  );
  wire.position.copy(mesh.position);
  scene.add(wire);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const g = new THREE.PointLight(0x22c55e, 2, 20);
  g.position.set(4, 2, 5);
  const c = new THREE.PointLight(0x00d4ff, 1, 20);
  c.position.set(-3, -1, 4);
  scene.add(g, c);

  let mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let id = 0;
  const tick = () => {
    id = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    tx += (mx - tx) * 0.05;
    ty += (my - ty) * 0.05;
    mesh.rotation.x = t * 0.12 + ty * 0.35;
    mesh.rotation.y = t * 0.18 + tx * 0.45;
    wire.rotation.copy(mesh.rotation);
    camera.position.x = tx * 0.25;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  tick();

  return () => {
    cancelAnimationFrame(id);
    geo.dispose();
    mat.dispose();
    renderer.dispose();
  };
}
