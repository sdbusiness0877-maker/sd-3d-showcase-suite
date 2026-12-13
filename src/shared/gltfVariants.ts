import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface KHRVariantsExtension {
  variants?: Array<{ name?: string }>;
}

interface KHRMeshMappings {
  mappings?: Array<{
    variants?: number[];
    material: number;
  }>;
}

/**
 * Extracts KHR_materials_variants variant names from a parsed GLTF.
 */
export function extractGltfVariants(gltf: GLTF): string[] {
  const rootExt = gltf.userData?.gltfExtensions?.KHR_materials_variants as KHRVariantsExtension | undefined;
  const jsonExt = gltf.parser?.json?.extensions?.KHR_materials_variants as KHRVariantsExtension | undefined;
  const raw = rootExt?.variants ?? jsonExt?.variants ?? [];
  return raw.map((v, idx) => v.name || `Variant ${idx + 1}`);
}

/**
 * Switches all meshes inside a GLTF scene to the given KHR_materials_variants index.
 */
export async function applyGltfVariant(gltf: GLTF, variantIndex: number | null): Promise<void> {
  const pending: Promise<void>[] = [];

  gltf.scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    if (mesh.userData.originalMaterial === undefined) {
      mesh.userData.originalMaterial = mesh.material;
    }

    if (variantIndex === null) {
      mesh.material = mesh.userData.originalMaterial as THREE.Material | THREE.Material[];
      return;
    }

    const ext = mesh.userData?.gltfExtensions?.KHR_materials_variants as KHRMeshMappings | undefined;
    const mapping = ext?.mappings?.find((m) => Array.isArray(m.variants) && m.variants.includes(variantIndex));
    if (!mapping) {
      mesh.material = mesh.userData.originalMaterial as THREE.Material | THREE.Material[];
      return;
    }

    pending.push(
      gltf.parser.getDependency('material', mapping.material).then((mat: THREE.Material) => {
        mesh.material = mat;
        // Ensure skinning / morph / vertex color defines match Three r175 GLTFLoader rules
        (gltf.parser as unknown as { assignFinalMaterial: (m: THREE.Mesh) => void }).assignFinalMaterial(mesh);
      })
    );
  });

  await Promise.all(pending);
}

/**
 * Normalizes scale and positions an imported GLTF root cleanly on a pedestal or floor.
 */
export function fitModelToStage(
  root: THREE.Object3D,
  targetMaxDim: number,
  floorY = 0
): { size: THREE.Vector3; center: THREE.Vector3 } {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetMaxDim / maxDim;
  root.scale.multiplyScalar(scale);

  root.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledCenter = scaledBox.getCenter(new THREE.Vector3());

  root.position.x -= scaledCenter.x;
  root.position.z -= scaledCenter.z;
  root.position.y -= scaledBox.min.y - floorY;
  root.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(root);
  return {
    size: finalBox.getSize(new THREE.Vector3()),
    center: finalBox.getCenter(new THREE.Vector3()),
  };
}
