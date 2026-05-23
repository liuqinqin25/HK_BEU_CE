import { useLayoutEffect, useMemo, useRef } from "react";
import { Center, useTexture } from "@react-three/drei";
import {
  Box2,
  DoubleSide,
  LineSegments,
  Mesh,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3,
  type Group,
} from "three";
import { geoMercator } from "d3-geo";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";

import ShiftMaterial from "./shaderMaterial";
import GeoTrail from "./geoTrail";
import type { CityGeoJSON } from "@/types/map";
import ShapeBox from "./shape";
import Boundary from "./boundary";
import Label from "./label";
import { useConfigStore } from "../stores";

import hkNormalMap from "@/assets/hk_normal_map.png";
import Cones from "./cone";

export interface BaseProps {
  depth?: number;
  data: CityGeoJSON;
  outlineData?: CityGeoJSON;
}

function collectCoordinates(data: CityGeoJSON): [number, number][] {
  const coords: [number, number][] = [];

  data.features.forEach((feature) => {
    const geom: any = feature.geometry;

    if (geom.type === "Polygon") {
      geom.coordinates.forEach((ring: number[][]) => {
        ring.forEach((p) => coords.push([p[0], p[1]]));
      });
    }

    if (geom.type === "MultiPolygon") {
      geom.coordinates.forEach((polygon: number[][][]) => {
        polygon.forEach((ring) => {
          ring.forEach((p) => coords.push([p[0], p[1]]));
        });
      });
    }
  });

  return coords;
}

function getFeatureRings(feature: CityGeoJSON["features"][0]) {
  const geom: any = feature.geometry;

  if (geom.type === "Polygon") {
    return geom.coordinates as number[][][];
  }

  if (geom.type === "MultiPolygon") {
    return (geom.coordinates as number[][][][]).flat();
  }

  return [];
}

function getFeatureCenter(feature: CityGeoJSON["features"][0]): [number, number] {
  const rings = getFeatureRings(feature);
  const points = rings.flat();

  const sx = points.reduce((sum, p) => sum + p[0], 0);
  const sy = points.reduce((sum, p) => sum + p[1], 0);

  return [sx / points.length, sy / points.length];
}

function getDistrictName(feature: CityGeoJSON["features"][0], index: number) {
  const p: any = feature.properties ?? {};

  return (
    p.ENAME ??
    p.ename ??
    p.NAME_ENG ??
    p.Name_Eng ??
    p.name_eng ??
    p.DISTRICT ??
    p.District ??
    p.district ??
    p.DC_NAME ??
    p.DCCA_NAME ??
    p.地區 ??
    p.区名 ??
    p.CNAME ??
    p.cname ??
    p.NAME ??
    p.Name ??
    p.name ??
    `District_${index + 1}`
  );
}

const labelPositions: Record<string, [number, number]> = {
  "Central & Western": [114.144, 22.276],
  "Wan Chai": [114.183, 22.269],
  "Eastern": [114.224, 22.274],
  "Southern": [114.2, 22.243],
  "Yau Tsim Mong": [114.17, 22.312],
  "Kowloon City": [114.19, 22.328],
  "Sham Shui Po": [114.154, 22.335],
  "Wong Tai Sin": [114.203, 22.344],
  "Kwun Tong": [114.226, 22.313],
  "Kwai Tsing": [114.13, 22.352],
  "Tsuen Wan": [114.114, 22.381],
  "Tuen Mun": [113.977, 22.391],
  "Yuen Long": [114.03, 22.445],
  "North": [114.145, 22.5],
  "Tai Po": [114.15, 22.45],
  "Sha Tin": [114.195, 22.39],
  "Sai Kung": [114.32, 22.398],
  "Islands": [113.95, 22.26],
};

