import { useRef, type Ref } from "react";
import { useFrame, extend, type ThreeElements } from "@react-three/fiber";
import { shaderMaterial } from "@react-three/drei";
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Group,
  Points,
  Vector3,
  type ColorRepresentation,
} from "three";

const SparklesImplMaterial = extend(
  shaderMaterial(
    { uColor: new Color(), uOpacity: 1 },
    `
      varying vec2 vUv;
      varying vec3 vPosition;

      void main() {
        vUv = uv;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    `
      uniform vec3 uColor;
      uniform float uOpacity;

      varying vec2 vUv;

      void main() {
        float strength = 1.0 - abs(vUv.x - 0.5) * 2.0;
        strength = pow(strength, 2.0);

        float verticalFade = sin(vUv.y * 3.14159);
        verticalFade = pow(verticalFade, 0.5);

        float brightness = strength * verticalFade * (0.6 + 0.4);
        vec3 finalColor = uColor * brightness * 2.0;

        gl_FragColor = vec4(finalColor, brightness * uOpacity);
      }
    `
  )
);

export type SparklesProps = Omit<
  ThreeElements["points"],
  "ref" | "children"
> & {
  ref?: Ref<Points>;
  count?: number;
  speed?: number | Float32Array;
  opacity?: number | Float32Array;
  color?: ColorRepresentation | Float32Array;
  size?: number | Float32Array;
  scale?: number | [number, number, number] | Vector3;
};

const BeamLight = ({}: SparklesProps) => {
  const ref = useRef<Group>(null!);

  const range = 18;

  useFrame((_, delta) => {
    ref.current.children.forEach((beam) => {
      beam.position.y += beam.userData.speed * delta;

      if (beam.position.y > beam.userData.resetHeight) {
        beam.position.x = (Math.random() - 0.5) * range;
        beam.position.z = (Math.random() - 0.5) * range;

        // 重置到较低位置
        beam.position.y = -0.5 - Math.random() * 1.5;

        // 控制光柱长度：第二个数越小越短
       beam.scale.y = 2.0 + Math.random() * 1.0;
      }
    });
  });

  return (
    <group ref={ref}>
      {Array.from({ length: 10 }, (_, k) => (
        <mesh
          key={k}
          position={[
            (Math.random() - 0.5) * range,
            1- Math.random() * 4,
            (Math.random() - 0.5) * range,
          ]}
          scale={[1, 2.0 + Math.random() * 3.0, 1]}
          userData={{
            // 控制上升速度：越小越慢
            speed: 1.5 + Math.random() * 1.0,

            // 控制飞到多高后消失：越小越矮
            resetHeight: 8 + Math.random() * 10,
          }}
        >
          <cylinderGeometry args={[0.012, 0.012, 1, 6, 1, true]} />
          <SparklesImplMaterial
            transparent
            depthWrite={false}
            side={DoubleSide}
            blending={AdditiveBlending}
            uColor={0x8fc2ff}
            uOpacity={0.25 + Math.random() * 0.1}
          />
        </mesh>
      ))}
    </group>
  );
};

export default BeamLight;