import * as THREE from 'three';
import type { GLTFParser, GLTFLoaderPlugin } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface GpuInstancingExtensionDef {
  attributes?: {
    TRANSLATION?: number;
    ROTATION?: number;
    SCALE?: number;
  };
}

/**
 * Custom GLTFLoader plugin implementing the Khronos `EXT_mesh_gpu_instancing` spec.
 * Required by `turq-quantum-vault.glb` for its instanced ML-DSA-65 contact pins and SMD arrays.
 */
export class GLTFMeshGpuInstancingPlugin implements GLTFLoaderPlugin {
  public readonly name = 'EXT_mesh_gpu_instancing';
  private readonly parser: GLTFParser;

  constructor(parser: GLTFParser) {
    this.parser = parser;
  }

  public createNodeMesh(
    nodeIndex: number,
  ): Promise<THREE.Group | THREE.Mesh | THREE.SkinnedMesh> | null {
    const json = this.parser.json;
    const nodeDef = json.nodes?.[nodeIndex];
    const extDef: GpuInstancingExtensionDef | undefined =
      nodeDef?.extensions?.[this.name];

    if (!extDef?.attributes || nodeDef.mesh === undefined) {
      return null;
    }

    const attrs = extDef.attributes;
    const pending: Array<Promise<THREE.BufferAttribute | THREE.InterleavedBufferAttribute | null>> = [
      attrs.TRANSLATION !== undefined
        ? this.parser.getDependency('accessor', attrs.TRANSLATION)
        : Promise.resolve(null),
      attrs.ROTATION !== undefined
        ? this.parser.getDependency('accessor', attrs.ROTATION)
        : Promise.resolve(null),
      attrs.SCALE !== undefined
        ? this.parser.getDependency('accessor', attrs.SCALE)
        : Promise.resolve(null),
    ];

    return Promise.all([
      this.parser.getDependency('mesh', nodeDef.mesh) as Promise<
        THREE.Group | THREE.Mesh | THREE.SkinnedMesh
      >,
      ...pending,
    ]).then(([meshObj, translationAttr, rotationAttr, scaleAttr]) => {
      const count =
        translationAttr?.count ?? rotationAttr?.count ?? scaleAttr?.count ?? 0;

      if (count === 0) {
        return meshObj;
      }

      const convertMesh = (sourceMesh: THREE.Mesh): THREE.InstancedMesh => {
        const instanced = new THREE.InstancedMesh(
          sourceMesh.geometry,
          sourceMesh.material,
          count,
        );
        instanced.name = sourceMesh.name;
        instanced.castShadow = sourceMesh.castShadow;
        instanced.receiveShadow = sourceMesh.receiveShadow;

        const pos = new THREE.Vector3();
        const quat = new THREE.Quaternion();
        const scl = new THREE.Vector3();
        const mat = new THREE.Matrix4();

        for (let i = 0; i < count; i++) {
          if (translationAttr) {
            pos.fromBufferAttribute(translationAttr, i);
          } else {
            pos.set(0, 0, 0);
          }

          if (rotationAttr) {
            quat.fromBufferAttribute(rotationAttr, i);
          } else {
            quat.identity();
          }

          if (scaleAttr) {
            scl.fromBufferAttribute(scaleAttr, i);
          } else {
            scl.set(1, 1, 1);
          }

          mat.compose(pos, quat, scl);
          instanced.setMatrixAt(i, mat);
        }

        instanced.instanceMatrix.needsUpdate = true;
        return instanced;
      };

      if ((meshObj as THREE.Mesh).isMesh) {
        return convertMesh(meshObj as THREE.Mesh);
      }

      const group = new THREE.Group();
      group.name = meshObj.name;
      meshObj.children.forEach((child) => {
        if ((child as THREE.Mesh).isMesh) {
          group.add(convertMesh(child as THREE.Mesh));
        } else {
          group.add(child.clone());
        }
      });
      return group;
    });
  }
}
