/* Sponsor page: lanyard, flags, rotating tee and award */
(function(){
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* lanyard: she has none on until the photo is in view, then it comes in from the right and settles on her */
var lan=document.getElementById('lan');
if(lan&&!rm&&'IntersectionObserver' in window){
  lan.classList.add('up');
  new IntersectionObserver(function(e){var r=e[e.length-1].intersectionRatio;if(r>=.55){lan.classList.remove('up');lan.classList.add('in')}else if(r===0){lan.classList.remove('in');lan.classList.add('up')}},{threshold:[0,.55]}).observe(lan);
}

/* flags: load the whole row just before it is reached, so none pops in while running */
var fl=document.getElementById('flags');
if(fl&&'IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();[].forEach.call(fl.querySelectorAll('img'),function(m){m.loading='eager'})}},{rootMargin:'900px 0px'}).observe(fl);

/* flags under the cursor swell like icons in the Mac Dock: neighbours grow less and make room; the row slows to a stop */
if(fl&&!rm&&fl.getAnimations)(function(){
  var ul=fl.firstElementChild,li=[].slice.call(ul.children),mx=0,on=false,k=0,sm=0,raf=0,MAX=.2;
  function run(){
    raf=0;k+=((on?1:0)-k)*.14;sm+=(mx-sm)*.28;
    var an=ul.getAnimations()[0];if(an)an.playbackRate=Math.max(0,1-k*1.02);
    if(!on&&k<.004){k=0;if(an)an.playbackRate=1;li.forEach(function(l){l.style.transform=l.style.zIndex=''});return}
    var x0=ul.getBoundingClientRect().left,w=li[0].offsetWidth,st=li[1].offsetLeft-li[0].offsetLeft,R=2.1*st,sum=0,anchor=0,P=[],S=[];
    li.forEach(function(l,i){
      var c=x0+l.offsetLeft+w/2,d=Math.abs(sm-c),q=d<R?Math.cos(d/R*Math.PI/2):0,s=1+MAX*k*q*q,e=w*(s-1);
      P[i]=sum+e/2;S[i]=s;
      if(sm>=c-st/2)anchor=sum+e*Math.min(1,(sm-c+st/2)/st);
      sum+=e});
    li.forEach(function(l,i){l.style.transform='translateX('+(P[i]-anchor).toFixed(2)+'px) scale('+S[i].toFixed(4)+')'});
    raf=requestAnimationFrame(run)}
  fl.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;mx=e.clientX;if(!on){on=true;if(k<.05)sm=mx}if(!raf)raf=requestAnimationFrame(run)});
  fl.addEventListener('pointerleave',function(){on=false});
})();

/* photo slideshows: the views of a space follow one another, like a GIF */
[].forEach.call(document.querySelectorAll('.sp-show'),function(f){
  var im=f.querySelectorAll('img'),i=0,v=false,tm,cap=f.querySelector('figcaption'),ar=f.hasAttribute('data-arrive');if(rm){return}
  function to(n){im[i].classList.remove('on');im[n].classList.add('on');i=n;var c=im[n].getAttribute('data-cap');if(c&&cap)cap.textContent=c}
  function next(){clearTimeout(tm);tm=setTimeout(function(){if(v&&!document.hidden){var n=(i+1)%im.length;if(im[n].complete&&im[n].naturalWidth)to(n)}next()},+im[i].getAttribute('data-ms')||1600)}
  new IntersectionObserver(function(e){v=e[e.length-1].isIntersecting;if(v)[].forEach.call(im,function(m){m.loading='eager'})},{rootMargin:'300px 0px'}).observe(f);
  /* data-arrive: always opens on the first photo, and the count starts once the frame is well in view */
  if(ar)new IntersectionObserver(function(e){var r=e[e.length-1];if(!r.isIntersecting){clearTimeout(tm);tm=0;to(0)}else if(r.intersectionRatio>=.4&&!tm)next()},{threshold:[0,.4]}).observe(f);
  else next();
});

/* Arena film: line drawing to photo, silent; loads when near, plays only while in view, a tap pauses it */
[].forEach.call(document.querySelectorAll('video.sp-film'),function(v){
  var still=v.getAttribute('data-still'),held=false;
  if(rm||!('IntersectionObserver' in window)){v.poster=still;return}
  v.muted=true;
  function go(){if(held)return;var p=v.play();if(p&&p.catch)p.catch(function(e){if(e.name==='NotAllowedError')v.poster=still})}
  var near=new IntersectionObserver(function(e){if(!e[e.length-1].isIntersecting)return;near.disconnect();v.src=v.getAttribute(innerWidth<=760?'data-src-m':'data-src');v.preload='auto'},{rootMargin:'900px 0px'});near.observe(v);
  new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting)go();else v.pause()},{threshold:.25}).observe(v);
  v.addEventListener('click',function(){held=!v.paused;if(held)v.pause();else go()});
});

