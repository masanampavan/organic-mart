import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars, Sparkles, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

const ParticleField = () => {
  const count = 1000;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 50;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 50;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    return pos;
  }, []);

  const pointsRef = useRef();

  useFrame((state) => {
    pointsRef.current.rotation.y += 0.001;
    pointsRef.current.rotation.x += 0.0005;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        color="#10b981"
        transparent
        opacity={0.4}
        sizeAttenuation
      />
    </points>
  );
};

const FloatingItem = ({ position, color, size = 1 }) => {
  const meshRef = useRef();
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    meshRef.current.position.y += Math.sin(time + position[0]) * 0.005;
    meshRef.current.rotation.x += 0.01;
    meshRef.current.rotation.z += 0.01;
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <mesh position={position} ref={meshRef}>
        <octahedronGeometry args={[size, 0]} />
        <meshStandardMaterial 
            color={color} 
            emissive={color} 
            emissiveIntensity={0.5} 
            wireframe 
        />
      </mesh>
    </Float>
  );
};

const Background3D = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none bg-dark-gradient">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 20]} fov={75} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#f59e0b" />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#10b981" />
        
        <ParticleField />
        <Sparkles count={100} scale={20} size={2} speed={0.5} color="#fbbf24" />
        
        {/* Anti-gravity organic shapes */}
        <FloatingItem position={[-12, 5, 0]} color="#10b981" size={1.5} />
        <FloatingItem position={[15, -8, -5]} color="#f59e0b" size={1.2} />
        <FloatingItem position={[8, 12, -10]} color="#34d399" size={0.8} />
        <FloatingItem position={[-18, -12, -8]} color="#d97706" size={2} />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      </Canvas>
    </div>
  );
};

export default Background3D;
