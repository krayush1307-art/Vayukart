import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Box3, Vector3 } from "three";
import vaniModel from "../assets/vani.glb";

function VaniModel({ speaking }) {
  const groupRef = useRef();
  const { scene } = useGLTF(vaniModel);

  const modelData = useMemo(() => {
    const clonedScene = scene.clone(true);

    const bounds = new Box3().setFromObject(clonedScene);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());

    const scale = 1.5 / size.y;

    clonedScene.position.set(-center.x, -center.y, -center.z);

    const facialMeshes = [];

    clonedScene.traverse((child) => {
      if (
        child.isMesh &&
        child.morphTargetDictionary &&
        child.morphTargetInfluences
      ) {
        facialMeshes.push({
          mesh: child,
          dictionary: child.morphTargetDictionary,
        });
      }
    });

    return {
      clonedScene,
      scale,
      facialMeshes,
    };
  }, [scene]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    const time = clock.elapsedTime;

    const idleMovement = Math.sin(time * 0.8);
    const talkingMovement = Math.sin(time * 7);

    // Gentle natural body movement
    groupRef.current.rotation.y = idleMovement * 0.035;

    groupRef.current.rotation.z = speaking
      ? talkingMovement * 0.012
      : idleMovement * 0.008;

    // Subtle breathing and speaking movement
    groupRef.current.scale.y =
      modelData.scale *
      (1 +
        Math.sin(time * 1.5) * 0.004 +
        (speaking ? Math.abs(talkingMovement) * 0.004 : 0));

    groupRef.current.position.y = speaking
      ? Math.sin(time * 3) * 0.008
      : Math.sin(time * 1.2) * 0.006;

    // Use actual facial morph targets if the model has them
    modelData.facialMeshes.forEach(({ mesh, dictionary }) => {
      const influences = mesh.morphTargetInfluences;

      Object.entries(dictionary).forEach(([name, index]) => {
        const key = name.toLowerCase();

        if (
          key.includes("mouthopen") ||
          key.includes("jawopen") ||
          key.includes("viseme_aa")
        ) {
          influences[index] = speaking
            ? Math.max(0, talkingMovement) * 0.35
            : 0;
        }
      });
    });
  });

  return (
    <group ref={groupRef} scale={modelData.scale}>
      <primitive object={modelData.clonedScene} />
    </group>
  );
}

export default function VaniAvatar({ speaking = false, height = 280 }) {
  return (
    <div
      style={{
        width: "100%",
        height,
        overflow: "hidden",
        position: "relative",
        background: "transparent",
      }}
    >
      <Canvas
        camera={{
          position: [0, 0, 3.2],
          fov: 35,
          near: 0.1,
          far: 100,
        }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
        }}
      >
        <ambientLight intensity={1.8} />

        <directionalLight position={[2, 3, 4]} intensity={2.5} />

        <directionalLight position={[-3, 2, -2]} intensity={1.2} />

        <pointLight position={[0, 1, 2]} intensity={0.8} color="#93C5FD" />

        <Suspense fallback={null}>
          <VaniModel speaking={speaking} />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(vaniModel);