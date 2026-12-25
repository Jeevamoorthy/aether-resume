import * as T from "three";
export function voyage() {
  const scene = new T.Scene(),
    clock = { value: 0 };
  const sea = new T.Mesh(
    new T.PlaneGeometry(175, 175, 220, 220),
    new T.ShaderMaterial({
      uniforms: { time: clock },
      vertexShader: `
 uniform float time;
 varying vec3 pos;
 void main(){
 vec2 p=position.xy;
 float z=p.y-time*3.;
 float height=.16*sin(z*1.5+p.x)+.19*sin(.63*z-.56*p.x)+.06*cos(3.*z-p.x*2.);
 pos=vec3(p.x,height,-p.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
      fragmentShader: `
 varying vec3 pos;
 uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float ripple(vec2 p){return noise(p*vec2(2.,6.)+time*.4)+.5*noise(p*vec2(7.,13.)-time*.32)+.17*noise(p*vec2(17.,41.));}
 void main(){
 vec2 p=pos.xz-vec2(0.,time*3.);
 float f=ripple(p);
 vec3 norm=normalize(cross(dFdx(pos),dFdy(pos)));
 norm=normalize(norm+vec3(f-ripple(p+vec2(.04,0)),0.,f-ripple(p+vec2(0,.04)))*.76);
 vec3 ray=normalize(pos-cameraPosition),ref=reflect(ray,norm);
 float fre=pow(1.-max(0.,dot(-ray,norm)),3.);
 vec3 sun=normalize(vec3(.19,.24,-1.));
 float glint=max(dot(ref,sun),0.);
 vec3 c=mix(vec3(.007,.056,.07),vec3(.36,.49,.54),fre*.84);
 c+=vec3(1.,.56,.25)*(.4*pow(glint,9.)+3.*pow(glint,220.));
 c+=.32*exp(-13.*abs(abs(p.x)-1.35-.23*pos.z))*smoothstep(-.5,1.,pos.z)*exp(-.62*max(pos.z,0.))*f;
 c*=1.-.65*exp(-dot(pos.xz,pos.xz)*.86);
 gl_FragColor=vec4(mix(c,vec3(.84,.6,.39),smoothstep(10.,88.,length(pos))),1.);
 }`,
    }),
  );
  sea.frustumCulled = false;
  scene.add(sea);
  const sky = new T.Mesh(
    new T.SphereGeometry(85, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader: `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 p;void main(){vec3 v=normalize(p);vec3 sun=normalize(vec3(.19,.24,-1.));float f=max(dot(sun,v),0.);gl_FragColor=vec4(mix(vec3(.94,.6,.36),vec3(.11,.23,.32),smoothstep(0.,.53,v.y))+vec3(1.,.7,.3)*(pow(f,90.)+4.*smoothstep(.9996,.9999,f)),1.);}`,
    }),
  );
  scene.add(sky);
  const craft = new T.Group();
  scene.add(craft);
  function fold(color: number, ...points: number[]) {
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geom.computeVertexNormals();
    craft.add(
      new T.Mesh(
        geom,
        new T.MeshStandardMaterial({
          color,
          side: T.DoubleSide,
          flatShading: true,
        }),
      ),
    );
  }
  for (const k of [-1, 1]) {
    const bow = [1.68 * k, 0.72, 0],
      base = [0.94 * k, -0.32, 0];
    for (const side of [-1, 1]) {
      const rim = [0, 0.32, side * 0.64],
        foot = [0, -0.32, side * 0.36];
      fold(k === 1 ? 0xf1e6cc : 0xfff7e3, ...bow, ...rim, ...base);
      fold(0xd6c7ae, ...base, ...foot, ...rim);
      fold(
        side === 1 ? 0xff6321 : 0xff7839,
        0,
        1.26,
        0,
        0.92 * k,
        0.12,
        0,
        0,
        0.12,
        side * 0.44,
      );
      fold(0xfff2d6, ...rim, ...bow, 0, 0.24, side * 0.5);
    }
  }
  const sun = new T.DirectionalLight(0xffdeb7, 2.65);
  sun.position.set(4, 5, -6);
  scene.add(sun, new T.HemisphereLight(0xfffafa, 0x394455, 1.65));
  return {
    scene,
    update(cam: T.PerspectiveCamera, t: number, frame: number, stage: number) {
      clock.value = t;
      const swell = (x: number, z: number) => {
        const p = -z - t * 3;
        return (
          0.16 * Math.sin(p * 1.5 + x) +
          0.19 * Math.sin(0.63 * p - 0.56 * x) +
          0.06 * Math.cos(3 * p - x * 2)
        );
      };
      const y = swell(0, 0) * 0.75 + 0.11;
      craft.position.y = y;
      craft.rotation.set(
        (swell(0, -0.5) - swell(0, 0.5)) * 0.7,
        0.25 * Math.sin(t * 0.62),
        (swell(1, 0) - swell(-1, 0)) * 0.45,
      );
      const d = (7.6 + 0.85 * Math.cos(t * 0.9)) * frame,
        a = 0.71 * Math.sin(t * 0.52) + 0.18;
      cam.position.set(
        d * Math.sin(a),
        y + d * (0.23 + 0.13 * Math.sin(t * 0.73)),
        d * Math.cos(a),
      );
      cam.lookAt(0, y + 0.33, 0);
      cam.rotateZ(-0.1 * Math.sin(t * 1.2));
      return cam.position.distanceTo(craft.position);
    },
  };
}
