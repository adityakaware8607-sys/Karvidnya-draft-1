import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Grid } from '@react-three/drei';
import { RobotArm } from './RobotArm';
import { JointData } from '../types';

interface SceneProps {
  joints: JointData;
  activeNodes: number;
}

export function Scene({ joints, activeNodes }: SceneProps) {
  // Generate replica positions
  const replicas = [];
  const radius = 8;
  const count = activeNodes - 1;
  
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    replicas.push([x, 0, z] as [number, number, number]);
  }

  return (
    <div className="w-full h-full bg-slate-50 rounded-2xl overflow-hidden shadow-inner relative">
      <Canvas shadows camera={{ position: [15, 10, 15], fov: 45 }}>
        <color attach="background" args={['#f8fafc']} />
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1.5}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        
        <Environment preset="city" />

        <Grid
          infiniteGrid
          fadeDistance={50}
          sectionColor="#cbd5e1"
          cellColor="#e2e8f0"
          cellSize={1}
          sectionSize={5}
        />

        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.4}
          scale={50}
          blur={2}
          far={10}
        />

        <RobotArm joints={joints} />

        {replicas.map((pos, index) => (
          <RobotArm key={index} joints={joints} isReplica position={pos} />
        ))}

        <OrbitControls
          makeDefault
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minDistance={5}
          maxDistance={40}
        />
      </Canvas>
      
      <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-slate-500 shadow-sm border border-slate-200">
        3D Viewer
      </div>
    </div>
  );
}
