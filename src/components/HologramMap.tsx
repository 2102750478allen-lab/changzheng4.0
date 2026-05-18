import React, { useMemo, useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, Line, CameraControls, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Building, Mountain, Waves, Leaf, Snowflake } from "lucide-react";
import { cn } from "../lib/utils";
import { type GameNode, nodes } from "../gameData";

const RADIUS = 15;

function getPointOnSphere(x: number, y: number, radius = RADIUS) {
  const lon = 98 + (x / 100) * 22;
  const lat = 38 - (y / 100) * 14;

  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function HolographicEarth() {
  const earthTexture = useTexture("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
  const bumpTexture = useTexture("https://unpkg.com/three-globe/example/img/earth-topology.png");

  return (
    <group>
      <Sphere args={[RADIUS, 64, 64]}>
        <meshStandardMaterial
          map={earthTexture}
          bumpMap={bumpTexture}
          bumpScale={0.5}
          color="white"
          roughness={0.7}
          metalness={0.1}
        />
      </Sphere>
      <Sphere args={[RADIUS * 1.02, 32, 32]}>
        <meshBasicMaterial color="#cc9966" transparent opacity={0.08} side={THREE.BackSide} />
      </Sphere>
      <Sphere args={[RADIUS * 1.06, 32, 32]}>
        <meshBasicMaterial color="#884422" transparent opacity={0.04} side={THREE.BackSide} />
      </Sphere>
    </group>
  );
}

function Scene({ visited, currentId, scouted, onHoverNode, isGameOver, edgeComponents, hasStarted, onStart }: any) {
  const controlsRef = useRef<any>(null);
  const chinaCenter = useMemo(() => getPointOnSphere(50, 50, RADIUS), []);

  useEffect(() => {
    if (controlsRef.current) {
      if (hasStarted) {
        const currentNode = nodes[currentId];
        const currentPos = getPointOnSphere(currentNode.x, currentNode.y, RADIUS);
        const lookAtTarget = currentPos.clone();
        const camPos = currentPos.clone().normalize().multiplyScalar(RADIUS * 1.25);
        controlsRef.current.setLookAt(
          camPos.x, camPos.y, camPos.z,
          lookAtTarget.x, lookAtTarget.y, lookAtTarget.z,
          true
        );
      } else {
        const startCamPos = chinaCenter.clone().normalize().multiplyScalar(RADIUS * 2.5);
        controlsRef.current.setLookAt(
          startCamPos.x, startCamPos.y, startCamPos.z,
          0, 0, 0,
          false
        );
      }
    }
  }, [hasStarted, currentId, chinaCenter]);

  useFrame((state, delta) => {
    if (!hasStarted && controlsRef.current) {
      controlsRef.current.azimuthAngle += delta * 0.05;
    }
  });

  return (
    <>
      <color attach="background" args={["#030100"]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[20, 10, 30]} intensity={1.2} />
      <directionalLight position={[-10, 5, -20]} intensity={0.5} color="#cca87a" />
      <directionalLight position={[0, -5, 15]} intensity={0.3} color="#884422" />

      <Suspense fallback={null}>
        <group>
          <HolographicEarth />

          {edgeComponents}

          {Object.values(nodes).map((node) => {
            const isCurrent = currentId === node.id;
            const isVisited = visited.has(node.id);
            const isNeighbor = nodes[currentId].neighbors.includes(node.id);
            const isVisible = isVisited || isCurrent || isNeighbor || node.id === "l9";

            if (!isVisible) return null;

            const pos = getPointOnSphere(node.x, node.y);

            const quaternion = new THREE.Quaternion().setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              pos.clone().normalize()
            );

            let dotColor: string;
            if (isCurrent) dotColor = "#ef4444";
            else if (isVisited) dotColor = "#b91c1c";
            else if (isNeighbor) dotColor = "#eab308";
            else dotColor = "#78716c";

            return (
              <group key={node.id} position={pos} quaternion={quaternion}>
                <mesh position={[0, 0, 0]}>
                  <sphereGeometry args={[isCurrent ? 0.18 : 0.09, 16, 16]} />
                  <meshBasicMaterial color={dotColor} />
                </mesh>
                {(isCurrent || isNeighbor) && (
                  <mesh position={[0, 0, 0.001]}>
                    <ringGeometry args={[isCurrent ? 0.25 : 0.14, isCurrent ? 0.32 : 0.19, 24]} />
                    <meshBasicMaterial
                      color={isCurrent ? "#ef4444" : "#eab308"}
                      transparent
                      opacity={isCurrent ? 0.4 : 0.25}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                )}

                <Html zIndexRange={[100, 0]} distanceFactor={4} position={[0, 0.12, 0]}>
                  <div
                    className={cn(
                      "cursor-pointer transform -translate-x-1/2 -translate-y-full flex flex-col items-center transition-all duration-300 pointer-events-auto",
                      isNeighbor ? "hover:scale-110 hover:-translate-y-[120%]" : ""
                    )}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!hasStarted) {
                        if (node.id === "l0") onStart();
                        return;
                      }
                      if (isNeighbor && !isGameOver) onHoverNode(node.id);
                    }}
                  >
                    {!hasStarted && node.id === "l0" && (
                      <div className="mb-2 whitespace-nowrap px-2.5 py-1.5 bg-red-700/90 animate-bounce text-amber-100 font-black text-[10px] shadow-[0_0_12px_rgba(200,30,30,0.5)] border border-red-500/40"
                        style={{ fontFamily: "'ZCOOL XiaoWei', 'STKaiti', serif" }}
                      >
                        点击出发！
                      </div>
                    )}

                    <div className={cn(
                      "px-2 py-0.5 whitespace-nowrap text-[11px] font-bold transition-all tracking-wider",
                      isCurrent && hasStarted
                        ? "text-red-400 drop-shadow-[0_0_8px_rgba(255,50,50,0.6)] scale-110"
                        : isNeighbor && hasStarted
                          ? "text-amber-300 drop-shadow-[0_0_6px_rgba(255,200,50,0.5)] animate-pulse"
                          : (!hasStarted && node.id === "l0")
                            ? "text-red-400 drop-shadow-[0_0_8px_rgba(255,50,50,0.6)] scale-110"
                            : "text-stone-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                    )}>
                      <div className="flex items-center gap-1">
                        {node.terrain === "city" && <Building className="w-3 h-3 text-stone-300" />}
                        {node.terrain === "mountain" && <Mountain className="w-3 h-3 text-stone-300" />}
                        {node.terrain === "river" && <Waves className="w-3 h-3 text-blue-300" />}
                        {node.terrain === "grassland" && <Leaf className="w-3 h-3 text-emerald-300" />}
                        {node.terrain === "snow" && <Snowflake className="w-3 h-3 text-cyan-200" />}
                        {node.name}
                      </div>
                    </div>
                  </div>
                </Html>
              </group>
            );
          })}
        </group>
      </Suspense>

      <CameraControls
        makeDefault
        ref={controlsRef}
        minDistance={RADIUS * 1.05}
        maxDistance={RADIUS * 4}
        maxPolarAngle={Math.PI / 1.5}
      />
    </>
  );
}

