import * as T from "three";
import { waterline } from "./river-course";

// A shallow reflection pass reuses the actual hull. Each reflected primitive
// inherits the boat transform, including its heading on a return scroll.
export function reflectHull(boat: T.Group) {
  const geometry: T.Mesh[] = [];
  boat.traverse((node) => {
    if (node instanceof T.Mesh) geometry.push(node);
  });
  const phase = { value: 0 };
  const wash = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: { level: { value: waterline }, phase },
    vertexShader: `uniform float level; varying float depth;
    void main(){vec4 w=modelMatrix*vec4(position,1.);depth=w.y-level;w.y=level-depth;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float phase; varying float depth;
    void main(){if(depth<0.)discard;float streak=.5+.5*sin(gl_FragCoord.y*.52+phase*15.+sin(gl_FragCoord.x*.08));
    gl_FragColor=vec4(.075,.061,.036,.24*(1.-smoothstep(0.,.65,depth))*(.4+.6*streak));
    #include <colorspace_fragment>
    }`,
  });
  for (const o of geometry) {
    const reflection = new T.Mesh(o.geometry, wash);
    reflection.renderOrder = -1;
    reflection.frustumCulled = false;
    reflection.userData.reflection = true;
    o.add(reflection);
  }
  return (distance: number) => {
    phase.value = distance;
  };
}
