import * as T from "three";
import { waterline } from "./river-course";

export function riverWater(painting: T.Texture) {
  const uniforms = {
    surface: { value: painting },
    aspect: { value: 1 },
    imageAspect: { value: 1.78 },
    progress: { value: 0 },
    exposure: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 world; varying vec4 clip;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=clip;}
    `,
    fragmentShader: `
      uniform sampler2D surface; uniform float progress,exposure,aspect,imageAspect;
      varying vec3 world; varying vec4 clip;
      void main(){
        vec2 screen=clip.xy/clip.w*.5+.5;
        float d=length(world.xz-cameraPosition.xz);
        float wave=sin(world.z*12.+1.3*sin(world.x*3.)+progress*18.);
        float finer=sin(world.x*4.1+world.z*28.-progress*27.);
        vec2 uv=(screen-.5)*vec2(min(1.,aspect/imageAspect),min(1.,imageAspect/aspect))+.5;
        uv.x+=.0021*wave+.0007*finer;
        uv.y=clamp(.065+.32*screen.y+.005*wave,.02,.42);
        vec3 painted=texture2D(surface,uv).rgb;
        vec3 water=mix(vec3(.055,.116,.104),painted,.34);
        float glint=pow(max(0.,wave*.62+finer*.38),8.)*(.028+.055*smoothstep(-1.,3.,world.x));
        water+=glint*vec3(.77,.55,.22);
        gl_FragColor=vec4(water,(1.-smoothstep(13.,70.,d))*exposure*.96);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(132, 138), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, waterline - 0.012, -18);
  mesh.renderOrder = -2;
  // Put the painted horizon at a fixed bearing. Panning toward the landing
  // or tilting down to the paper now shifts the skyline with the lens.
  const skyMaterial = new T.ShaderMaterial({
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: { painting: { value: painting }, exposure: { value: 0 } },
    vertexShader: `varying vec3 ray;void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 ray;uniform sampler2D painting;uniform float exposure;
      void main(){vec3 d=normalize(ray);float u=.48+atan(d.x,-d.z)/2.62;
        vec2 uv=vec2(1.-abs(mod(u,2.)-1.),.385+asin(clamp(d.y,-1.,1.))/1.12);
        gl_FragColor=vec4(texture2D(painting,clamp(uv,.002,.998)).rgb*.87,exposure);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new T.Mesh(new T.SphereGeometry(90, 48, 24), skyMaterial);
  sky.renderOrder = -4;
  sky.frustumCulled = false;
  return {
    mesh,
    sky,
    pose(p: number, aspect: number, eye: T.Vector3) {
      sky.position.copy(eye);
      skyMaterial.uniforms.exposure.value = T.MathUtils.smoothstep(
        p,
        0.144,
        0.235,
      );
      sky.visible = p > 0.144;
      if (painting.image instanceof HTMLImageElement && painting.image.height)
        uniforms.imageAspect.value =
          painting.image.width / painting.image.height;
      uniforms.progress.value = p;
      uniforms.aspect.value = aspect;
      uniforms.exposure.value = T.MathUtils.smoothstep(p, 0.14, 0.23);
      mesh.visible = uniforms.exposure.value > 0.001;
    },
  };
}
