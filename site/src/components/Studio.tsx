import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, N8AO, SMAA } from '@react-three/postprocessing';

export default function Studio() {
  return (
    <Environment resolution={256} frames={1} background={false}>
      <color attach="background" args={['#141926']} />
      {/* Key light: upper left crisp studio softbox */}
      <Lightformer form="rect" intensity={4.2} color="#FFFFFF" position={[-4.2, 4.6, 3.6]} scale={[6.4, 5, 1]} target={[0, 0, 0]} />
      {/* Cool cyan/sapphire back-rim light to sculpt KEAP1 beta-propeller blades */}
      <Lightformer form="rect" intensity={4.8} color="#7DD3FC" position={[4.8, 1.4, -3.2]} scale={[1.6, 7.2, 1]} target={[0, 0, 0]} />
      {/* Warm coral accent fill illuminating the bound NRF2 DLGex helix */}
      <Lightformer form="rect" intensity={2.2} color="#FDBA74" position={[-3.2, -2.5, 4.2]} scale={[7, 1.8, 1]} target={[0, 0, 0]} />
      {/* Overhead circular ring */}
      <Lightformer form="ring" intensity={2.8} color="#E2E8F0" position={[0, 6, 0]} scale={3.2} target={[0, 0, 0]} />
      {/* Negative fill bounce cards to sharpen lacquer contrast */}
      <Lightformer form="rect" intensity={1} color="#06080C" position={[5.2, -1, 2]} scale={[3, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1} color="#06080C" position={[-5.5, -1.5, -1]} scale={[3, 5, 1]} target={[0, 0, 0]} />
    </Environment>
  );
}

export function Finish() {
  return (
    <EffectComposer multisampling={4}>
      <N8AO aoRadius={0.65} intensity={1.7} />
      <SMAA />
    </EffectComposer>
  );
}