export default function Base(props: BaseProps) {
  const { data, outlineData, depth = 1 } = props;
  const groupRef = useRef<Group>(null!);
  const camera = useThree((state) => state.camera);

  const projection = useMemo(() => {
    const coords = collectCoordinates(data);

    const minLng = Math.min(...coords.map((p) => p[0]));
    const maxLng = Math.max(...coords.map((p) => p[0]));
    const minLat = Math.min(...coords.map((p) => p[1]));
    const maxLat = Math.max(...coords.map((p) => p[1]));

    const centerLng = (minLng + maxLng) / 2;
    const centerLat = (minLat + maxLat) / 2;

    return geoMercator()
      .center([centerLng, centerLat])
      .scale(1500)
      .translate([0, 0]);
  }, [data]);

  const { regions, bbox, boundary } = useMemo(() => {
    const regions: {
      name: string;
      center: Vector3;
      points: Vector2[][];
    }[] = [];

    const bbox = new Box2();

    const toV2 = (coord: number[]) => {
      const [x, y] = projection(coord as [number, number])!;
      const projected = new Vector2(x, -y);
      bbox.expandByPoint(projected);
      return projected;
    };

    data.features.forEach((feature, index) => {
      const districtName = getDistrictName(feature, index);

      const centerCoord =
        labelPositions[districtName] ??
        (feature.properties as any)?.centroid ??
        (feature.properties as any)?.center ??
        getFeatureCenter(feature);

      const [x, y] = projection(centerCoord)!;

      const points = getFeatureRings(feature).map((ring) =>
        ring.map((coord) => toV2(coord))
      );

      regions.push({
        name: districtName,
        center: new Vector3(x, -y),
        points,
      });
    });

    let boundary: Shape[] = [];

    outlineData?.features.forEach((feature) => {
      const shapes = getFeatureRings(feature).map((ring) => {
        return new Shape(ring.map((coord) => toV2(coord)));
      });

      boundary = boundary.concat(shapes);
    });

    return {
      regions,
      bbox,
      boundary,
    };
  }, [data, outlineData, projection]);

  useLayoutEffect(() => {
    if (!groupRef.current) return;
    const tl = gsap.timeline();

    tl.to(camera.position, {
      x: 0,
      y: 7,
      z: 10,
      duration: 2.5,
      ease: "circ.out",
      onComplete: () => {
        useConfigStore.setState({ mapPlayComplete: true });
      },
    });

    tl.to(groupRef.current.position, { x: 1, y: 0, z: -1, duration: 1 }, 2.5);

    tl.to(
      groupRef.current.scale,
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 1,
        ease: "circ.out",
      },
      2.5
    );

    groupRef.current.traverse((obj) => {
      if (obj instanceof Mesh || obj instanceof LineSegments) {
        tl.to(obj.material, { opacity: 1, duration: 1, ease: "circ.out" }, 2.5);
      }
    });

    return () => {
      tl.kill();
    };
  }, [camera]);

  return (
    <Center top>
      <group
        castShadow
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[0.9, 0.9, 0.9]}
        position={[0, 0.2, 0]}
      >
        <group ref={groupRef} scale={[1, 1, 0]} position={[0, 0, -0.01]}>
          {regions.map((region, idx) => (
            <City
              key={region.name + idx}
              depth={depth}
              bbox={bbox}
              data={region}
            />
          ))}

          {outlineData && (
            <GeoTrail
              projection={projection}
              feature={outlineData.features[0]}
            />
          )}

          <Cones data={regions} />
          <Boundary data={boundary} />
        </group>
      </group>
    </Center>
  );
}

function City(props: {
  depth: number;
  bbox: Box2;
  data: {
    name: string;
    center: Vector3;
    points: Vector2[][];
  };
}) {
  const { bbox, data, depth } = props;
  const materialRef = useRef<ShaderMaterial>(null!);
  const groupRef = useRef<Group>(null!);
  const vector3 = useRef(new Vector3(1, 1, 1));

  const texture = useTexture(hkNormalMap);

  const [shape, shapeGeometry] = useMemo(() => {
    const shapes = data.points.map((e) => new Shape(e));
    const shapeGeometry = new ShapeGeometry(shapes);
    return [shapes, shapeGeometry];
  }, [data.points]);

  useFrame((_, delta) => {
    groupRef.current.scale.lerp(vector3.current, 0.1);
    materialRef.current.uniforms.time.value += delta / 3;
  });

  return (
    <object3D
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        vector3.current.setZ(1.5);
        
        useConfigStore.setState({
          selectedDistrict: data.name,
        });
        
        document.body.style.cursor = "pointer";
      }}
      
      onPointerOut={() => {
        vector3.current.setZ(1);
        
        useConfigStore.setState({
          selectedDistrict: "Hong Kong",
        });
        document.body.style.cursor = "auto";
      }}
    >
      <ShapeBox bbox={bbox} args={[shape, { depth, bevelEnabled: false }]}>
        <meshStandardMaterial
          transparent
          attach="material-0"
          color="#293b41"
          normalMap={texture}
          metalness={0.5}
          roughness={0.7}
          side={DoubleSide}
          opacity={0}
        />
        <ShiftMaterial
          transparent
          attach="material-1"
          ref={materialRef}
          opacity={0}
          depth={depth}
        />
      </ShapeBox>

      <lineSegments position={[0, 0, depth + 0.05]} raycast={() => null}>
        <edgesGeometry args={[shapeGeometry]} />
        <lineBasicMaterial transparent color="#ffffff" opacity={0} />
      </lineSegments>

      <Label
        center
        position={[data.center.x, data.center.y, depth + 0.2]}
        distanceFactor={10}
        zIndexRange={[100 - 1000]}
      >
        {data.name}
      </Label>
    </object3D>
  );
}