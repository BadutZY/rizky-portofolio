import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  RapierRigidBody,
} from "@react-three/rapier";

const segmentProps = {
  type: "dynamic",
  canSleep: true,
  colliders: false,
  angularDamping: 2,
  linearDamping: 2,
} as const;

const LOOP_SAMPLES = 24;
const FREE_SAMPLES = 64;
const ATTACH = LOOP_SAMPLES - 1;
const SAMPLES = ATTACH + FREE_SAMPLES;
const HALF_WIDTH = 0.11;
const HALF_THICKNESS = 0.006;
const TORSION = 7.5;
const GRIP = 25;
const TOWARD_CAMERA = new THREE.Vector3(0, 0, 1);
const MAX_DELTA = 1 / 30;
const MAX_TWIST = Math.PI;
const MAX_SPIN = 12;

const RIVET_RUN = 0.05;
const LOOP = [
  new THREE.Vector3(0, 1.3 + RIVET_RUN, 0.0223),
  ...new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 1.3, 0.0223),
      new THREE.Vector3(0, 1.25, -0.0226),
      new THREE.Vector3(0, 1.2237, -0.0282),
      new THREE.Vector3(0, 1.2067, 0),
      new THREE.Vector3(0, 1.2237, 0.0282),
      new THREE.Vector3(0, 1.26, 0.0282),
      new THREE.Vector3(0, 1.3, 0.0282),
    ],
    false,
    "centripetal",
  ).getPoints(ATTACH - 2),
  new THREE.Vector3(0, 1.3 + RIVET_RUN, 0.0282),
];
const LOOP_EXIT = new THREE.Vector3(0, 1.36 + RIVET_RUN, 0.0282);
const RIVET_POSITION = new THREE.Vector3(
  0,
  1.3 + RIVET_RUN / 2,
  (0.0223 + 0.0282) / 2,
);
const PRINT_GAP = 0.75;

const LAYOUT = [
  [0, 0, 1, 0],
  [1, 0, 1, 1],
  [2, 0, -1, 1],
  [3, 0, -1, 0],
  [0, 1, -1, 0],
  [2, 1, -1, 0],
  [1, 1, 1, 1],
  [3, 1, 1, 1],
] as const;
const points = Array.from({ length: SAMPLES }, () => new THREE.Vector3());
const tangents = Array.from({ length: SAMPLES }, () => new THREE.Vector3());
const sides = Array.from({ length: SAMPLES }, () => new THREE.Vector3());
const lengths = new Float32Array(SAMPLES);
const corners = Array.from({ length: 4 }, () => new THREE.Vector3());
const cardX = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();

function createRibbon() {
  const geometry = new THREE.BufferGeometry();
  const count = SAMPLES * LAYOUT.length;
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(count * 3), 3),
  );
  geometry.setAttribute(
    "normal",
    new THREE.BufferAttribute(new Float32Array(count * 3), 3),
  );
  geometry.setAttribute(
    "uv",
    new THREE.BufferAttribute(new Float32Array(count * 2), 2),
  );
  const index: number[] = [];
  for (let a = 0; a < (SAMPLES - 1) * 8; a += 8) {
    const b = a + 8;
    index.push(
      a,
      a + 1,
      b,
      a + 1,
      b + 1,
      b,
      a + 2,
      b + 2,
      a + 3,
      a + 3,
      b + 2,
      b + 3,
      a + 5,
      a + 4,
      b + 5,
      a + 4,
      b + 4,
      b + 5,
      a + 6,
      a + 7,
      b + 6,
      a + 7,
      b + 7,
      b + 6,
    );
  }
  geometry.setIndex(index);
  return geometry;
}

