import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// The instrument stands on this terrace. Its horizon has a fixed bearing,
// while the paving, balustrade and plinth move independently under the lens.
export function observatory(skyline: T.Texture, slate: T.Texture) {
  const terrace = new T.Group();
  terrace.name = "Đài quan tinh";
  slate.wrapS = slate.wrapT = T.RepeatWrapping;
  const stone = new T.MeshStandardMaterial({ map: slate, color: 0x96aaa3, roughness: .81 });
  const edge = new T.MeshStandardMaterial({ map: slate, color: 0x7b8f89, roughness: .76 });
  const bronze = new T.MeshStandardMaterial({ color: 0x9e8151, metalness: .57, roughness: .47 });
  const joints = new T.MeshStandardMaterial({color: 0x343e3b, roughness: .93});
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  function add(mat: T.Material, geom: T.BufferGeometry) {
    const pieces = batches.get(mat);
    if (pieces) pieces.push(geom);
    else batches.set(mat, [geom]);
  }
  function block(mat: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    add(mat, new T.BoxGeometry(w, h, d).translate(x,y,z));
  }
  type Profile = [number,number][];
  function turned(mat: T.Material, x: number, z: number, profile: Profile, divisions: number) {
    add(mat, new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)), divisions).translate(x,0,z));
  }
  const floor = -1.668;
  block(joints, 0, floor-.23, 1.0, 16.08, .43, 12.92);
  for (let row=0; row<8; row++) {
    const z=-5.42+.80+row*1.6;
    for (let col=-4; col<=4; col++) {
      const x=col*2.18+(row%2)*1.09;
      if (Math.abs(x)>8.5) continue;
      const tile = new T.BoxGeometry(2.17,.09,1.59).translate(x,floor-.045,z);
      const uv=tile.getAttribute("uv");
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*1.35+.27*col,uv.getY(i)+.39*row);
      add(stone,tile);
    }
  }
  turned(edge,0,0,[[.001,floor],[1.53,floor],[1.55,floor+.035],[1.51,floor+.072],[1.35,floor+.095],[1.32,floor+.163],[1.38,floor+.190],[1.39,floor+.225],[1.35,floor+.253],[1.20,-1.366],[.001,-1.366]],112);
  turned(bronze,0,0,[[1.335,-1.505],[1.346,-1.5],[1.346,-1.488],[1.335,-1.483]],112);
  // A gap west of the instrument stays open along the flight to the water.
  for (const [lo,hi] of [[-8,-4.5],[-.45,7.95]]) {
    const n=Math.ceil((hi-lo)/2.2);
    for (let j=0;j<=n;j++) {
      const x=lo+(hi-lo)*j/n,z=-4.68;
      block(edge,x,floor+.1,z,.38,.2,.38);
      block(edge,x,floor+.38,z,.234,.54,.234);
      turned(stone,x,z,[[.19,floor+.64],[.208,floor+.69],[.141,floor+.73],[.128,floor+.76],[.155,floor+.8],[.166,floor+.84],[.142,floor+.89],[.082,floor+.94],[.008,floor+.982]],16);
      if (j===n) continue;
      const stride=(hi-lo)/n,cx=x+stride/2;
      block(edge,cx,floor+.57,z,stride,.108,.216);
      block(edge,cx,floor+.18,z,stride,.115,.15);
      for (let k=1;k<=4;k++) {
        const xx=x+stride*k/5;
        turned(stone,xx,z,[[.069,floor+.22],[.09,floor+.25],[.064,floor+.31],[.044,floor+.37],[.071,floor+.43],[.082,floor+.49],[.062,floor+.53]],12);
      }
    }
  }
  for (const [material, pieces] of batches) {
    const solid = new T.Mesh(mergeGeometries(pieces),material);
    solid.castShadow = solid.receiveShadow = true;
    terrace.add(solid);
    pieces.forEach(g=>g.dispose());
  }
  const horizon = new T.ShaderMaterial({
    uniforms: { vista:{value:skyline}, weight:{value:1} },
    transparent:true, depthWrite:false, side:T.BackSide,
    vertexShader:`varying vec3 bearing;
      void main() {bearing=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 bearing; uniform sampler2D vista; uniform float weight;
      void main() {
        vec3 d=normalize(bearing);
        float u=.535+atan(d.x,-d.z)*.31;
        vec2 uv=vec2(1.-abs(mod(u,2.)-1.),clamp(.62+.91*asin(clamp(d.y,-1.,1.)),.33,.992));
        vec3 sky=texture2D(vista,uv).rgb;
        gl_FragColor=vec4(sky*.88,weight);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(88,48,24),horizon);
  dome.frustumCulled=false;
  dome.renderOrder=-5;
  return { terrace,dome, pose(p:number,eye:T.Vector3) {
    terrace.visible=p<.241;
    dome.position.copy(eye);
    horizon.uniforms.weight.value=1-T.MathUtils.smoothstep(p,.155,.233);
    dome.visible=p<.233;
  }};
}

