import { useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { layers } from "../site.config";
import { frame } from "../state/worldStore";
import { cameraAt } from "./cameraPath";
import { isLowTier, neuronCount } from "./tier";
import Network from "./Network";
import Gates from "./Gates";

/** Tailwind's lg: where the Output panel narrows and moves aside for the bars. */
const WIDE = "(min-width: 1024px)";

/** Eases the camera toward its place on the path. Under reduced motion it cuts instead of flying. */
function Rig({ low, reduced }) {
  const camera = useThree((s) => s.camera);
  const [look] = useState(() => new THREE.Vector3(0, -0.4, 0));

  useFrame((_, dt) => {
    const s = reduced ? Math.min(layers.length - 1, Math.round(frame.station)) : frame.station;
    const { position, lookAt } = cameraAt(s, { count: layers.length, low });
    const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
    camera.position.x += (position[0] - camera.position.x) * k;
    camera.position.y += (position[1] - camera.position.y) * k;
    camera.position.z += (position[2] - camera.position.z) * k;
    look.x += (lookAt[0] - look.x) * k;
    look.y += (lookAt[1] - look.y) * k;
    look.z += (lookAt[2] - look.z) * k;
    camera.lookAt(look);
  });

  return null;
}

/**
 * The one 3D world: a fixed, transparent canvas behind the whole page. The
 * fog takes far lines back to the page's own black. The render loop stops
 * while the tab is hidden.
 */
export default function World() {
  const reduced = Boolean(useReducedMotion());
  const [low] = useState(() => isLowTier());
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  const [hidden, setHidden] = useState(() => document.hidden);

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const sync = () => setWide(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <div aria-hidden="true" className="world-in pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={hidden ? "never" : "always"}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 45, near: 0.1, far: 80, position: [0, 0.6, 9] }}
      >
        <fog attach="fog" args={["#050705", 6, 24]} />
        <Rig low={low} reduced={reduced} />
        <Gates />
        <Network count={neuronCount(low)} reduced={reduced} wide={wide} />
      </Canvas>
    </div>
  );
}