export function HologramMap({
  visited,
  currentId,
  scouted,
  onHoverNode,
  isGameOver,
  hasStarted,
  onStart,
}: {
  visited: Set<string>;
  currentId: string;
  scouted: Set<string>;
  onHoverNode: (id: string | null) => void;
  isGameOver: boolean;
  hasStarted: boolean;
  onStart: () => void;
}) {
  const edgeComponents = useMemo(() => {
    const edges: React.ReactNode[] = [];
    Object.values(nodes).forEach((n) => {
      n.neighbors.forEach((neighborId) => {
        const target = nodes[neighborId];
        const isCompleted = visited.has(n.id) && visited.has(target.id);
        const isActiveContext = currentId === n.id || currentId === target.id;

        const p1 = getPointOnSphere(n.x, n.y);
        const p2 = getPointOnSphere(target.x, target.y);

        const midPoint = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(RADIUS + 0.5);
        const curve = new THREE.QuadraticBezierCurve3(p1, midPoint, p2);
        const points = curve.getPoints(20);

        edges.push(
          <Line
            key={`${n.id}-${target.id}`}
            points={points}
            color={isCompleted ? "#dc6a1a" : isActiveContext ? "#a89a80" : "#5c4a3a"}
            lineWidth={isCompleted ? 3 : isActiveContext ? 2 : 1.5}
            transparent
            opacity={isCompleted ? 0.85 : 0.5}
            dashed={!isCompleted}
            dashSize={0.5}
            dashScale={1}
            gapSize={0.5}
          />
        );
      });
    });
    return edges;
  }, [visited, currentId]);

  return (
    <div className="absolute inset-0 bg-black">
      <Canvas camera={{ position: [0, 0, RADIUS * 2.5], fov: 45 }}>
        <Scene
          visited={visited}
          currentId={currentId}
          scouted={scouted}
          onHoverNode={onHoverNode}
          isGameOver={isGameOver}
          edgeComponents={edgeComponents}
          hasStarted={hasStarted}
          onStart={onStart}
        />
      </Canvas>
    </div>
  );
}