/* BEC windows: white, ink drawing, graphics, photo, once, then the photo stays; without motion only the photo stays */
(function(){var f=document.getElementById('becgif');if(!f||rm||!('IntersectionObserver' in window))return;
  var st=[['blank',1500],['plan',2900],['mock',2300],['photo',5000]],ph=f.querySelector('.ph'),tm,seen=false;
  function show(i,ms){clearTimeout(tm);if(i==3&&!(ph.complete&&ph.naturalWidth)){tm=setTimeout(function(){show(3)},250);return}
    f.setAttribute('data-step',st[i][0]);if(i==3){io.disconnect();return}tm=setTimeout(function(){show(i+1)},ms||st[i][1])}
  /* the sheet is already white when it scrolls in; drawing starts as soon as a quarter of it shows */
  f.setAttribute('data-step','blank');
  var io=new IntersectionObserver(function(e){var r=e[e.length-1];if(r.intersectionRatio>=.25&&!seen){seen=true;show(0,500)}else if(!r.isIntersecting){seen=false;clearTimeout(tm);f.setAttribute('data-step','blank')}else ph.loading='eager'},{threshold:[0,.25]});io.observe(f);
})();

/* 3D */
var hosts=[].slice.call(document.querySelectorAll('[data-wow]'));
if(!hosts.length)return;
var loaded=false;
function load(){if(loaded)return;loaded=true;if(window.THREE)return go();var s=document.createElement('script');s.src='three.min.js';s.onload=go;document.body.appendChild(s)}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();load()}},{rootMargin:'900px 0px'});hosts.forEach(function(h){io.observe(h)})}else load();
function go(){hosts.forEach(function(h){try{scene(h)}catch(e){console.log(e)}})}
function scene(host){
  var T=THREE,kind=host.getAttribute('data-wow'),el=host.querySelector('canvas');
  var R=new T.WebGLRenderer({canvas:el,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;
  var S=new T.Scene(),C=new T.PerspectiveCamera(26,1,.1,100),G=new T.Group();S.add(G);
  function draw(){R.render(S,C)}
  function canvas(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function tex(c){var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
  var half;
  if(kind==='tee'){half=2.2;tee()}else{half=2.35;award()}
  /* oversized tee: own cloth simulation, exported as a light mesh; the print is drawn here */
  function tee(){
    function art(front){
      var c=canvas(2048,2048),x=c.getContext('2d'),k=2048/4.6,r=2;
      function X(v){return 1024+v*k}function Y(v){return 1024-v*k}
      x.fillStyle='#111114';x.fillRect(0,0,2048,2048);
      for(var i=0;i<60000;i++){x.fillStyle=i%2?'rgba(255,255,255,.022)':'rgba(0,0,0,.09)';x.fillRect(Math.random()*2048,Math.random()*2048,1.5,5)}
      x.strokeStyle='rgba(255,255,255,.13)';x.lineWidth=2;x.setLineDash([7,4]);
      [-1.9,-1.87].forEach(function(y){x.beginPath();x.moveTo(X(-1.3),Y(y));x.lineTo(X(1.3),Y(y));x.stroke()});
      [-1,1].forEach(function(d){[.07,.1].forEach(function(o){x.beginPath();x.moveTo(X(d*(2.1-o*.7)),Y(.98+o*.75));x.lineTo(X(d*(1.62-o*.7)),Y(.52+o*.75));x.stroke()})});
      x.setLineDash([]);x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=4;[-1,1].forEach(function(d){x.beginPath();x.moveTo(X(d*1.3),Y(1.8));x.quadraticCurveTo(X(d*1.13),Y(1.3),X(d*1.22),Y(.86));x.stroke()});
      var dr=front?.34:.1;function neck(o,w,s,dash){x.strokeStyle=s;x.lineWidth=w;x.setLineDash(dash||[]);x.beginPath();x.ellipse(X(0),Y(2.02),(.4+o)*k,(dr+o)*k,0,0,Math.PI);x.stroke()}
      neck(.05,.1*k,'#0e0e11');neck(.05,.1*k,'rgba(255,255,255,.07)',[2,5]);neck(.115,3,'rgba(255,255,255,.2)',[7,4]);
      if(front){var cy=Y(.95);
        x.fillStyle='#eb001b';x.beginPath();x.arc(1024-84,cy,132,0,7);x.fill();
        x.fillStyle='#f79e1b';x.beginPath();x.arc(1024+84,cy,132,0,7);x.fill();
        x.save();x.beginPath();x.arc(1024-84,cy,132,0,7);x.clip();x.fillStyle='#ff5f00';x.beginPath();x.arc(1024+84,cy,132,0,7);x.fill();x.restore();
        x.fillStyle='#f6f6f6';x.textAlign='center';x.font='400 162px Chivo, sans-serif';x.fillText('Mastercard',1024,cy+305);x.fillText('BBQ',1024,cy+485)}
      return tex(c)}
    var fonts=document.fonts?document.fonts.load('400 78px Chivo'):Promise.resolve();
    Promise.all([fetch('spn/tee.json').then(function(r){return r.json()}),fonts]).then(function(z){
      var d=z[0],n=d.p.length/3,P=new Float32Array(n*3),U=new Float32Array(n*2),N=new Float32Array(n*3),i;
      for(i=0;i<n*3;i++)P[i]=d.p[i]/1000;
      for(i=0;i<n;i++){U[2*i]=d.u[2*i]/4600+.5;U[2*i+1]=d.u[2*i+1]/4600+.5}
      [d.f,d.b].forEach(function(t){for(var q=0;q<t.length;q+=3){var a=t[q]*3,b=t[q+1]*3,c=t[q+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
        [t[q],t[q+1],t[q+2]].forEach(function(v){var g=d.g[v]*3;N[g]+=nx;N[g+1]+=ny;N[g+2]+=nz})}});
      for(i=0;i<n;i++){var g=d.g[i]*3;if(g!==i*3){N[i*3]=N[g];N[i*3+1]=N[g+1];N[i*3+2]=N[g+2]}}
      for(i=0;i<n;i++){var l=Math.hypot(N[3*i],N[3*i+1],N[3*i+2])||1;N[3*i]/=l;N[3*i+1]/=l;N[3*i+2]/=l}
      [[d.f,true],[d.b,false]].forEach(function(s){var ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('normal',new T.BufferAttribute(N,3));ge.setAttribute('uv',new T.BufferAttribute(U,2));ge.setIndex(s[0]);
        G.add(new T.Mesh(ge,new T.MeshStandardMaterial({map:art(s[1]),roughness:.66,side:T.DoubleSide})))});
      draw()}).catch(function(e){console.log(e)});
    S.add(new T.HemisphereLight(0xffffff,0x202028,.32));
    [[5,3.2,2.6,.95,0xffffff],[-6,1.6,.8,1.25,0xc4ceff],[1,5,-5,1.1,0xffe2c4],[0,.5,8,.3,0xffffff]].forEach(function(l){var k=new T.DirectionalLight(l[4],l[3]);k.position.set(l[0],l[1],l[2]);S.add(k)});
    C.position.set(0,.4,11);C.lookAt(0,0,0);
  }
  function award(){
    var c=canvas(1024,512),x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,512);
    gr.addColorStop(0,'#aeb4f0');gr.addColorStop(.42,'#3d4288');gr.addColorStop(.5,'#e8ecff');gr.addColorStop(.58,'#0b0b16');gr.addColorStop(1,'#2c2348');x.fillStyle=gr;x.fillRect(0,0,1024,512);
    /* broad streaks of light and dark: they are what slides across the mirror as it turns */
    for(var i=0;i<14;i++){var px=i*76+(i%3)*14,w=18+(i*37)%46;x.fillStyle=['#ffffff','#07070d','#7fd6e6','#07070d','#f2b7a4','#1b1b3a','#cfd4ff'][i%7];x.save();x.translate(px,256);x.rotate((i%2?1:-1)*.22);x.fillRect(-w/2,-200,w,400);x.restore()}
    var fg=x.createRadialGradient(768,190,10,768,190,230);fg.addColorStop(0,'rgba(215,222,255,.9)');fg.addColorStop(1,'rgba(215,222,255,0)');x.fillStyle=fg;x.fillRect(520,0,500,440);
    [['#d9a98a',150,330,120],['#f6e3d3',420,200,90],['#08080c',640,250,80],['#cfd6ff',800,170,190],['#e9c2a8',720,260,90],['#08080c',870,330,70],['#d9a98a',960,210,80],['#08080c',300,180,60]].forEach(function(b){var gg=x.createRadialGradient(b[1],b[2],5,b[1],b[2],b[3]);gg.addColorStop(0,b[0]);gg.addColorStop(.6,b[0]);gg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gg;x.fillRect(b[1]-b[3],b[2]-b[3],2*b[3],2*b[3])});
    /* soften the streaks */var sm=canvas(1024,512),sx=sm.getContext('2d'),lo=canvas(96,48);lo.getContext('2d').drawImage(c,0,0,96,48);sx.imageSmoothingQuality='high';sx.drawImage(lo,0,0,1024,512);
    var e=new T.CanvasTexture(sm);e.mapping=T.EquirectangularReflectionMapping;e.encoding=T.sRGBEncoding;
    var pm=new T.PMREMGenerator(R);S.environment=pm.fromEquirectangular(e).texture;pm.dispose();
    var s=new T.Shape(),P=[[0,0],[1,0],[1,1],[2,1],[2,2],[3,2],[3,3],[1,3],[1,2],[0,2]];
    P.forEach(function(p,i){s[i?'lineTo':'moveTo'](p[0]-1.5,p[1])});
    var g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:2});g.translate(0,0,-.15);
    /* the face is pressed, not flat: puffed edges, a few round dents and soft creases, as on the real award.
       Height is computed over the 3 x 3 grid of the shape, then turned into a normal map. */
    var N=384,H=new Float32Array(N*N),cells=[[0,0],[0,1],[1,1],[1,2],[2,2]];
    var edges=[];P.forEach(function(p,i){edges.push([p,P[(i+1)%P.length]])});
    function dist(x,y){var best=9;edges.forEach(function(e){var ax=e[0][0],ay=e[0][1],bx=e[1][0]-ax,by=e[1][1]-ay,t=Math.max(0,Math.min(1,((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by)));best=Math.min(best,Math.hypot(x-ax-t*bx,y-ay-t*by))});return best}
    var dents=[[.3,1.62,.11,-.07],[.19,1.3,.1,-.06],[1.55,2.72,.14,-.065],[2.45,2.45,.18,.07],[.55,.6,.28,.08],[1.35,1.45,.3,-.08],[2.05,2.3,.26,.06]];
    for(var r=0;r<N;r++)for(var q=0;q<N;q++){var X=q/(N-1)*3,Y=(1-r/(N-1))*3,d=Math.min(dist(X,Y),.22)/.22;
      var h=.085*Math.sqrt(d*(2-d))+.022*Math.sin(X*4.1+Math.sin(Y*2.7)*2)+.018*Math.sin(Y*5.3+Math.sin(X*3.1)*1.7);
      dents.forEach(function(k){var t=((X-k[0])*(X-k[0])+(Y-k[1])*(Y-k[1]))/(k[2]*k[2]);if(t<6)h+=k[3]*.7*Math.exp(-t)});H[r*N+q]=h}
    var nc=canvas(N,N),nx=nc.getContext('2d'),im=nx.createImageData(N,N),step=3/(N-1);
    for(var r=0;r<N;r++)for(var q=0;q<N;q++){var gx=(H[r*N+Math.min(q+1,N-1)]-H[r*N+Math.max(q-1,0)])/(2*step),gy=(H[Math.max(r-1,0)*N+q]-H[Math.min(r+1,N-1)*N+q])/(2*step),l=Math.sqrt(gx*gx+gy*gy+1),i=(r*N+q)*4;
      im.data[i]=(-gx/l*.5+.5)*255;im.data[i+1]=(-gy/l*.5+.5)*255;im.data[i+2]=(1/l*.5+.5)*255;im.data[i+3]=255}
    nx.putImageData(im,0,0);var nt=new T.CanvasTexture(nc);nt.repeat.set(1/3,1/3);nt.offset.set(.5,0);
    var m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.04,envMapIntensity:1.1,normalMap:nt,normalScale:new T.Vector2(1,1)}));m.scale.set(.72,.72,.72);m.position.y=-.78;G.add(m);
    var t=new T.TextureLoader().load('spn/award-base.webp',draw);t.encoding=T.sRGBEncoding;t.anisotropy=8;
    var side=new T.MeshStandardMaterial({color:0x3b3b96,roughness:.2,metalness:.3});
    var base=new T.Mesh(new T.CylinderGeometry(2,2,.14,96),[side,new T.MeshStandardMaterial({map:t,roughness:.35,envMapIntensity:.25}),side]);base.position.y=-.86;base.rotation.y=Math.PI/2;G.add(base);
    var k=new T.DirectionalLight(0xffffff,.45);k.position.set(2,5,4);S.add(k);S.add(new T.AmbientLight(0xffffff,.25));
    C.position.set(0,5,10.5);C.lookAt(0,-.05,0);
  }
  function size(){var w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);C.aspect=w/h;
    var f=2*Math.atan(half/C.position.length())*180/Math.PI;C.fov=w<h?f/(w/h)*1.02:f*1.08;C.updateProjectionMatrix();draw()}
  var run=false,last=0,dn=false,px=0;
  function tick(t){if(!run)return;var dt=last?Math.min(t-last,60):16;last=t;if(!dn)G.rotation.y+=dt*.0006;draw();requestAnimationFrame(tick)}
  host.addEventListener('pointerdown',function(e){dn=true;px=e.clientX;try{host.setPointerCapture(e.pointerId)}catch(_){}});
  host.addEventListener('pointermove',function(e){if(dn){G.rotation.y+=(e.clientX-px)*.011;px=e.clientX;draw()}});
  host.addEventListener('pointerup',function(){dn=false});host.addEventListener('pointercancel',function(){dn=false});
  G.rotation.y=-.35;size();
  if(window.ResizeObserver)new ResizeObserver(size).observe(host);
  if(!rm)new IntersectionObserver(function(es){var v=es[es.length-1].isIntersecting;if(v&&!run){run=true;last=0;requestAnimationFrame(tick)}else if(!v)run=false}).observe(host);
  window.__wow=window.__wow||{};window.__wow[kind]={G:G,draw:draw};
}
})();

