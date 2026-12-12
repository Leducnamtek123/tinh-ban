import * as T from "three";

// The atlas and the writing choreography share these paper coordinates.
export const pageWidth = 1024;
export const pageHeight = 860;
export const unit = 3.46 / pageWidth;
export const sheetWidth = pageWidth * unit;
export const sheetHeight = pageHeight * unit;

export function scrollPaper(weave: T.Texture) {
  const tail = 0.47; // a final turn stays bound to the spindle
  const length = sheetWidth + tail;
  const geometry = new T.PlaneGeometry(length, sheetHeight, 256, 2);
  geometry.translate(tail / 2, 0, 0);
  const edge = { value: -sheetWidth / 2 };
  const radius = { value: 0.16 };
  const material = new T.MeshBasicMaterial({
    map: weave,
    side: T.DoubleSide,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.edge = edge;
    s.uniforms.coil = radius;
    s.vertexShader =
      "uniform float edge, coil; varying float turn;\n" + s.vertexShader;
    s.vertexShader = s.vertexShader.replace(
      "#include <begin_vertex>",
      `
      vec3 transformed = position;
      // A tightly wound sheet with finite thickness; the point of tangency
      // stays still in paper space while material pays out from the roller.
      float arc = max(position.x - edge, 0.0);
      float inner = sqrt(max(coil * coil - 2.0 * 0.0016 * arc, 0.0025));
      turn = 2.0 * arc / (coil + inner);
      transformed.x = min(position.x, edge) + inner * sin(turn);
      transformed.z = coil - inner * cos(turn);
    `,
    );
    s.fragmentShader = "varying float turn;\n" + s.fragmentShader;
    s.fragmentShader = s.fragmentShader.replace(
      "#include <map_fragment>",
      `
      vec4 texel = texture2D(map, vec2(min(vMapUv.x * ${(length / sheetWidth).toFixed(6)}, 0.998), vMapUv.y));
      float shade = 0.83 + 0.17 * cos(turn) + 0.12 * sin(turn);
      diffuseColor *= vec4(texel.rgb * shade, 1.0);
      if (!gl_FrontFacing) diffuseColor.rgb *= vec3(0.93, 0.865, 0.74);
    `,
    );
  };
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  function unroll(open: number) {
    edge.value = (open - 0.5) * sheetWidth;
    radius.value = Math.sqrt(
      0.057 ** 2 + 2 * 0.0016 * (tail + (1 - open) * sheetWidth),
    );
  }
  return { mesh, edge, radius, unroll };
}
