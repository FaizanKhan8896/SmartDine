import React, { useRef, Suspense, lazy } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

const RestaurantShape = () => {
  const innerCoreRef = useRef();
  const time = useRef(0);

  useFrame((state, delta) => {
    time.current += delta;
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y = -(time.current * 0.4);
      innerCoreRef.current.rotation.z = time.current * 0.2;
      innerCoreRef.current.position.y = 0.4 + Math.sin(time.current * 2) * 0.05;
    }
  });

  const goldMaterial = { color: "#8b5cf6", metalness: 1, roughness: 0.1 };

  return (
    <Float speed={2} rotationIntensity={0.1} floatIntensity={0.5}>
      <group position={[0, -0.6, 0]} scale={[1.6, 1.6, 1.6]}>
        <mesh ref={innerCoreRef} position={[0, 0.4, 0]}>
          <icosahedronGeometry args={[0.35, 1]} />
          <meshStandardMaterial {...goldMaterial} emissive="#6366f1" emissiveIntensity={0.5} wireframe={true} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial {...goldMaterial} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[1.2, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#ffffff" transparent={true} opacity={0.15} side={2} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[1.35, 1.4, 0.08, 64]} />
          <meshStandardMaterial color="#0a0a0a" metalness={0.1} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial {...goldMaterial} />
        </mesh>
      </group>
    </Float>
  );
};

const Hero3DFallback = () => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="w-24 h-24 rounded-full bg-accent/20 animate-pulse" />
  </div>
);

const Hero3D = () => (
  <div className="w-full h-full cursor-grab active:cursor-grabbing">
    <Suspense fallback={<Hero3DFallback />}>
      <Canvas camera={{ position: [0, 2, 9], fov: 45 }} dpr={[1, 1.5]} frameloop="demand"
        performance={{ min: 0.5 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}>
        <ambientLight intensity={0.6} />
        <spotLight position={[5, 15, 5]} angle={0.3} penumbra={1} intensity={3} color="#ffffff" />
        <directionalLight position={[-10, -10, -5]} intensity={1} color="#8b5cf6" />
        <RestaurantShape />
      </Canvas>
    </Suspense>
  </div>
);

export default Hero3D;
