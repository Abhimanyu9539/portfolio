import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { layers } from "../site.config";
import { stationY } from "./cameraPath";

/**
 * The floors between layers: a hairline grid halfway between each pair of
 * stations. They never move — the camera descends through them, and that is
 * what makes the scroll read as a descent.
 */
export default function Gates() {
  const lines = useMemo(() => {
    const points = [];
    for (let b = 0; b < layers.length - 1; b++) {
      const y = stationY(b + 0.5);
      for (let x = -12; x <= 12; x += 1.5) points.push(x, y, -10, x, y, 6);
      for (let z = -10; z <= 6; z += 1.5) points.push(-12, y, z, 12, y, z);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    const material = new THREE.LineBasicMaterial({
      color: "#263024",
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    return new THREE.LineSegments(geometry, material);
  }, []);

  useEffect(
    () => () => {
      lines.geometry.dispose();
      lines.material.dispose();
    },
    [lines],
  );

  return <primitive object={lines} />;
}
