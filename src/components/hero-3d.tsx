import { useEffect, useRef } from "react";
import * as THREE from "three";

type Kind = "triangle" | "square" | "cross" | "circle";

/** Where each floating symbol lives: nx/ny are -1..1 across the visible area, size is its scale. */
const SPOTS: { kind: Kind; nx: number; ny: number; size: number; phase: number }[] = [
  { kind: "triangle", nx: -0.88, ny: 0.5, size: 0.95, phase: 0 },
  { kind: "cross", nx: -0.7, ny: -0.05, size: 0.7, phase: 1.7 },
  { kind: "circle", nx: -0.9, ny: -0.55, size: 0.6, phase: 3.1 },
  { kind: "square", nx: 0.86, ny: 0.5, size: 0.9, phase: 2.2 },
  { kind: "circle", nx: 0.7, ny: -0.1, size: 0.65, phase: 4.4 },
  { kind: "triangle", nx: 0.9, ny: -0.6, size: 0.55, phase: 5.3 },
  { kind: "cross", nx: 0.58, ny: 0.8, size: 0.45, phase: 0.9 },
  { kind: "square", nx: -0.55, ny: 0.82, size: 0.4, phase: 3.9 },
];

/** On portrait screens only these four symbols are shown. */
const PORTRAIT_SHOWN = new Set([0, 2, 5, 7]);

/** Portrait (phone) layout: symbols sit in the bands above and below the text, never on it. */
const PORTRAIT_SPOTS: { nx: number; ny: number; size: number }[] = [
  { nx: -0.75, ny: 0.86, size: 1 },
  { nx: -0.15, ny: 0.92, size: 0.55 },
  { nx: 0.35, ny: 0.9, size: 0.8 },
  { nx: 0.82, ny: 0.7, size: 0.7 },
  { nx: -0.88, ny: 0.62, size: 0.5 },
  { nx: -0.6, ny: -0.55, size: 0.7 },
  { nx: 0.1, ny: -0.42, size: 0.55 },
  { nx: 0.75, ny: -0.52, size: 0.8 },
];

function geometryFor(kind: Kind): THREE.BufferGeometry {
  switch (kind) {
    case "triangle": {
      const g = new THREE.CylinderGeometry(0.55, 0.55, 0.2, 3);
      g.rotateX(Math.PI / 2); // face the camera
      return g;
    }
    case "square":
      return new THREE.BoxGeometry(0.8, 0.8, 0.2);
    case "circle":
      return new THREE.TorusGeometry(0.42, 0.09, 12, 40);
    case "cross": {
      // an X: two crossed bars merged into one shape
      const bar = () => new THREE.BoxGeometry(1.05, 0.2, 0.2);
      const a = bar();
      a.rotateZ(Math.PI / 4);
      const b = bar();
      b.rotateZ(-Math.PI / 4);
      return mergeGeometries(a, b);
    }
  }
}

/** Tiny merge helper (avoids pulling in three/addons just for two boxes). */
function mergeGeometries(a: THREE.BufferGeometry, b: THREE.BufferGeometry) {
  const merged = new THREE.BufferGeometry();
  const parts = [a.toNonIndexed(), b.toNonIndexed()];
  for (const name of ["position", "normal", "uv"] as const) {
    const arrays = parts.map((p) => p.getAttribute(name).array as Float32Array);
    const size = parts[0]!.getAttribute(name).itemSize;
    const out = new Float32Array(arrays.reduce((n, x) => n + x.length, 0));
    let off = 0;
    for (const arr of arrays) {
      out.set(arr, off);
      off += arr.length;
    }
    merged.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  return merged;
}

/** Small 3D PlayStation-style symbols (triangle, square, cross, circle) floating along both sides of the hero. */
export default function Hero3D({ className }: { className?: string }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // no WebGL: the page still looks fine without the symbols
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 9;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x8cc4e6, 18, 20);
    rim.position.set(3, -2, 3);
    scene.add(rim);

    const fillMat = new THREE.MeshStandardMaterial({
      color: 0x2b5a78,
      metalness: 0.35,
      roughness: 0.32,
      transparent: true,
      opacity: 0.92,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
    });

    const items = SPOTS.map((spot) => {
      const geo = geometryFor(spot.kind);
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(geo, fillMat);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edgeMat);
      group.add(mesh, edges);
      group.scale.setScalar(spot.size);
      scene.add(group);
      return { ...spot, group, baseX: 0, baseY: 0 };
    });

    const place = () => {
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      // shrink the symbols on tall/narrow (phone) screens so they stay small and clear of the text
      const portrait = camera.aspect < 0.9;
      const k = portrait ? 0.62 : Math.min(1, Math.max(0.42, camera.aspect / 1.3));
      items.forEach((it, i) => {
        const p = portrait ? PORTRAIT_SPOTS[i]! : it;
        it.baseX = p.nx * halfW * 0.9;
        it.baseY = p.ny * halfH * (portrait ? 0.95 : 0.85);
        it.group.scale.setScalar(p.size * k);
        it.group.visible = !portrait || PORTRAIT_SHOWN.has(i); // only a few on phones
      });
    };

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      place();
      if (reduced) renderer.render(scene, camera);
    };

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    // tiny stand-in for THREE.Clock, which three.js has deprecated
    const clock = {
      last: performance.now(),
      elapsedTime: 0,
      getDelta() {
        const now = performance.now();
        const d = (now - this.last) / 1000;
        this.last = now;
        this.elapsedTime += d;
        return d;
      },
    };
    let raf = 0;
    let running = false;
    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      for (const it of items) {
        const g = it.group;
        // drift, tumble a little in 3D, and lean away from the cursor for parallax
        g.position.x = it.baseX + Math.cos(t * 0.35 + it.phase) * 0.18 - pointer.x * 0.25 * it.size;
        g.position.y = it.baseY + Math.sin(t * 0.55 + it.phase) * 0.22 - pointer.y * 0.18 * it.size;
        g.rotation.y = Math.sin(t * 0.5 + it.phase) * 0.8;
        g.rotation.x = Math.cos(t * 0.4 + it.phase) * 0.45;
        g.rotation.z += dt * 0.18 * (it.phase > 3 ? -1 : 1);
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      clock.getDelta();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => (e?.isIntersecting ? start() : stop()));
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointermove", onMove);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
      });
      fillMat.dispose();
      edgeMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} aria-hidden className={className} />;
}
