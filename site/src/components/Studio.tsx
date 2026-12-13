import { Environment, Lightformer } from '@react-three/drei';

export default function Studio() {
  return (
    <Environment resolution={256} frames={1} background={false}>
      <color attach="background" args={['#E9E6DF']} />
      {/* Key: large soft box, upper left */}
      <Lightformer form="rect" intensity={3.2} color="#FFFFFF" position={[-4, 4.5, 3]} scale={[6, 4, 1]} target={[0, 0, 0]} />
      {/* Strip light behind right for a rim along the propeller blades */}
      <Lightformer form="rect" intensity={2.4} color="#FFF6EC" position={[4.5, 1, -3.5]} scale={[1.2, 7, 1]} target={[0, 0, 0]} />
      {/* Low front fill */}
      <Lightformer form="rect" intensity={0.9} color="#FFFFFF" position={[0, -2.5, 5]} scale={[8, 1.5, 1]} target={[0, 0, 0]} />
      {/* Top ring */}
      <Lightformer form="ring" intensity={1.6} color="#FFFFFF" position={[0, 6, 0]} scale={3} target={[0, 0, 0]} />
      {/* Negative fill: dark panels that the lacquer reflects as crisp edges */}
      <Lightformer form="rect" intensity={1} color="#181818" position={[5, -1, 2]} scale={[3, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1} color="#181818" position={[-5.5, -1.5, -1]} scale={[3, 5, 1]} target={[0, 0, 0]} />
    </Environment>
  );
}

