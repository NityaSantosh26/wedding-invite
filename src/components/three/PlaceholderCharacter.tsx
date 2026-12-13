'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { DoubleSide, Euler, Group, MathUtils, Mesh, Quaternion, Vector3 } from 'three';
import { BOW_RAD, type ActorFrame, type CoupleFrame, type HandTarget } from './coupleSolver';

/**
 * TEMPORARY placeholder characters.
 *
 * Simple stylised figures used until the approved bride/groom GLB models exist. They exist so the
 * scene shell, camera work and animation timing can be built and reviewed. They are not final art.
 *
 * To swap in real models, replace this component with one that accepts the same props, reads the
 * same `ActorFrame`, and plays the matching clips. The rest of the scene does not need to change.
 */

/** Drives the visible "Temporary placeholder characters" label. Set to false once real models replace these. */
export const IS_PLACEHOLDER_ART = false;

export type CharacterRole = 'bride' | 'groom';

const ARM_LEN = 0.62;
const SHOULDER_Y = 0.44;
const DOWN = new Vector3(0, -1, 0);

const LOOKS = {
  bride: { scale: 0.93, skin: '#c58b68', hair: '#1d1210', top: '#7d2238', bottom: '#a8324f', trim: '#c9a24b' },
  groom: { scale: 1, skin: '#b57d57', hair: '#1b1311', top: '#efe0c0', bottom: '#e3d2aa', trim: '#c9a24b' },
} as const;

// Scratch objects reused every frame to avoid allocations.
const toLocal = new Vector3();
const aim = new Vector3();
const restQ = new Quaternion();
const aimQ = new Quaternion();
const restEuler = new Euler();

function applyArm(arm: Group, target: HandTarget, upper: Group, side: 1 | -1, f: ActorFrame) {
  const swing = Math.sin(f.phase + (side > 0 ? 0 : Math.PI)) * 0.55 * f.walk;
  restQ.setFromEuler(restEuler.set(swing, 0, side * 0.1));

  if (target.weight <= 0.001) {
    arm.quaternion.copy(restQ);
    arm.scale.y = 1;
    return;
  }

  // Aim the arm from the shoulder at the world-space target, stretching slightly to reach it.
  toLocal.set(target.x, target.y, target.z);
  upper.worldToLocal(toLocal);
  aim.copy(toLocal).sub(arm.position);
  const length = aim.length() || 1;
  aimQ.setFromUnitVectors(DOWN, aim.divideScalar(length));
  arm.quaternion.copy(restQ).slerp(aimQ, target.weight);
  arm.scale.y = 1 + (MathUtils.clamp(length / ARM_LEN, 0.75, 1.3) - 1) * target.weight;
}

function Arm({ sleeve, skin }: { sleeve: string; skin: string }) {
  return (
    <>
      <mesh position={[0, -0.3, 0]}>
        <capsuleGeometry args={[0.048, 0.5, 4, 8]} />
        <meshLambertMaterial color={sleeve} />
      </mesh>
      <mesh position={[0, -ARM_LEN, 0]}>
        <sphereGeometry args={[0.056, 10, 8]} />
        <meshLambertMaterial color={skin} />
      </mesh>
    </>
  );
}

