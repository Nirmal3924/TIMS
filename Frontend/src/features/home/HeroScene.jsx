'use client';
import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, Text, ContactShadows } from '@react-three/drei';

function DashboardCard({ position, color, text, delay }) {
  const mesh = useRef();
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (mesh.current) {
      mesh.current.rotation.y = Math.sin(t / 2 + delay) * 0.1;
      mesh.current.rotation.x = Math.cos(t / 2 + delay) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1} position={position}>
      <mesh ref={mesh} castShadow receiveShadow>
        <boxGeometry args={[3, 2, 0.1]} />
        <meshStandardMaterial color={color} roughness={0.1} metalness={0.8} />
        <Text
          position={[0, 0, 0.06]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {text}
        </Text>
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
      
      <DashboardCard position={[-4, 2, 0]} color="#3b82f6" text="Student Stats" delay={0} />
      <DashboardCard position={[4, 1, -2]} color="#8b5cf6" text="Revenue" delay={1} />
      <DashboardCard position={[-3, -2, -1]} color="#10b981" text="Attendance" delay={2} />
      <DashboardCard position={[3, -2, 1]} color="#f59e0b" text="Projects" delay={3} />

      <Environment preset="city" />
      <ContactShadows position={[0, -4, 0]} opacity={0.5} scale={20} blur={2} far={4} />
    </Canvas>
  );
}