/* 3D merchandise: each model is loaded only when the page gets near it */
window.__geo3=function(k,cb){var u='spn/'+k+'-geo.js',done;
function here(){if(done)return;done=1;var s=document.createElement('script');s.src=u;s.onload=function(){cb(window[k+'Geo']())};document.body.appendChild(s)}
try{var w=new Worker(u);w.onmessage=function(e){if(done)return;done=1;w.terminate();cb(e.data)};w.onerror=function(){w.terminate();here()}}catch(e){here()}};
/* one after the other in page order, straight away: by the time the visitor scrolls there they already turn.
   A model that comes near the screen jumps the queue. */
(function(){var q=['tee3d','cap3d','award3d','firi3d'].map(function(id){return document.getElementById(id)}).filter(Boolean);
function go(f,then){if(f.__go)return then&&then();f.__go=1;var s=document.createElement('script'),n=0;s.src='spn/'+f.id+'.js';document.body.appendChild(s);
  if(then)(function w(){if(f.classList.contains('on3')||++n>60)then();else setTimeout(w,100)})()}
function next(){var f=q.shift();if(f)go(f,function(){window.requestIdleCallback?requestIdleCallback(next,{timeout:600}):setTimeout(next,60)})}
if('IntersectionObserver' in window)q.slice().forEach(function(f){var o=new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting){o.disconnect();go(f)}},{rootMargin:'1200px'});o.observe(f)});
next()})();

