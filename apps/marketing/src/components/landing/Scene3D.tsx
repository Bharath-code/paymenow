import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Outlines, Float } from '@react-three/drei';
import { useRef, useState } from 'react';
import * as THREE from 'three';

function CoolCube() {
    const meshRef = useRef<THREE.Group>(null);
    const [hovered, setHover] = useState(false);

    useFrame((state) => {
        if (meshRef.current) {
            // Gentle floating rotation
            meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
            meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.05;

            // Look at mouse slightly
            const mouseX = state.mouse.x * 0.5;
            const mouseY = state.mouse.y * 0.5;

            meshRef.current.rotation.y += mouseX;
            meshRef.current.rotation.x = -mouseY;
        }
    });

    return (
        <group>
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5} floatingRange={[0, 0.5]}>
                <group ref={meshRef}>
                    {/* HEAD - Yellow Box */}
                    <mesh
                        onPointerOver={() => setHover(true)}
                        onPointerOut={() => setHover(false)}
                    >
                        <boxGeometry args={[2.5, 2.5, 2.5]} />
                        <meshStandardMaterial color="#fbbf24" /> {/* Amber-400 */}
                        <Outlines thickness={0.15} color="black" />
                    </mesh>

                    {/* SUNGLASSES - Left Lens */}
                    <mesh position={[-0.6, 0.3, 1.3]}>
                        <boxGeometry args={[0.9, 0.6, 0.2]} />
                        <meshStandardMaterial color="black" />
                        <Outlines thickness={0.05} color="white" />
                    </mesh>

                    {/* SUNGLASSES - Right Lens */}
                    <mesh position={[0.6, 0.3, 1.3]}>
                        <boxGeometry args={[0.9, 0.6, 0.2]} />
                        <meshStandardMaterial color="black" />
                        <Outlines thickness={0.05} color="white" />
                    </mesh>

                    {/* SUNGLASSES - Bridge */}
                    <mesh position={[0, 0.3, 1.3]}>
                        <boxGeometry args={[0.3, 0.1, 0.1]} />
                        <meshStandardMaterial color="black" />
                    </mesh>

                    {/* MOUTH - Serious Line */}
                    <mesh position={[0, -0.6, 1.3]}>
                        <boxGeometry args={[1.0, 0.15, 0.1]} />
                        <meshStandardMaterial color="black" />
                    </mesh>
                </group>
            </Float>
        </group>
    );
}

function Invoice() {
    const meshRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        if (meshRef.current) {
            // Float separately
            meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.1 + 0.5;
            meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1) * 0.1 - 0.2;
        }
    });

    return (
        <group position={[2.2, 0, 0]} rotation={[0, -0.2, 0]} ref={meshRef}>
            {/* Paper Sheet */}
            <mesh>
                <boxGeometry args={[1.5, 2.0, 0.05]} />
                <meshStandardMaterial color="#ffffff" />
                <Outlines thickness={0.05} color="black" />
            </mesh>

            {/* Header Red Line */}
            <mesh position={[0, 0.7, 0.04]}>
                <boxGeometry args={[1.0, 0.15, 0.02]} />
                <meshStandardMaterial color="#ef4444" /> {/* Red-500 */}
            </mesh>

            {/* Text Lines */}
            <mesh position={[-0.2, 0.3, 0.04]}>
                <boxGeometry args={[0.6, 0.05, 0.02]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[-0.2, 0.1, 0.04]}>
                <boxGeometry args={[0.6, 0.05, 0.02]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>
            <mesh position={[-0.2, -0.1, 0.04]}>
                <boxGeometry args={[0.6, 0.05, 0.02]} />
                <meshStandardMaterial color="#94a3b8" />
            </mesh>

            {/* Stamp */}
            <mesh position={[0.3, -0.5, 0.05]} rotation={[0, 0, -0.2]}>
                <cylinderGeometry args={[0.3, 0.3, 0.05, 32]} />
                <meshStandardMaterial color="#ef4444" />
                <Outlines thickness={0.02} color="black" />
            </mesh>
        </group>
    );
}

// Export Agent Scene (The Cool Cube)
export function AgentScene() {
    return (
        <div className="w-full h-full relative">
            <Canvas camera={{ position: [0, 0, 8], fov: 45 }} gl={{ alpha: true }}>
                <ambientLight intensity={1.5} />
                <directionalLight position={[10, 10, 10]} intensity={2} />
                <CoolCube />
                <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
            </Canvas>
        </div>
    );
}

// Export Invoice Scene (The Reminder Document)
export function InvoiceScene() {
    return (
        <div className="w-full h-full relative">
            <Canvas camera={{ position: [0, 0, 8], fov: 45 }} gl={{ alpha: true }}>
                <ambientLight intensity={1.5} />
                <directionalLight position={[10, 10, 10]} intensity={2} />
                <Invoice />
                <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
            </Canvas>
        </div>
    );
}