function updateRibbon(
  geometry: THREE.BufferGeometry,
  curve: THREE.CatmullRomCurve3,
  model: THREE.Object3D,
  prevTwist: number,
) {
  const last = SAMPLES - 1;
  cardX.set(1, 0, 0).applyQuaternion(model.getWorldQuaternion(_q));
  curve.points[0].copy(LOOP[ATTACH]).applyMatrix4(model.matrixWorld);
  curve.points[1].copy(LOOP_EXIT).applyMatrix4(model.matrixWorld);
  for (let i = 0; i < ATTACH; i++)
    points[i].copy(LOOP[i]).applyMatrix4(model.matrixWorld);
  for (let i = ATTACH; i <= last; i++)
    curve.getPoint((i - ATTACH) / (last - ATTACH), points[i]);
  for (let i = 0; i <= last; i++) {
    tangents[i]
      .subVectors(points[Math.min(i + 1, last)], points[Math.max(i - 1, 0)])
      .normalize();
    lengths[i] =
      i === 0 ? 0 : lengths[i - 1] + points[i].distanceTo(points[i - 1]);
  }

  sides[last].crossVectors(tangents[last], TOWARD_CAMERA).normalize();
  for (let i = last - 1; i >= ATTACH; i--)
    sides[i]
      .copy(sides[i + 1])
      .applyQuaternion(_q.setFromUnitVectors(tangents[i + 1], tangents[i]));

  let twist = prevTwist;
  _v.copy(cardX).projectOnPlane(tangents[ATTACH]);
  if (_v.lengthSq() > 1e-6) {
    const s = sides[ATTACH],
      t = tangents[ATTACH];
    const raw = Math.atan2(_n.crossVectors(s, _v).dot(t), s.dot(_v));
    twist = raw + 2 * Math.PI * Math.round((prevTwist - raw) / (2 * Math.PI));
  }
  for (let i = ATTACH; i <= last; i++)
    sides[i].applyAxisAngle(
      tangents[i],
      twist * (1 - (i - ATTACH) / (last - ATTACH)),
    );
  for (let i = 0; i < ATTACH; i++) sides[i].copy(cardX);

  const rivetAt = (lengths[ATTACH - 1] + lengths[ATTACH]) / 2;
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const normal = geometry.getAttribute("normal") as THREE.BufferAttribute;
  const uv = geometry.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i <= last; i++) {
    const p = points[i],
      side = sides[i];
    _n.crossVectors(side, tangents[i]).normalize();
    for (let c = 0; c < 4; c++)
      corners[c]
        .copy(p)
        .addScaledVector(side, c % 2 ? HALF_WIDTH : -HALF_WIDTH)
        .addScaledVector(_n, c < 2 ? HALF_THICKNESS : -HALF_THICKNESS);
    const u = (-3 * (lengths[i] - rivetAt)) / (lengths[last] || 1) + PRINT_GAP;
    for (let k = 0; k < LAYOUT.length; k++) {
      const [c, fromSide, sign, v] = LAYOUT[k];
      const nrm = fromSide ? side : _n;
      position.setXYZ(i * 8 + k, corners[c].x, corners[c].y, corners[c].z);
      normal.setXYZ(i * 8 + k, nrm.x * sign, nrm.y * sign, nrm.z * sign);
      uv.setXY(i * 8 + k, u, v);
    }
  }
  position.needsUpdate = normal.needsUpdate = uv.needsUpdate = true;
  return twist;
}