/* layout grid: same button, key and memory as the other pages of the site */
(function(){var gl=document.getElementById('gl'),gt=document.getElementById('gt');if(!gl||!gt)return;
function set(on){gl.classList.toggle('on',on);gt.setAttribute('aria-pressed',on);try{localStorage.setItem('grid',on?'1':'0')}catch(e){}}
try{if(localStorage.getItem('grid')==='1')set(true)}catch(e){}
gt.addEventListener('click',function(){set(!gl.classList.contains('on'))});
document.addEventListener('keydown',function(e){if((e.key==='g'||e.key==='G')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!/input|textarea/i.test(e.target.tagName||''))set(!gl.classList.contains('on'))});
})();
/* lanyard: the strap keeps its size and slides slower than its frame while the page scrolls */
(function(){
var f=document.querySelector('.sp-lany');if(!f||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var im=f.querySelector('img'),c=null,run=false,seen=false;
function want(){var r=f.getBoundingClientRect(),H=innerHeight;return (Math.min(1,Math.max(0,(H-r.top)/(H+r.height)))-.5)*15}
function step(){var y=want();c=c===null?y:c+(y-c)*.16;im.style.transform='translateY('+c.toFixed(3)+'%) scale(1.17)';
  if(seen&&Math.abs(y-c)>.01)requestAnimationFrame(step);else run=false}
function go(){if(!run&&seen){run=true;requestAnimationFrame(step)}}
new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;if(!seen)c=null;go()},{rootMargin:'10% 0px'}).observe(f);
addEventListener('scroll',go,{passive:true});addEventListener('resize',go);
})();

/* logo band: two equal lists sliding left without end */
(function(){
var r=document.querySelector('.sp-run');if(!r||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var u=r.querySelectorAll('ul'),w=0,x=0,last=0,on=false,req=0;r.classList.add('js');
function size(){w=u[0].getBoundingClientRect().width}
function step(t){req=0;if(!on)return;if(last&&w){x=(x+Math.min(60,t-last)*w/80000)%w;var m='translate3d('+(-x).toFixed(2)+'px,0,0)';u[0].style.transform=m;u[1].style.transform=m}last=t;req=requestAnimationFrame(step)}
size();if(window.ResizeObserver)new ResizeObserver(size).observe(u[0]);else addEventListener('load',size);
new IntersectionObserver(function(e){on=e[e.length-1].isIntersecting;last=0;if(on&&!req)req=requestAnimationFrame(step)},{rootMargin:'100px 0px'}).observe(r);
})();
