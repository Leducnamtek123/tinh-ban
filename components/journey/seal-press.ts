import * as T from "three";
import { deskContact, chartContact, besideChart } from "./seal-layout";
import { proofTexture } from "./seal-mark";

const radius = 0.84,
  scale = 0.14;
const rest = deskContact.clone().add(new T.Vector3(-0.55, -0.009, -0.29));
const ease = T.MathUtils.smootherstep;
export function sealPress(stone: T.Group, paper: T.Texture, proof: HTMLImageElement) {
  const group = new T.Group();
  const sheet = new T.Mesh(
    new T.BoxGeometry(0.99, 0.015, 0.68),
    new T.MeshStandardMaterial({ map: paper, roughness: 0.92 }),
  );
  sheet.position.copy(deskContact);
  sheet.position.y -= 0.009;
  sheet.rotation.y = -0.11;
  sheet.receiveShadow = true;
  const matrix = proofTexture(proof);
  const ink = new T.Mesh(
    new T.PlaneGeometry(2 * radius * scale, 2 * radius * scale),
    new T.MeshBasicMaterial({
      map: matrix,
      transparent: true,
      depthWrite: false,
    }),
  );
  ink.rotation.x = -Math.PI / 2;
  ink.position.copy(deskContact);
  // The lowest point of the Blender mesh is 0.015 units above its origin.
  stone.position.y = -0.015 * scale;
  stone.scale.setScalar(scale);
  const hand = new T.Group();
  hand.add(stone);
  // The penumbra follows the die over both writing surfaces, broadening as it lifts.
  const shade = new T.Mesh(new T.PlaneGeometry(1,1), new T.ShaderMaterial({
    transparent:true, depthWrite:false, uniforms:{ density:{value:0} },
    vertexShader: `varying vec2 point; void main(){point=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 point; uniform float density;
      void main(){float a=1.-smoothstep(.32,1.,length(point));gl_FragColor=vec4(.075,.051,.035,a*density);
        #include <colorspace_fragment>
      }`,
  }));
  shade.rotation.x = -Math.PI / 2;
  shade.renderOrder = 3;
  group.add(sheet, ink, shade, hand);
  return {
    group,
    pose(p: number) {
      const arrive = ease(p, 0.458, 0.512),
        lift = ease(p, 0.522, 0.574);
      const carry = ease(p, 0.908, 0.948),
        land = ease(p, 0.948, 0.964275),
        leave = ease(p, 0.969, 0.996);
      hand.position
        .copy(rest)
        .lerp(deskContact, arrive)
        .lerp(besideChart, lift);
      hand.position.y +=
        0.29 * Math.sin(Math.PI * arrive) + 0.34 * Math.sin(Math.PI * lift);
      if (carry > 0) {
        hand.position.lerp(chartContact, carry);
        hand.position.y +=
          0.31 * carry * (1 - land) + 0.2 * Math.sin(Math.PI * carry);
        hand.position.lerp(besideChart, leave);
        hand.position.y += 0.35 * Math.sin(Math.PI * leave);
      }
      hand.rotation.z =
        0.24 * Math.sin(Math.PI * arrive) -
        0.18 * Math.sin(Math.PI * lift) +
        0.17 * Math.sin(Math.PI * carry) -
        0.21 * Math.sin(Math.PI * leave);
      hand.rotation.y =
        0.32 * (1 - arrive) + 0.56 * lift * (1 - carry) + 0.56 * leave;
      const surface = T.MathUtils.lerp(rest.y, deskContact.y, arrive)
        + (besideChart.y - deskContact.y) * lift
        + (chartContact.y - besideChart.y) * carry * (1 - leave);
      const gap = Math.max(0, hand.position.y - surface);
      shade.position.set(hand.position.x + gap * .42, surface + .001, hand.position.z - gap * .28);
      shade.scale.set(.32 + .66 * gap, .30 + .59 * gap, 1);
      shade.material.uniforms.density.value = .46 / (1 + gap * 5.5);
      ink.visible = p >= 0.512;
    },
  };
}
