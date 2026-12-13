'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { CanvasTexture, SRGBColorSpace, type Sprite } from 'three';
import type { CoupleFrame } from './coupleSolver';

const CANVAS_W = 512;
const CANVAS_H = 128;
const WORLD_W = 1.2;

function draw(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const family = getComputedStyle(document.body).getPropertyValue('--font-display').trim() || 'serif';

  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = 'rgba(43, 13, 26, 0.72)';
  ctx.beginPath();
  ctx.roundRect(8, 8, CANVAS_W - 16, CANVAS_H - 16, 52);
  ctx.fill();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#fbf3e4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 64px ${family}`;
  ctx.fillText(text, CANVAS_W / 2, CANVAS_H / 2 + 4, CANVAS_W - 64);
}

/** Marks the texture as changed so the GPU copy is refreshed after the canvas is redrawn. */
function markDirty(texture: CanvasTexture) {
  texture.needsUpdate = true;
}

/** A name label that stays on the ground in front of one character and always faces the camera. */
export function NameTag({ role, text, frame }: { role: 'bride' | 'groom'; text: string; frame: RefObject<CoupleFrame> }) {
  const sprite = useRef<Sprite>(null);
  const { canvas, texture } = useMemo(() => {
    const el = document.createElement('canvas');
    el.width = CANVAS_W;
    el.height = CANVAS_H;
    const tex = new CanvasTexture(el);
    tex.colorSpace = SRGBColorSpace;
    return { canvas: el, texture: tex };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const render = () => {
      if (cancelled) return;
      draw(canvas, text);
      markDirty(texture);
    };
    render();
    // Redraw once the web fonts are ready so the label uses the invitation's display font.
    document.fonts?.ready.then(render);
    return () => {
      cancelled = true;
    };
  }, [canvas, texture, text]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(() => {
    if (sprite.current) sprite.current.position.x = frame.current[role].x;
  });

  return (
    <sprite ref={sprite} position={[0, 0.16, 0.55]} scale={[WORLD_W, WORLD_W * (CANVAS_H / CANVAS_W), 1]} renderOrder={10}>
      <spriteMaterial map={texture} transparent depthTest={false} toneMapped={false} />
    </sprite>
  );
}
