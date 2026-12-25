import * as T from "three";
export function lens(renderer: T.WebGLRenderer) {
  const rt = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
  });
  const quad = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    frame: { value: rt.texture },
    depth: { value: rt.depthTexture },
    focus: { value: 7 },
    pixel: { value: new T.Vector2() },
    amount: { value: 1 },
  };
  const mat = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 uniform sampler2D frame,depth;
 uniform float focus,amount;
 uniform vec2 pixel;
 varying vec2 v;
 void main(){
 float z=10./(100.-texture2D(depth,v).r*99.9);
 float radius=amount*min(6.,max(0.,abs(z-focus)-.46)*2.3);
 vec3 col=texture2D(frame,v).rgb;
 if(radius>.28){
 vec2 dir=vec2(1.,0.);
 for(int i=0;i<12;i++){
 dir=mat2(-.737,.675,-.675,-.737)*dir;
 col+=texture2D(frame,v+pixel*radius*sqrt((float(i)+1.)/12.)*dir).rgb;
 }
 col/=13.;
 }
 col*=1.18-.67*dot(v-.5,v-.5);
 col=col/(1.+.69*col);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=.027*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
 }`,
  });
  quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
  return (scene: T.Scene, cam: T.Camera, focus: number, amount: number) => {
    const { width, height } = renderer.domElement;
    rt.setSize(width, height);
    uniforms.pixel.value.set(1 / width, 1 / height);
    uniforms.focus.value = focus;
    uniforms.amount.value = amount;
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.autoClear = false;
    renderer.render(quad, eye);
    renderer.autoClear = true;
  };
}