export default function Band({
  maxSpeed = 50,
  minSpeed = 10,
  cardUrl,
  tagUrl,
  active = true,
}: {
  active?: boolean;
  maxSpeed?: number;
  minSpeed?: number;
  cardUrl: string;
  tagUrl: string;
}) {
  const fixed = useRef<RapierRigidBody>(null!);
  const j1 = useRef<RapierRigidBody>(null!);
  const j2 = useRef<RapierRigidBody>(null!);
  const j3 = useRef<RapierRigidBody>(null!);

  const card = useRef<RapierRigidBody>(null!);
  const model = useRef<THREE.Group>(null!);
  const twist = useRef(0);
  const [ribbon] = useState(createRibbon);
  const vec = new THREE.Vector3();
  const ang = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const [dragged, drag] = useState<THREE.Vector3 | false>(false);
  const [hovered, hover] = useState(false);

  const skin = useTexture(cardUrl, (t) => {
    t.flipY = false;
    t.anisotropy = 8;
  });
  const { nodes, materials } = useGLTF("/assets/3d/card.glb");
  const texture = useTexture(tagUrl, (t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  });

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(),
          new THREE.Vector3(),
          new THREE.Vector3(),
          new THREE.Vector3(),
          new THREE.Vector3(),
        ],
        false,
        "chordal",
      ),
  );

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);

  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.45, 0],
  ]);

  useEffect(() => {
    if (!active) drag(false);
  }, [active]);

  useEffect(() => {
    const release = () => drag(false);
    const onVisibility = () => document.hidden && release();
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? "grabbing" : "grab";
      return () => void (document.body.style.cursor = "auto");
    }
    return () => void (document.body.style.cursor = "auto");
  }, [hovered, dragged]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, MAX_DELTA);
    if (
      !fixed.current ||
      !j1.current ||
      !j2.current ||
      !model.current ||
      !card.current
    )
      return;

    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      vec
        .sub(_v.copy(dragged).applyQuaternion(_q.copy(card.current.rotation())))
        .sub(card.current.translation());
      card.current.setLinvel(vec.clampLength(0, 1).multiplyScalar(GRIP), true);
    }

    if (fixed.current) {
      const [j1Lerped, j2Lerped] = [j1, j2].map((ref) => {
        if (ref.current) {
          const lerped = new THREE.Vector3().copy(ref.current.translation());

          const clampedDistance = Math.max(
            0.1,
            Math.min(1, lerped.distanceTo(ref.current.translation())),
          );

          return lerped.lerp(
            ref.current.translation(),
            delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed)),
          );
        }
      });

      curve.points[2].copy(j2Lerped ?? j2.current.translation());
      curve.points[3].copy(j1Lerped ?? j1.current.translation());
      curve.points[4].copy(fixed.current.translation());
      twist.current = updateRibbon(ribbon, curve, model.current, twist.current);

      const pull = THREE.MathUtils.clamp(twist.current, -MAX_TWIST, MAX_TWIST);
      ang
        .copy(card.current.angvel())
        .addScaledVector(tangents[ATTACH], -TORSION * pull * delta)
        .clampLength(0, MAX_SPIN);
      card.current.setAngvel(ang, Math.abs(twist.current) > 0.05);
    }
  });

  return (
    <>
      <group position={[0, 4.6, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody position={[2, 0, 0]} ref={card} {...segmentProps}>
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            ref={model}
            scale={2.25}
            position={[0, -1.25, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerCancel={() => drag(false)}
            onPointerUp={(e) => (
              (e.target as Element)?.releasePointerCapture(e.pointerId),
              drag(false)
            )}
            onPointerDown={(e) => (
              (e.target as Element)?.setPointerCapture(e.pointerId),
              card.current &&
                drag(
                  new THREE.Vector3()
                    .copy(e.point)
                    .sub(card.current.translation())
                    .applyQuaternion(_q.copy(card.current.rotation()).invert()),
                )
            )}
          >
            {/* @ts-expect-error geometry/map are not declared? */}
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={skin}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.3}
                metalness={0.65}
              />
            </mesh>
            <mesh
              // @ts-expect-error geometry/map are not declared?
              geometry={nodes.clip.geometry}
              material={materials.metal}
              material-roughness={0.3}
            />
            {/* @ts-expect-error geometry/map are not declared? */}
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
            <mesh position={RIVET_POSITION} scale={[1, 1, 0.75]}>
              <sphereGeometry args={[0.017, 32, 16]} />
              <meshStandardMaterial
                color="#e4e4e4"
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>
          </group>
        </RigidBody>
      </group>
      <mesh geometry={ribbon} frustumCulled={false}>
        <meshStandardMaterial map={texture} />
      </mesh>
    </>
  );
}