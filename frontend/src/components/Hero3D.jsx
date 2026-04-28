import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, ContactShadows } from '@react-three/drei';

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

  const goldMaterial = { color: "#8b5cf6", metalness: 1, roughness: 0.1, clearcoat: 1, envMapIntensity: 3.0 };

  return (
    <Float speed={2} rotationIntensity={0.1} floatIntensity={0.5}>
      <group position={[0, -0.6, 0]} scale={[1.6, 1.6, 1.6]}>
        <mesh ref={innerCoreRef} position={[0, 0.4, 0]}>
          <icosahedronGeometry args={[0.35, 1]} />
          <meshPhysicalMaterial {...goldMaterial} emissive="#6366f1" emissiveIntensity={0.5} wireframe={true} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.15, 32, 32]} />
          <meshPhysicalMaterial {...goldMaterial} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <sphereGeometry args={[1.2, 64, 64, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#ffffff" transmission={1} ior={1.52} roughness={0.05} thickness={1.0} metalness={0.1} clearcoat={1} envMapIntensity={2.0} transparent={true} side={2} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[1.35, 1.4, 0.08, 128]} />
          <meshPhysicalMaterial color="#0a0a0a" metalness={0.1} roughness={0.9} clearcoat={0.1} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <sphereGeometry args={[0.15, 64, 64]} />
          <meshPhysicalMaterial {...goldMaterial} />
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
      <Canvas
        camera={{ position: [0, 2, 9], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance', stencil: false, depth: true }}
        performance={{ min: 0.5 }}
      >
        <ambientLight intensity={0.6} />
        <spotLight position={[5, 15, 5]} angle={0.3} penumbra={1} intensity={3} color="#ffffff" castShadow />
        <directionalLight position={[-10, -10, -5]} intensity={1} color="#8b5cf6" />
        <RestaurantShape />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={true} autoRotateSpeed={1.5} enableDamping={true} dampingFactor={0.05} maxPolarAngle={Math.PI / 2 + 0.1} minPolarAngle={Math.PI / 4} />
        <ContactShadows position={[0, -1.5, 0]} opacity={0.6} scale={15} blur={2.5} far={4} color="#000000" />
        <Environment preset="studio" />
      </Canvas>
    </Suspense>
  </div>
);

export default Hero3D;
