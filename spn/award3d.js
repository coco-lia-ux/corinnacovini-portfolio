/* The award: Corinna's own 3D model, drawn straight in the page */
(function(){"use strict";
const parts = [[0, 6162, 73944, 6162, 147888, 34080, 0], [216048, 161, 217980, 161, 219912, 480, 1], [220872, 1280, 236232, 1280, 251592, 6720, 2], [265032, 161, 266964, 161, 268896, 480, 2]]; // [positions, count, normals, count, triangles, count, material] in award.bin
const fig = document.getElementById("award3d"), canvas = fig.querySelector("canvas");
fetch("spn/award.bin").then(r=>r.arrayBuffer()).then(setup).catch(error=>{ console.error(error); fig.classList.add("off"); });

function setup(bin) {
  const gl = canvas.getContext("webgl", {antialias:true, alpha:false});
  if (!gl) throw new Error("WebGL unavailable");

  const vertex = `
    attribute vec3 position;
    attribute vec3 normal;
    uniform mat4 viewProjection;
    uniform mediump int mode;
    varying vec3 world;
    varying vec3 surfaceNormal;
    void main() {
      world = position;
      surfaceNormal = normal;
      if (mode == 3) {
        world.y = .190 - world.y;
        surfaceNormal.y = -surfaceNormal.y;
      }
      gl_Position = viewProjection * vec4(world,1.);
    }`;

  const fragment = `
    precision highp float;
    uniform vec3 eye;
    uniform vec3 blue;
    uniform sampler2D printTexture;
    uniform bool printReady;
    uniform mediump int mode;
    varying vec3 world;
    varying vec3 surfaceNormal;

    float boxLight(vec3 d, vec3 direction, vec2 size, float angle, float softness) {
      vec3 z = normalize(direction);
      vec3 x = normalize(cross(vec3(0.,1.,0.),z));
      vec3 y = cross(z,x);
      vec2 p = vec2(dot(d,x),dot(d,y)) / max(.05,dot(d,z));
      p = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
      vec2 mask = 1.-smoothstep(size-softness,size+softness,abs(p));
      return mask.x*mask.y*smoothstep(0.,.1,dot(d,z));
    }

    vec3 studio(vec3 d, float soft) {
      vec3 c = mix(vec3(.035,.035,.051),vec3(.135,.139,.166),smoothstep(-.30,.72,d.y));
      c += vec3(1.12,1.18,1.27)*boxLight(d,vec3(-.25,-.28,1.),vec2(.72,.42),-.27,.103+soft);
      c += vec3(1.48,1.53,1.64)*boxLight(d,vec3(-.57,.79,1.),vec2(.55,.35),-.32,.042+soft);
      c += vec3(.82,.84,.91)*boxLight(d,vec3(.91,.18,1.),vec2(.21,.89),.37,.040+soft);
      c += vec3(1.22,1.13,1.02)*boxLight(d,vec3(-1.,.51,-.71),vec2(.52,.61),.22,.065+soft);
      c += vec3(.76,.82,1.)*boxLight(d,vec3(.75,1.,-.51),vec2(.37,.63),-.18,.06+soft);
      c += vec3(.32,.33,.41)*boxLight(d,vec3(.25,-.27,-1.),vec2(.60,.17),.10,.06+soft);
      return c;
    }

    vec3 silver(vec3 n,vec3 v,vec3 p) {
      vec3 r = reflect(-v,n);
      vec3 c = studio(vec3(r.xy,abs(r.z)),.013);
      // The lacquered disk also appears in downward-facing metal reflections.
      float t = (.095-p.y)/min(-.0001,r.y);
      vec2 landing = p.xz+t*r.xz;
      float bounce = (1.-smoothstep(2.31,2.52,length(landing))) * smoothstep(.015,.10,-r.y);
      if (t>0.) c = mix(c,vec3(.075,.030,.30)+c*vec3(.10,.06,.26),.80*bounce);
      return c * vec3(.92,.948,.98);
    }

    vec3 toLinear(vec3 c) {
      return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
    }

    vec3 displayColor(vec3 c) {
      c = max(c,0.);
      c = c / (1. + .19*c);
      return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
    }

    void main() {
      vec3 n = normalize(surfaceNormal);
      vec3 v = normalize(eye-world);
      float alpha = 1.;
      vec3 c;
      if (mode == 0) {
        c = silver(n,v,world);
      } else if (mode == 3) {
        float t = (.095-eye.y)/(world.y-eye.y);
        vec2 landing = mix(eye.xz,world.xz,t);
        if (length(landing) > 2.418 || t < 0. || t > 1.) discard;
        vec3 p = vec3(world.x,.190-world.y,world.z);
        vec3 nr = vec3(n.x,-n.y,n.z);
        vec3 vr = vec3(v.x,-v.y,v.z);
        c = mix(silver(nr,vr,p),blue,.42);
        alpha = .40*exp(-1.25*max(0.,p.y-.095));
      } else if (mode == 4) {
        float dist = length(world.xz-vec2(.09,-.04));
        float nearShadow = 1.-smoothstep(2.28,2.72,dist);
        float broadShadow = 1.-smoothstep(1.86,3.55,dist);
        c = vec3(.019,.014,.040) - vec3(.015,.011,.032)*nearShadow - vec3(.004)*broadShadow;
        alpha = 1.-smoothstep(2.25,3.45,length(world.xz));
      } else {
        vec3 r = reflect(-v,n);
        float fresnel = (mode==1 ? .004 : .05)+(mode==1 ? .05 : .45)*pow(1.-clamp(dot(n,v),0.,1.),5.);
        float diffuse = .66+.40*max(0.,dot(n,normalize(vec3(-.5,1.4,.6))));
        vec2 foot = vec2(clamp(world.x,-1.50,-.50),.013);
        float contact = exp(-12.*length(world.xz-foot));
        vec3 paint = blue;
        if (mode == 1 && printReady) {
          paint = toLinear(texture2D(printTexture,.5+world.xz/4.90).rgb); float g = dot(paint,vec3(.3,.5,.2)); paint = max(vec3(0.),mix(vec3(g),paint,1.45))*1.25;
        }
        c = paint*diffuse*(1.-.54*contact) + studio(r,.076)*fresnel*(1.-.62*contact);
      }
      gl_FragColor = vec4(displayColor(c),alpha);
    }`;

  function compile(kind,source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const position = gl.getAttribLocation(program,"position");
  const normal = gl.getAttribLocation(program,"normal");
  const viewProjection = gl.getUniformLocation(program,"viewProjection");
  const eye = gl.getUniformLocation(program,"eye");
  const mode = gl.getUniformLocation(program,"mode");

  gl.uniform3fv(gl.getUniformLocation(program,"blue"),[.016,.013,.026]);
  const ready = gl.getUniformLocation(program,"printReady");
  const pose = [-.77,-1.35,-.30,-3.18], tilt = .22;
  const awards = ["","-growth","-impact","-ai"].map((name,i)=>{
    const item = {texture:gl.createTexture(),ready:0,angle:pose[i],ramp:1,held:false,wait:0};
    gl.bindTexture(gl.TEXTURE_2D,item.texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0]));
    const art = new Image();
    art.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D,item.texture);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      item.ready=1; invalidate();
      if (awards.slice(0,columns()).every(a=>a.ready)) requestAnimationFrame(()=>fig.classList.add("on3"));
    };
    art.src = "spn/award-base-2026"+name+".webp";
    return item;
  });

  function upload(target,data) {
    const handle = gl.createBuffer();
    gl.bindBuffer(target,handle);
    gl.bufferData(target,data,gl.STATIC_DRAW);
    return handle;
  }
  function mesh(p,n,i,type) {
    return {
      position:upload(gl.ARRAY_BUFFER,p),
      normal:upload(gl.ARRAY_BUFFER,n),
      index:upload(gl.ELEMENT_ARRAY_BUFFER,i),
      count:i.length,type
    };
  }
  const geometry = parts.map(a=>mesh(new Float32Array(bin,a[0],a[1]*3),new Float32Array(bin,a[2],a[3]*3),new Uint16Array(bin,a[4],a[5]),a[6]));
  const floor = mesh(
    new Float32Array([-6,-.004,-6,6,-.004,-6,6,-.004,6,-6,-.004,6]),
    new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),
    new Uint16Array([0,2,1,0,3,2]),4
  );

  function draw(item,type=item.type) {
    gl.uniform1i(mode,type);
    gl.bindBuffer(gl.ARRAY_BUFFER,item.position);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,item.normal);
    gl.enableVertexAttribArray(normal);
    gl.vertexAttribPointer(normal,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,item.index);
    gl.drawElements(gl.TRIANGLES,item.count,gl.UNSIGNED_SHORT,0);
  }

  const dot = (a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
  const normalize = a=>a.map(value=>value/Math.hypot(...a));
  const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const clamp = (x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  let elevation = tilt, distance = 10.5;
  let spinning = false, pointer, frame, previous = 0;
  const columns = ()=>canvas.clientWidth>canvas.clientHeight*1.7 ? 4 : 1; // phones show one award

  function render(now) {
    frame = undefined;
    if (spinning && previous) {
      const step = Math.min(42,now-previous);
      awards.forEach(a=>{ if (a.held || !fig.classList.contains('on3')) return; a.ramp=Math.min(1,a.ramp+step/500); a.angle -= step*.00057*a.ramp*a.ramp*(3-2*a.ramp); });
    }
    previous=now;
    const ratio = Math.min(window.devicePixelRatio || 1,2);
    const width = Math.max(1,Math.round(canvas.clientWidth*ratio));
    const height = Math.max(1,Math.round(canvas.clientHeight*ratio));
    if (canvas.width!==width || canvas.height!==height) {
      canvas.width=width;
      canvas.height=height;
    }
    const across = columns(), down = 1;
    const cw = width/across, ch = height/down;
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(.0627,.0627,.0784,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    awards.slice(0,across).forEach((award,i)=>paint(award,Math.round(i%across*cw),Math.round((down-1-Math.floor(i/across))*ch),Math.round(cw),Math.round(ch)));
    if (spinning) invalidate();
  }
  function paint(award,left,bottom,width,height) {
    const angle = award.angle, aspect = width/height;
    const target = [0,.98,0];
    const radius = distance*Math.max(1,.93/aspect);
    const z = [Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation)];
    const camera = z.map((value,i)=>target[i]+radius*value);
    const x = normalize(cross([0,1,0],z));
    const y = cross(z,x);
    const f = 1/Math.tan(.285);
    const view = [
      x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
      -dot(x,camera),-dot(y,camera),-dot(z,camera),1
    ];
    const matrix = new Float32Array(16);
    for (let i=0;i<16;i+=4) {
      matrix[i]=view[i]*f/aspect;
      matrix[i+1]=view[i+1]*f;
      matrix[i+2]=-1.002*view[i+2]-.2002*view[i+3];
      matrix[i+3]=-view[i+2];
    }
    gl.viewport(left,bottom,width,height);
    gl.scissor(left,bottom,width,height);
    gl.bindTexture(gl.TEXTURE_2D,award.texture);
    gl.uniform1i(ready,award.ready);
    gl.uniformMatrix4fv(viewProjection,false,matrix);
    gl.uniform3fv(eye,camera);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    draw(floor);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    geometry.slice(1).forEach(item=>draw(item));
    gl.disable(gl.DEPTH_TEST);
    gl.frontFace(gl.CW);
    gl.enable(gl.BLEND);
    draw(geometry[0],3);
    gl.disable(gl.BLEND);
    gl.frontFace(gl.CCW);
    gl.enable(gl.DEPTH_TEST);
    draw(geometry[0]);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
  }
  function invalidate() {
    if (frame===undefined) frame=requestAnimationFrame(render);
  }
  // turns by itself while in view, stops while handled, then starts again
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  function setSpin(on) { if (spinning===on) return; spinning=on; previous=0; invalidate(); }
  function hold(a) { clearTimeout(a.wait); a.held=true; invalidate(); }
  function release(a) { clearTimeout(a.wait); a.wait=setTimeout(()=>{ a.ramp=0; a.held=false; },350); }
  let wait = 0, begun = false;
  new IntersectionObserver(e=>{
    const seen = e[e.length-1];
    if (!seen.isIntersecting) {
      clearTimeout(wait); begun=false; setSpin(false);
      awards.forEach((a,i)=>{ a.angle=pose[i]; a.ramp=0; }); elevation=tilt; invalidate();
    } else if (!begun && seen.intersectionRatio>=.2) {
      begun=true;
      if (!still) setSpin(true);
    }
  },{threshold:[0,.2]}).observe(canvas);
  canvas.addEventListener("pointerdown",event=>{
    if (pointer || event.button!==0) return;
    const box = canvas.getBoundingClientRect(), across = columns(), down = 1;
    const col = clamp(Math.floor((event.clientX-box.left)/box.width*across),0,across-1);
    const row = clamp(Math.floor((event.clientY-box.top)/box.height*down),0,down-1);
    current = row*across+col;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,award:awards[current]};
    canvas.setPointerCapture(event.pointerId);
    hold(pointer.award);
  });
  // side to side turns the award under the pointer; up and down tilts the whole row, so the panel stays seamless
  canvas.addEventListener("pointermove",event=>{
    if (event.pointerId!==pointer?.id) return;
    pointer.award.angle-=(event.clientX-pointer.x)*.011;
    elevation=clamp(elevation+(event.clientY-pointer.y)*.007,.035,1.44);
    pointer.x=event.clientX;
    pointer.y=event.clientY;
    invalidate();
  });
  ["pointerup","pointercancel","lostpointercapture"].forEach(k=>canvas.addEventListener(k,()=>{ if (pointer) { release(pointer.award); pointer=undefined; } }));
  canvas.addEventListener("keydown",event=>{
    const a = awards[current];
    switch (event.key) {
      case "ArrowLeft": a.angle-=.16; break;
      case "ArrowRight": a.angle+=.16; break;
      case "ArrowUp": elevation=clamp(elevation+.10,.035,1.44); break;
      case "ArrowDown": elevation=clamp(elevation-.10,.035,1.44); break;
      default:return;
    }
    event.preventDefault();
    hold(a); release(a);
  });
  const four = canvas.getAttribute("aria-label");
  new ResizeObserver(()=>{
    if (columns()===1) { current=0; canvas.setAttribute("aria-label","A Nordic Fintech Award 2026 in 3D, a mirrored piece on a dark round base with the Nordea logo. Drag or use the arrow keys to turn it."); }
    else canvas.setAttribute("aria-label",four);
    invalidate();
  }).observe(canvas);
  render(performance.now());
}
})();
