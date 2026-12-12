import type { WorldState } from './worldState';

export interface HandTarget {
  /** 0 = relaxed arm, 1 = hand fully reaching the world-space point. */
  weight: number;
  x: number;
  y: number;
  z: number;
}

export interface ActorFrame {
  x: number;
  y: number;
  yaw: number;
  walk: number;
  phase: number;
  bow: number;
  smile: number;
  blink: number;
  dance: number;
  left: HandTarget;
  right: HandTarget;
}

/**
 * A garland is a ring of flowers. `tilt` rotates it from a vertical loop held between the hands (0) to a
 * horizontal loop passing over a head (PI/2); `wear` drapes the front half down onto the chest.
 */
export interface GarlandFrame {
  visible: boolean;
  /** Pop-in scale while it appears in the hands. */
  scale: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  tilt: number;
  wear: number;
  radius: number;
  /** How strongly the giver's hands hold it. */
  hold: number;
}

/** Everything the characters and props need for one rendered frame. */
export interface CoupleFrame {
  bride: ActorFrame;
  groom: ActorFrame;
  /** The garland the bride gives to the groom, and vice versa. */
  brideGarland: GarlandFrame;
  groomGarland: GarlandFrame;
}

const hand = (): HandTarget => ({ weight: 0, x: 0, y: 0, z: 0 });
const actor = (): ActorFrame => ({ x: 0, y: 0, yaw: 0, walk: 0, phase: 0, bow: 0, smile: 0, blink: 0, dance: 0, left: hand(), right: hand() });
const garland = (): GarlandFrame => ({
  visible: false,
  scale: 0,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  tilt: 0,
  wear: 0,
  radius: GARLAND_RADIUS,
  hold: 0,
});

export function createCoupleFrame(): CoupleFrame {
  return { bride: actor(), groom: actor(), brideGarland: garland(), groomGarland: garland() };
}

const TURN = 0.7;
const HAND_Z = 0.14;
/** Forward lean of the torso at full bow, in radians. */
export const BOW_RAD = 0.5;
export const GARLAND_RADIUS = 0.26;
const WORN_RADIUS = 0.21;
const BRIDE_SCALE = 0.93;
const GROOM_SCALE = 1;
/** Height of the torso pivot in character space, matching PlaceholderCharacter. */
const PIVOT_Y = 0.88;