export function PlaceholderCharacter({ role, frame }: { role: CharacterRole; frame: RefObject<CoupleFrame> }) {
  const look = LOOKS[role];
  const isBride = role === 'bride';

  const root = useRef<Group>(null);
  const upper = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const skirt = useRef<Group>(null);
  const eyeLeft = useRef<Mesh>(null);
  const eyeRight = useRef<Mesh>(null);
  const mouth = useRef<Mesh>(null);

  useFrame(() => {
    const group = root.current;
    const torso = upper.current;
    const la = leftArm.current;
    const ra = rightArm.current;
    if (!group || !torso || !la || !ra) return;

    const f = isBride ? frame.current.bride : frame.current.groom;
    group.position.set(f.x, f.y, 0);
    group.rotation.y = f.yaw;
    torso.rotation.x = f.bow * BOW_RAD;
    group.updateMatrixWorld(true);

    applyArm(la, f.left, torso, 1, f);
    applyArm(ra, f.right, torso, -1, f);

    if (leftLeg.current && rightLeg.current) {
      leftLeg.current.rotation.x = Math.sin(f.phase) * 0.6 * f.walk;
      rightLeg.current.rotation.x = Math.sin(f.phase + Math.PI) * 0.6 * f.walk;
    }
    if (skirt.current) skirt.current.rotation.z = Math.sin(f.phase) * 0.04 * f.walk;

    const eyeScale = 1 - f.blink * 0.9;
    if (eyeLeft.current) eyeLeft.current.scale.y = eyeScale;
    if (eyeRight.current) eyeRight.current.scale.y = eyeScale;
    if (mouth.current) mouth.current.scale.set(0.6 + 0.6 * f.smile, 0.15 + 0.85 * f.smile, 1);
  });

  return (
    <group ref={root} scale={look.scale} name={`placeholder-${role}`}>
      {/* Soft contact shadow instead of real-time shadows (cheap on phones). */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[isBride ? 0.5 : 0.38, 20]} />
        <meshBasicMaterial color="#1c2a14" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {isBride ? (
        <group ref={skirt}>
          <mesh position={[0, 0.475, 0]}>
            <cylinderGeometry args={[0.17, 0.42, 0.95, 20, 1, true]} />
            <meshLambertMaterial color={look.bottom} side={DoubleSide} />
          </mesh>
          <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.415, 0.02, 6, 28]} />
            <meshLambertMaterial color={look.trim} />
          </mesh>
        </group>
      ) : (
        <>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.19, 0.25, 0.55, 16]} />
            <meshLambertMaterial color={look.bottom} />
          </mesh>
          <group ref={leftLeg} position={[0.09, 0.45, 0]}>
            <mesh position={[0, -0.225, 0]}>
              <capsuleGeometry args={[0.07, 0.38, 4, 8]} />
              <meshLambertMaterial color={look.bottom} />
            </mesh>
          </group>
          <group ref={rightLeg} position={[-0.09, 0.45, 0]}>
            <mesh position={[0, -0.225, 0]}>
              <capsuleGeometry args={[0.07, 0.38, 4, 8]} />
              <meshLambertMaterial color={look.bottom} />
            </mesh>
          </group>
        </>
      )}

      <group ref={upper} position={[0, 0.88, 0]}>
        <mesh position={[0, 0.27, 0]}>
          <capsuleGeometry args={[isBride ? 0.15 : 0.17, 0.26, 4, 12]} />
          <meshLambertMaterial color={look.top} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 0.12, 8]} />
          <meshLambertMaterial color={look.skin} />
        </mesh>

        <group ref={leftArm} position={[0.2, SHOULDER_Y, 0]}>
          <Arm sleeve={look.top} skin={look.skin} />
        </group>
        <group ref={rightArm} position={[-0.2, SHOULDER_Y, 0]}>
          <Arm sleeve={look.top} skin={look.skin} />
        </group>

        <group position={[0, 0.7, 0]}>
          <mesh>
            <sphereGeometry args={[0.16, 20, 16]} />
            <meshLambertMaterial color={look.skin} />
          </mesh>
          <mesh position={[0, 0.005, -0.012]} rotation={[-0.3, 0, 0]}>
            <sphereGeometry args={[0.172, 20, 12, 0, Math.PI * 2, 0, Math.PI * (isBride ? 0.56 : 0.5)]} />
            <meshLambertMaterial color={look.hair} />
          </mesh>
          {isBride ? (
            <>
              <mesh position={[0, 0.15, -0.12]}>
                <sphereGeometry args={[0.07, 10, 8]} />
                <meshLambertMaterial color={look.hair} />
              </mesh>
              <mesh position={[0, -0.12, -0.15]} rotation={[0.12, 0, 0]}>
                <capsuleGeometry args={[0.035, 0.34, 4, 8]} />
                <meshLambertMaterial color={look.hair} />
              </mesh>
            </>
          ) : null}
          <mesh ref={eyeLeft} position={[0.055, 0.02, 0.143]}>
            <sphereGeometry args={[0.017, 8, 6]} />
            <meshBasicMaterial color="#1a1010" />
          </mesh>
          <mesh ref={eyeRight} position={[-0.055, 0.02, 0.143]}>
            <sphereGeometry args={[0.017, 8, 6]} />
            <meshBasicMaterial color="#1a1010" />
          </mesh>
          <mesh ref={mouth} position={[0, -0.035, 0.15]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.045, 0.008, 6, 14, Math.PI]} />
            <meshBasicMaterial color="#6b2630" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
