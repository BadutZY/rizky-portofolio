"use client";

import { Suspense, startTransition, useEffect, useState } from "react";
import { NeutralToneMapping } from "three";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF, useTexture } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import Band from "./Band";

const MODEL = "/assets/3d/card.glb";
const art = (theme: string) => ({ card: `/assets/images/card_${theme}.webp`, tag: `/assets/images/tag_${theme}.webp` });

export default function Badge3D({ active }: { active: boolean }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    // startTransition: Suspense mempertahankan kartu lama sampai tekstur baru siap, jadi tidak ada kedipan/patah.
    const read = () => startTransition(() => setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const a = art(theme);

  return (
    <Canvas
      camera={{ position: [0, 0, 10.5], fov: 25 }}
      dpr={[1, typeof navigator !== "undefined" && navigator.hardwareConcurrency <= 4 ? 1 : 1.75]}
      frameloop={active ? "always" : "never"}
      gl={{ toneMapping: NeutralToneMapping, antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={Math.PI} />
      <Suspense fallback={null}>
        <Physics gravity={[0, -40, 0]} timeStep={1 / 60} interpolate paused={!active}>
          <Band key={theme} cardUrl={a.card} tagUrl={a.tag} active={active} />
        </Physics>
        <Environment blur={0.75}>
          <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL);
useTexture.preload([art("light").card, art("light").tag, art("dark").card, art("dark").tag]);