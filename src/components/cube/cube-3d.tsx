"use client";

/*
 * The silicon cube in 3D, for the website: the jet cube exported from Blender (public/models/silicon-cube.glb, made by
 * export_web.py) with its screen lit live by the characters' LED renderer. It tilts a few degrees toward the pointer
 * wherever the pointer is on the page, and eases back to its resting pose when the pointer leaves. Nothing is dragged.
 *
 * The canvas is transparent, so the cube and its shadow sit straight on the page with no box around them. With reduced
 * motion the cube rests still. The screen runs at 30 fps and everything pauses while the cube is off screen.
 *
 * Copied from silicon-ui-package (lab/app/cube) for the website's Weby section. One addition: `grounded`. While it is
 * false the shadow on the page fades out, so the cube can be dropped in from above by its parent without carrying its
 * shadow through the air; when it turns true the shadow eases back in as the cube lands.
 */

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import type { Draw, State } from "./characters";
import { DEFAULT_EFFECTS, ledRenderer, type ScreenSettings } from "./led-screen";

const MODEL = "/models/silicon-cube.glb";
const SCREEN_PX = 1024;            // the screen texture, square
const FPS = 30;

/** The resting pose (radians): facing straight out, the camera a touch above. */
const REST = { yaw: 0, pitch: .04 };
/** How far the pointer can tilt it from rest. */
const TILT = { yaw: .2, pitch: .12 };

/** On the cube, the screen needs neither the CSS glass nor camera grain: the 3D front makes its own reflections. Unlit
 *  LEDs stay hidden, so where the screen is dark it is the same black as the casing: one uniform black block. */
const EFFECTS = { ...DEFAULT_EFFECTS, glass: false, grain: false, room: false, unlit: false };

/**
 * The studio the cube is lit in, as an HDR panorama: soft lights in the dark, placed like the Blender scene's.
 * A big soft key high on the left, a soft light overhead, two tall thin strips behind for crisp lines down the sides,
 * and a faint glow high in front that fades down the face. Nothing bright straight in front, so the front stays black.
 */