interface Point {
  x: number;
  y: number;
  z: number;
}
const pHeld: Point = { x: 0, y: 0, z: 0 };
const pOver: Point = { x: 0, y: 0, z: 0 };
const pNeck: Point = { x: 0, y: 0, z: 0 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

function fillActor(a: ActorFrame, isBride: boolean, w: WorldState, t: number) {
  const sign = isBride ? 1 : -1;
  const sway = Math.sin(t * 2.6) * w.dance;
  const walk = isBride ? w.brideWalk : w.groomWalk;
  const phase = t * 7 + (isBride ? 0 : 1.3);
  const blinkClock = (t + (isBride ? 0 : 1.1)) % 3.6;

  // The giver steps in towards the partner while placing the garland.
  const give = isBride ? w.brideGarland : w.groomGarland;
  const lean = Math.sin(Math.PI * clamp01(give)) * 0.16;

  a.x = (isBride ? w.brideX : w.groomX) + sway * 0.06 + sign * lean;
  a.y = Math.abs(Math.sin(phase)) * 0.03 * walk + Math.abs(Math.sin(t * 5.2)) * 0.07 * w.dance + w.recognise * 0.08;
  a.yaw = sign * (Math.PI / 2 - w.face * TURN) + sign * sway * 0.22;
  a.walk = walk;
  a.phase = phase;
  a.bow = isBride ? w.brideBow : w.groomBow;
  a.smile = w.smile;
  a.blink = blinkClock < 0.14 ? Math.sin((blinkClock / 0.14) * Math.PI) : 0;
  a.dance = w.dance;
}

function setHand(target: HandTarget, weight: number, x: number, y: number, z: number) {
  target.weight = weight;
  target.x = x;
  target.y = y;
  target.z = z;
}

/** Blends a hand-holding target with a garland-holding target by their weights. */
function blendHand(target: HandTarget, joined: number, jx: number, jy: number, jz: number, held: number, gx: number, gy: number, gz: number) {
  const total = joined + held;
  if (total <= 0.0001) {
    target.weight = 0;
    return;
  }
  const a = joined / total;
  const b = held / total;
  setHand(target, Math.min(1, total), jx * a + gx * b, jy * a + gy * b, jz * a + gz * b);
}

/** A point on a character's torso axis, following its bow. `forward` pushes it out in front of the body. */
function bodyPoint(out: Point, a: ActorFrame, scale: number, up: number, forward = 0) {
  const b = a.bow * BOW_RAD;
  const reach = Math.sin(b) * up + forward;
  out.x = a.x + Math.sin(a.yaw) * reach * scale;
  out.z = Math.cos(a.yaw) * reach * scale;
  out.y = a.y + (PIVOT_Y + Math.cos(b) * up) * scale;
}

/**
 * The garland is carried from the giver's hands, tips flat and rises over the bowed partner's head, then
 * lowers to the neck and drapes down the chest. Hands hold it until it is past the head.
 */
function fillGarland(g: GarlandFrame, owner: ActorFrame, partner: ActorFrame, ownerIsBride: boolean, w: WorldState) {
  g.visible = w.garlandShown > 0.001;
  g.scale = smooth(clamp01(w.garlandShown));
  if (!g.visible) return;

  const give = clamp01(ownerIsBride ? w.brideGarland : w.groomGarland);
  const ownerScale = ownerIsBride ? BRIDE_SCALE : GROOM_SCALE;
  const partnerScale = ownerIsBride ? GROOM_SCALE : BRIDE_SCALE;

  bodyPoint(pHeld, owner, ownerScale, 0.2, 0.34);
  bodyPoint(pOver, partner, partnerScale, 0.7);
  pOver.y += 0.3;
  bodyPoint(pNeck, partner, partnerScale, 0.5);

  const lift = smooth(clamp01(give / 0.45));
  const lower = smooth(clamp01((give - 0.45) / 0.3));
  const settle = smooth(clamp01((give - 0.75) / 0.25));

  g.x = (pHeld.x + (pOver.x - pHeld.x) * lift) * (1 - lower) + pNeck.x * lower;
  g.z = (pHeld.z + (pOver.z - pHeld.z) * lift) * (1 - lower) + pNeck.z * lower;
  g.y = (pHeld.y + (pOver.y - pHeld.y) * lift) * (1 - lower) + pNeck.y * lower + Math.sin(Math.PI * lift) * 0.08 * (1 - lower);
  g.tilt = (Math.PI / 2) * smooth(clamp01(give / 0.38));
  g.wear = settle;
  g.radius = GARLAND_RADIUS + (WORN_RADIUS - GARLAND_RADIUS) * settle;
  g.yaw = owner.yaw + (partner.yaw - owner.yaw) * settle;
  g.hold = w.garlandShown * (1 - smooth(clamp01((give - 0.62) / 0.12)));
}

function fillArms(a: ActorFrame, g: GarlandFrame, isBride: boolean, w: WorldState, midX: number, handY: number) {
  const held = g.visible ? g.hold : 0;
  const joined = w.hands * (1 - held);
  // Hands grip the ring at its left and right edges, which stay on the giver's lateral axis.
  const reach = g.radius * g.scale;
  const lx = Math.cos(g.yaw) * reach;
  const lz = -Math.sin(g.yaw) * reach;
  // The nearer hand pair (towards the camera) meets: bride's right with groom's left.
  const leftZ = isBride ? -HAND_Z : HAND_Z;
  const rightZ = isBride ? HAND_Z : -HAND_Z;

  blendHand(a.left, joined, midX, handY, leftZ, held, g.x + lx, g.y, g.z + lz);
  blendHand(a.right, joined, midX, handY, rightZ, held, g.x - lx, g.y, g.z - lz);
}

export function solveCouple(w: WorldState, t: number, out: CoupleFrame) {
  fillActor(out.bride, true, w, t);
  fillActor(out.groom, false, w, t);

  fillGarland(out.brideGarland, out.bride, out.groom, true, w);
  fillGarland(out.groomGarland, out.groom, out.bride, false, w);

  const midX = (out.bride.x + out.groom.x) / 2;
  const handY = 1.0 + w.dance * 0.12 * (0.5 + 0.5 * Math.sin(t * 5.2));
  fillArms(out.bride, out.brideGarland, true, w, midX, handY);
  fillArms(out.groom, out.groomGarland, false, w, midX, handY);
}
