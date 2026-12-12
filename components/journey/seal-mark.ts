import * as T from "three";

// Both impressions come from the same intaglio as the underside of the Blender die.
export const sealPigment = "/journey/tu-vi-trien.webp";

export function proofTexture(proof: HTMLImageElement) {
  const texture = new T.Texture(proof);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
