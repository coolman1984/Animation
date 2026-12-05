import { transitions, type Transition } from './presets';

const VERT = `
attribute vec2 quad;
varying vec2 v;
void main(){ v=quad*.5+.5; gl_Position=vec4(quad,0.,1.); }`;
const FRAG = `
precision mediump float;
uniform sampler2D outgoing,incoming;
uniform vec2 dir;
uniform float p;
uniform int effect;
varying vec2 v;
vec3 fetch(sampler2D image,vec2 uv){
 return texture2D(image,vec2(clamp(uv.x,0.,1.),1.-clamp(uv.y,0.,1.))).rgb;
}
vec3 motion(sampler2D image,vec2 uv,vec2 d){
 vec3 sum=vec3(0.);
 for(int i=0;i<7;i++)sum+=fetch(image,uv+d*(float(i)/6.-.5));
 return sum/7.;
}
float hash(vec2 q){return fract(sin(dot(q,vec2(13.147,27.531)))*4273.131);}
float noise(vec2 q){
 vec2 f=fract(q),u=f*f*(3.-2.*f),i=floor(q);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
float lum(vec3 rgb){return dot(rgb,vec3(.2126,.7152,.0722));}
void main(){
 vec3 a=fetch(outgoing,v), b=fetch(incoming,v), c=mix(a,b,p);
 float edge=sin(3.141592*p), ease=smoothstep(0.,1.,p);
 vec2 o=v-.5;
 if(effect==0){
   a=motion(outgoing,v+dir*p*.30,dir*edge*.25);
   b=motion(incoming,v-dir*(1.-p)*.32,dir*edge*.25);
   c=mix(a,b,smoothstep(.22,.78,p));
 } else if(effect==1 || effect==2){
   float s=effect==1 ? 1. : -1.;
   a=motion(outgoing,.5+o*(1.-s*.30*p),o*.36*edge);
   b=motion(incoming,.5+o*(1.+s*.32*(1.-p)),o*.36*edge);
   c=mix(a,b,smoothstep(.25,.75,p));
 } else if(effect==3){
   c=mix(mix(a,b,smoothstep(.37,.61,p)),vec3(1.,.90,.76),.70*pow(edge,6.));
 } else if(effect==4){
   float x=v.x+.33*(v.y-.5), center=mix(-.24,1.24,p);
   float strip=exp(-pow((x-center)/.135,2.));
   c=mix(b,a,smoothstep(center-.13,center+.12,x)) + vec3(.45,.70,1.)*strip*edge*.43;
 } else if(effect==5){
   vec2 d=dir*.026*edge*(hash(vec2(floor(v.y*24.),floor(p*8.)))*2.-1.);
   c=mix(fetch(outgoing,v-d),fetch(incoming,v+d),step(.48,p));
   c.r=mix(c.r,fetch(incoming,v+d*1.7).r,edge*.57);
   c.b=mix(c.b,fetch(outgoing,v-d*1.7).b,edge*.57);
 } else if(effect==6){
   float t=1.56*edge;
   mat2 r=mat2(cos(t),sin(t),-sin(t),cos(t));
   vec2 uv=.5+(r*o)*(1.-.32*edge);
   c=mix(motion(outgoing,uv,vec2(-o.y,o.x)*.28*edge),motion(incoming,uv,vec2(o.y,-o.x)*.28*edge),ease);
 } else if(effect==7){
   c=mix(a,b,smoothstep(1.08-p*1.27,1.22-p*1.27,lum(b)));
 } else if(effect==8){
   float ink=length(o*vec2(.88,1.12))+.31*noise(v*7.)+.10*noise(v*17.);
   c=mix(b,a,smoothstep(p*.94-.06,p*.94+.04,ink));
 } else if(effect==9){
   vec2 drift=vec2(sin(37.*p),sin(49.*p))*.018*(1.-p);
   c=p<.29 ? a : fetch(incoming,.5+o*(1.-edge*.06)+drift);
 } else if(effect==10){
   float d=length(o*vec2(.68,1.));
   c=mix(motion(incoming,.5+o*(1.+.30*(1.-p)),o*.08*edge),a,smoothstep(.65*p-.027,.65*p+.020,d));
 } else if(effect==11){
   c=mix(b,a,smoothstep(.52*p-.01,.52*p+.01,abs(v.x-.5)));
 } else if(effect==12){
   c=mix(fetch(outgoing,.5+o*(1.-.21*p)),fetch(incoming,.5+o*(1.+.21*(1.-p))),ease);
 }
 if(p<=0.)c=a;
 if(p>=1.)c=b;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

const modes=Object.keys(transitions);

export function shaderPlayer(canvas: HTMLCanvasElement, a: TexImageSource, b: TexImageSource) {
  const gl=canvas.getContext('webgl',{alpha:false,preserveDrawingBuffer:true});
  if (!gl) return null;
  function compile(kind:number,source:string) {
    const sh=gl!.createShader(kind)!;
    gl!.shaderSource(sh,source);
    gl!.compileShader(sh);
    if(!gl!.getShaderParameter(sh,gl!.COMPILE_STATUS))throw new Error(gl!.getShaderInfoLog(sh)||'FX shader compile failed');
    return sh;
  }
  const vert=compile(gl.VERTEX_SHADER,VERT), frag=compile(gl.FRAGMENT_SHADER,FRAG);
  const program=gl.createProgram()!;
  gl.attachShader(program,vert);
  gl.attachShader(program,frag);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'FX shader link failed');
  gl.useProgram(program);
  const vertices=gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'quad');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const images=[a,b].map((source,i)=>{
    const tex=gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for (const f of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.uniform1i(gl.getUniformLocation(program,i?'incoming':'outgoing'),i);
    return tex;
  });
  const time=gl.getUniformLocation(program,'p'),direction=gl.getUniformLocation(program,'dir'),effect=gl.getUniformLocation(program,'effect');
  return {
    draw(name:Transition,p:number,d:[number,number]){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(time,p);
      gl.uniform2f(direction,...d);
      gl.uniform1i(effect,modes.indexOf(name));
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
    dispose(){
      for(const t of images)gl.deleteTexture(t);
      gl.deleteBuffer(vertices);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    },
  };
}
