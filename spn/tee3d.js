/* Mastercard BBQ tee: Corinna's maglietta-3d.html, drawn straight in the page */
(function(){'use strict';
const fig=document.getElementById('tee3d'),canvas=fig.querySelector('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true});
if(!gl){canvas.hidden=true;return}
const {sin,cos,min,max}=Math;
window.__geo3("tee",function(g){
const program=gl.createProgram();
function shader(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)}
shader(gl.VERTEX_SHADER,`
attribute vec3 p,n;attribute vec2 data;
uniform vec2 scale,rot;
varying vec3 N,P;varying vec2 D;
vec3 transform(vec3 v){float z=rot.x*v.z-rot.y*v.x;
return vec3(rot.x*v.x+rot.y*v.z,.9982*v.y-.06*z,.06*v.y+.9982*z);}
void main(){P=p;D=data;N=transform(normalize(n));vec3 pos=transform(p);gl_Position=vec4(pos.xy*scale+vec2(0.,.068),-pos.z*.35,1.);}
`);
shader(gl.FRAGMENT_SHADER,`
precision highp float;
varying vec3 N,P;varying vec2 D;
uniform sampler2D logo;uniform float branded;
float line(float x,float w){return exp(-x*x/(w*w));}
void main(){
vec3 n=normalize(N);
float light=.71+.22*dot(n,normalize(vec3(-.6,.85,.66)))+.14*max(0.,dot(n,normalize(vec3(.92,.56,.14))))+.115*pow(1.-abs(n.z),3.);
float ao=D.x;

float f=D.y;
float hem=P.y+1.79-.025*pow(abs(P.x),2.)-.014*sin(7.*P.x+sign(P.z))-.013*sin(4.*P.x-1.);
float seam=0.;
if(f>3.01){hem=(4.-f)*1.25;seam+=line(f-3.025,.006);}
if(P.y< -1.5||f>3.1)seam+=.51*line(hem-.076,.005)+.48*line(hem-.094,.005)+.32*line(hem-.085,.022);
if(f>1.99&&f<2.01)ao*=.98+.014*sin(atan(P.x,P.z)*166.);
if(abs(P.x)>.66&&P.y<.24)seam+=.6*line(P.z,.005);
ao*=1.-.14*seam;
vec3 cotton=vec3(33.,33.,33.)/255.;
float face=P.z>0.?1.:-1.;
vec2 uv=vec2(.5-.25*face+clamp(P.x*face*.288,-.247,.247),clamp(.5-P.y*.288,.003,.997));
vec4 ink=texture2D(logo,uv);if(branded>0.&&abs(P.z)>.22&&all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){
cotton=mix(cotton,ink.rgb,ink.a);}
float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
if(f< -4.){
 float shade=(.005+.066*D.x)*(.75+.25*abs(n.y));
 gl_FragColor=vec4(vec3(.95,.97,1.)*shade+grain*.004,1.);
 return;
}
gl_FragColor=vec4(cotton*pow(max(light,.05),1.65-min(1.,cotton.r*1.2))*ao+grain*.017+vec3(.21,.21,.25)*pow(1.-abs(n.z),2.2)*(.55+.45*n.y),1.);
}`);
gl.linkProgram(program);gl.useProgram(program);
function attr(name,data,size){let l=gl.getAttribLocation(program,name);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,0,0)}
attr('p',g.p,3);attr('n',g.n,3);attr('data',g.d,2);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.f,gl.STATIC_DRAW);
gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
const uniform=k=>gl.getUniformLocation(program,k);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
for(let axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
// Stampe originali fronte e retro
const logoURL='spn/tee-print.webp';
if(logoURL){let img=new Image();img.onload=()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.uniform1f(uniform('branded'),1);draw();fig.classList.add('on3')};img.src=logoURL}
let angle=0,auto=false,drag=null,frame=0,last=0;
function draw(){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(uniform('rot'),cos(angle),sin(angle));gl.drawElements(gl.TRIANGLES,g.f.length,gl.UNSIGNED_SHORT,0)}
function resize(){let d=min(devicePixelRatio,2),w=canvas.width=canvas.clientWidth*d,h=canvas.height=canvas.clientHeight*d,s=min(.482*w,.406*h);gl.viewport(0,0,w,h);gl.uniform2f(uniform('scale'),s/w,s/h);draw()}
addEventListener('resize',resize);resize();
// turns by itself while in view, stops while handled, then starts again
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let seen=false,wait=0;
function stop(){auto=false;cancelAnimationFrame(frame);clearTimeout(wait)}
function rotate(t){if(fig.classList.contains('on3'))angle+=min(50,t-last)*.00057;last=t;draw();frame=requestAnimationFrame(rotate)}
function start(){if(still||auto||!seen||drag!==null)return;auto=true;last=performance.now();frame=requestAnimationFrame(rotate)}
function later(){clearTimeout(wait);wait=setTimeout(start,500)}
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;seen?start():stop()},{threshold:.15}).observe(canvas);
canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);drag=e.clientX};
canvas.onpointermove=e=>{if(drag===null)return;angle+=(e.clientX-drag)*5/min(canvas.clientWidth,canvas.clientHeight);drag=e.clientX;draw()};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{if(drag!==null){drag=null;later()}};
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){stop();angle+=e.key==='ArrowRight'?.14:-.14;draw();later();e.preventDefault()}};
});
})();