function studio() {
  const W = 512, H = 256, data = new Float32Array(W * H * 4);
  // centre azimuth (0 = toward the camera, + = to its right) and elevation, half sizes, softness, strength, colour
  const lights: [number, number, number, number, number, number, [number, number, number]][] = [
    [-.75, .8, .5, .32, .7, 5, [1, .97, .93]],       // key
    [0, 1.5, 3.2, .22, .8, 1.1, [1, 1, 1]],          // overhead: a soft sheen on the top, not a band along its edge
    [-2.2, .1, .05, .8, .35, 16, [.93, .96, 1]],     // strip, left behind
    [2.2, .1, .05, .8, .35, 12, [.93, .96, 1]],      // strip, right behind
    [0, .7, .9, .2, .9, .12, [1, 1, 1]],            // faint high front: only a hint along the top edge
  ];
  const soft = (d: number, half: number, k: number) => { const e = (d - half) / (half * k + 1e-4); return e <= 0 ? 1 : Math.max(0, 1 - e * e * (3 - 2 * Math.min(1, e))); };
  for (let j = 0; j < H; j++) {
    const el = ((j + .5) / H - .5) * Math.PI, cy = Math.cos(el);
    for (let i = 0; i < W; i++) {
      const ph = ((i + .5) / W - .5) * 2 * Math.PI;
      const x = Math.cos(ph) * cy, z = Math.sin(ph) * cy, az = Math.atan2(x, z);
      const o = (j * W + i) * 4;
      let r = .004, g = .004, b = .005;                 // the dark room
      for (const [ca, ce, ha, he, k, p, c] of lights) {
        let da = Math.abs(az - ca); if (da > Math.PI) da = 2 * Math.PI - da;
        const w = soft(da * Math.max(.2, cy), ha, k) * soft(Math.abs(el - ce), he, k) * p;
        r += w * c[0]; g += w * c[1]; b += w * c[2];
      }
      data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = 1;
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  return tex;
}

type Props = { draw: Draw; state: State; label: string; width?: number; grounded?: boolean };

export function Cube3D({ draw, state, label, width = 520, grounded = true }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useRef<ScreenSettings>({ state, since: 0, pixel: "dots", res: 32, effects: EFFECTS });

  useEffect(() => { settings.current = { ...settings.current, state, since: performance.now() / 1000 }; }, [state]);
  const onGround = useRef(grounded);
  useEffect(() => { onGround.current = grounded; }, [grounded]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- the screen: the LED renderer into a 2D canvas, laid on black, used as the front's light ---------------------
    const led = document.createElement("canvas");
    const face = document.createElement("canvas"); face.width = face.height = SCREEN_PX;
    const fctx = face.getContext("2d")!;
    const render = ledRenderer(led, draw);
    const screen = new THREE.CanvasTexture(face);
    screen.colorSpace = THREE.SRGBColorSpace; screen.flipY = false;   // glTF's UVs: v runs down the front
    const paint = (t: number) => {
      render(t, SCREEN_PX, settings.current);
      fctx.globalCompositeOperation = "source-over"; fctx.filter = "none"; fctx.globalAlpha = 1;
      fctx.fillStyle = "#000"; fctx.fillRect(0, 0, SCREEN_PX, SCREEN_PX);
      // the light behind the front: a wide soft halo under the LEDs, like the renders' diffuser and bloom
      fctx.globalCompositeOperation = "lighter";
      fctx.globalAlpha = .32; fctx.filter = `blur(${SCREEN_PX / 40}px)`; fctx.drawImage(led, 0, 0);
      fctx.globalAlpha = .22; fctx.filter = `blur(${SCREEN_PX / 14}px)`; fctx.drawImage(led, 0, 0);
      fctx.globalAlpha = 1; fctx.filter = "none"; fctx.drawImage(led, 0, 0);
      fctx.globalCompositeOperation = "source-over";
      screen.needsUpdate = true;
    };

    // --- the scene ------------------------------------------------------------------------------------------------------
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    el.appendChild(renderer.domElement);
    screen.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const studioTex = studio();
    scene.environment = pmrem.fromEquirectangular(studioTex).texture;

    // a long lens from near eye level, like a product shot: the front square on, a sliver of the top
    const camera = new THREE.PerspectiveCamera(15, 1, .1, 30);
    camera.position.set(0, .2, 5.6); camera.lookAt(0, -.03, 0);

    // jet: glossy black under a clear coat, like the renders. The front is the same black, lit from inside.
    const jet = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: .08, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.45 })   // polished: crisp, mirror-like highlights;
    const front = jet.clone();
    front.emissive = new THREE.Color(0xffffff); front.emissiveMap = screen; front.emissiveIntensity = 1.35;

    const cube = new THREE.Group(); scene.add(cube);
    let alive = true;
    new GLTFLoader().load(MODEL, gltf => {
      if (!alive) return;
      gltf.scene.traverse(o => {
        if (o instanceof THREE.Mesh) o.material = o.name.startsWith("Face") ? front : jet;
      });
      cube.add(gltf.scene);
    });

    // the shadow on the page: a tight dark contact under the base and a wide soft one around it
    const shadowTex = (blur: number, inset: number) => {
      const c = document.createElement("canvas"); c.width = c.height = 256;
      const x = c.getContext("2d")!; x.filter = `blur(${blur}px)`; x.fillStyle = "#000";
      x.beginPath(); x.roundRect(inset, inset, 256 - 2 * inset, 256 - 2 * inset, (256 - 2 * inset) * .3); x.fill();
      return new THREE.CanvasTexture(c);
    };
    const shadows = [
      { tex: shadowTex(10, 44), size: 1.25, opacity: .55 },   // contact: just under the base's footprint
      { tex: shadowTex(30, 60), size: 1.9, opacity: .16 },    // ambient: soft, a little wider
    ].map(({ tex, size, opacity }, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.y = -.5 + .001 * i; m.renderOrder = -1; scene.add(m);
      return Object.assign(m, { full: opacity });
    });
    let ground = onGround.current ? 1 : 0;

    // --- size -----------------------------------------------------------------------------------------------------------
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    const resized = new ResizeObserver(fit); resized.observe(el); fit();

    // --- gentle tilt toward the pointer, anywhere on the page --------------------------------------------------------
    const target = { yaw: REST.yaw, pitch: REST.pitch }, now = { ...target };
    const toward = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;      // touch scrolls the page; it does not steer the cube
      const r = el.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
      target.yaw = REST.yaw + nx * TILT.yaw; target.pitch = REST.pitch + ny * TILT.pitch;
    };
    const rest = () => { target.yaw = REST.yaw; target.pitch = REST.pitch; };
    if (!still) { addEventListener("pointermove", toward); document.documentElement.addEventListener("pointerleave", rest); }

    // --- loop -----------------------------------------------------------------------------------------------------------
    let raf = 0, last = 0, lastScreen = 0, visible = true;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) { last = ms; return; }
      const dt = Math.min(.1, (ms - (last || ms)) / 1000); last = ms;
      if (ms - lastScreen >= 1000 / FPS - 1) { lastScreen = ms; paint(ms / 1000); }
      const k = 1 - Math.exp(-dt * 3.2);                       // eased: it drifts after the pointer, never snaps
      now.yaw += (target.yaw - now.yaw) * k; now.pitch += (target.pitch - now.pitch) * k;
      const breathe = still ? 0 : Math.sin(ms / 2600) * .012;  // a barely-there idle sway, so it never looks frozen
      cube.rotation.set(now.pitch, now.yaw + breathe, 0, "YXZ");
      ground += ((onGround.current ? 1 : 0) - ground) * (1 - Math.exp(-dt * 14));   // quick: the shadow arrives with the cube
      shadows.forEach(m => { (m.material as THREE.MeshBasicMaterial).opacity = m.full * ground; });
      renderer.render(scene, camera);
    };
    const seen = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true; });
    seen.observe(el);
    raf = requestAnimationFrame(loop);

    return () => {
      alive = false; cancelAnimationFrame(raf); seen.disconnect(); resized.disconnect();
      removeEventListener("pointermove", toward); document.documentElement.removeEventListener("pointerleave", rest);
      scene.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      [jet, front].forEach(m => m.dispose());
      shadows.forEach(m => { m.material.map?.dispose(); m.material.dispose(); });
      screen.dispose(); studioTex.dispose(); scene.environment?.dispose(); pmrem.dispose();
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [draw]);

  return <div ref={host} role="img" aria-label={`${label}'s cube, ${state}`}
    style={{ width, maxWidth: "100%", aspectRatio: "6 / 5", position: "relative" }} />;
}
