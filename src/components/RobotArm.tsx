import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { JointData } from '../types';

interface RobotArmProps {
  joints: JointData;
  isReplica?: boolean;
  position?: [number, number, number];
}

export function RobotArm({ joints, isReplica = false, position = [0, 0, 0] }: RobotArmProps) {
  const baseRef = useRef<THREE.Group>(null);
  const shoulderRef = useRef<THREE.Group>(null);
  const elbowRef = useRef<THREE.Group>(null);
  const wristPitchRef = useRef<THREE.Group>(null);
  const wristRollRef = useRef<THREE.Group>(null);
  const gripperRef = useRef<THREE.Group>(null);

  const primaryColor = isReplica ? '#3b82f6' : '#f97316';
  const secondaryColor = isReplica ? '#60a5fa' : '#64748b';
  const opacity = isReplica ? 0.4 : 1;
  const transparent = isReplica;

  const materialPrimary = new THREE.MeshStandardMaterial({
    color: primaryColor,
    transparent,
    opacity,
    roughness: 0.4,
    metalness: 0.6,
  });

  const materialSecondary = new THREE.MeshStandardMaterial({
    color: secondaryColor,
    transparent,
    opacity,
    roughness: 0.5,
    metalness: 0.5,
  });

  useFrame(() => {
    if (baseRef.current) baseRef.current.rotation.y = THREE.MathUtils.degToRad(joints.base);
    if (shoulderRef.current) shoulderRef.current.rotation.z = THREE.MathUtils.degToRad(joints.shoulder);
    if (elbowRef.current) elbowRef.current.rotation.z = THREE.MathUtils.degToRad(joints.elbow);
    if (wristPitchRef.current) wristPitchRef.current.rotation.z = THREE.MathUtils.degToRad(joints.wristPitch);
    if (wristRollRef.current) wristRollRef.current.rotation.x = THREE.MathUtils.degToRad(joints.wristRoll);
    // Gripper could just be a visual representation
  });

  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0.5, 0]} material={materialSecondary} castShadow receiveShadow>
        <cylinderGeometry args={[1, 1.2, 1, 32]} />
      </mesh>

      <group ref={baseRef} position={[0, 1, 0]}>
        {/* Base Swivel */}
        <mesh position={[0, 0.5, 0]} material={materialPrimary} castShadow receiveShadow>
          <cylinderGeometry args={[0.8, 0.8, 1, 32]} />
        </mesh>

        {/* Shoulder Joint */}
        <group ref={shoulderRef} position={[0, 1, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materialSecondary} castShadow receiveShadow>
            <cylinderGeometry args={[0.6, 0.6, 1.4, 32]} />
          </mesh>
          
          {/* Upper Arm */}
          <mesh position={[0, 2, 0]} material={materialPrimary} castShadow receiveShadow>
            <boxGeometry args={[0.8, 4, 0.8]} />
          </mesh>

          {/* Elbow Joint */}
          <group ref={elbowRef} position={[0, 4, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materialSecondary} castShadow receiveShadow>
              <cylinderGeometry args={[0.5, 0.5, 1.2, 32]} />
            </mesh>

            {/* Forearm */}
            <mesh position={[0, 1.5, 0]} material={materialPrimary} castShadow receiveShadow>
              <boxGeometry args={[0.6, 3, 0.6]} />
            </mesh>

            {/* Wrist Pitch */}
            <group ref={wristPitchRef} position={[0, 3, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={materialSecondary} castShadow receiveShadow>
                <cylinderGeometry args={[0.4, 0.4, 1, 32]} />
              </mesh>

              {/* Wrist Roll */}
              <group ref={wristRollRef} position={[0, 0.5, 0]}>
                <mesh position={[0, 0.5, 0]} material={materialPrimary} castShadow receiveShadow>
                  <cylinderGeometry args={[0.3, 0.4, 1, 32]} />
                </mesh>

                {/* Gripper Base */}
                <group ref={gripperRef} position={[0, 1, 0]}>
                  <mesh position={[0, 0.2, 0]} material={materialSecondary} castShadow receiveShadow>
                    <boxGeometry args={[1.2, 0.4, 0.4]} />
                  </mesh>
                  {/* Left Finger */}
                  <mesh position={[-0.5, 0.8, 0]} material={materialPrimary} castShadow receiveShadow>
                    <boxGeometry args={[0.2, 1.2, 0.2]} />
                  </mesh>
                  {/* Right Finger */}
                  <mesh position={[0.5, 0.8, 0]} material={materialPrimary} castShadow receiveShadow>
                    <boxGeometry args={[0.2, 1.2, 0.2]} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
