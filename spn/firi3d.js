/* The Firi bottle, same model as bottle3d.js, framed closer. Loads three.js by itself. */
(function(){
  function start(){
  var el=document.querySelector('#firi3d canvas');if(!el||!window.THREE)return;
  var host=el.parentNode,T=THREE,R;
  try{R=new T.WebGLRenderer({canvas:el,antialias:true,alpha:true,preserveDrawingBuffer:!!window.__snap});}catch(e){return;}
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  var S=new T.Scene(),C=new T.PerspectiveCamera(24,1,10,3000),G=new T.Group();S.add(G);
  // studio environment: dark room with a few soft boxes, so the clear plastic has something to reflect
  (function(){
    var c=document.createElement('canvas');c.width=1024;c.height=512;var x=c.getContext('2d');
    var g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#2a2d38');g.addColorStop(.5,'#8d93a3');g.addColorStop(1,'#1a1b20');x.fillStyle=g;x.fillRect(0,0,1024,512);
    function box(px,py,w,h,a){var gg=x.createLinearGradient(px,py,px+w,py);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(.12,'rgba(255,255,255,'+a+')');gg.addColorStop(.88,'rgba(255,255,255,'+a+')');gg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gg;x.fillRect(px,py,w,h);}
    box(120,120,150,300,1);box(420,60,220,120,.95);box(700,140,120,280,.9);box(880,100,100,300,.7);box(10,180,90,200,.6);
    var tx=new T.CanvasTexture(c);tx.mapping=T.EquirectangularReflectionMapping;tx.encoding=T.sRGBEncoding;
    var pm=new T.PMREMGenerator(R);S.environment=pm.fromEquirectangular(tx).texture;pm.dispose();
  })();
  var key=new T.DirectionalLight(0xffffff,.6);key.position.set(120,200,300);S.add(key);
  var plastic=new T.MeshStandardMaterial({color:0x9fb0c4,roughness:.04,metalness:0,transparent:true,opacity:.16,envMapIntensity:.85,side:T.DoubleSide,depthWrite:false});
  var capm=new T.MeshStandardMaterial({color:0x0e0e12,roughness:.42,metalness:.1,envMapIntensity:.7});
  var lab,bot;function show(){if(lab&&bot)host.classList.add('on','on3');}
  var tex=new T.TextureLoader().load('firi-label.jpg',function(){lab=1;draw();show();});tex.encoding=T.sRGBEncoding;tex.anisotropy=8;
  var label=new T.Mesh(new T.CylinderGeometry(29.95,29.95,60.4,160,1,true),new T.MeshStandardMaterial({map:tex,roughness:.5,metalness:0,envMapIntensity:.35}));
  label.position.y=104;label.rotation.y=-0.56*2*Math.PI+0.18;
  G.add(label);
  var parts={"bottle": [0, 13506, 54024, 13506, 108048, 27000, 0], "cap": [162048, 10506, 204072, 10506, 246096, 21000, 0]};
  fetch('spn/bottle.bin').then(function(r){return r.arrayBuffer();}).then(function(b){
    Object.keys(parts).forEach(function(k){
      var a=parts[k],g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,a[0],a[1]),3));
      g.setAttribute('normal',new T.BufferAttribute(new Float32Array(b,a[2],a[3]),3));
      g.setIndex(new T.BufferAttribute(new (a[6]?Uint32Array:Uint16Array)(b,a[4],a[5]),1));
      var m=new T.Mesh(g,k==='cap'?capm:plastic);m.renderOrder=k==='cap'?0:2;G.add(m);
    });
    bot=1;draw();show();
  }).catch(function(){});
  G.position.y=-81;G.rotation.y=0;
  C.position.set(0,40,640);C.lookAt(0,10,0);
  function size(){var w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);C.aspect=w/h;C.fov=w/h<.9?19.5:19;C.updateProjectionMatrix();draw();}
  function draw(){R.render(S,C);}
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,run=false,last=0,dn=false,px=0,vel=0;
  function tick(t){if(!run)return;var dt=last?t-last:16;last=t;if(!dn&&host.classList.contains('on3')){vel+=((.0005*dt)-vel)*.12;G.rotation.y+=vel;}draw();requestAnimationFrame(tick);}
  host.style.cursor='grab';host.style.touchAction='pan-y';
  host.addEventListener('pointerdown',function(e){dn=true;px=e.clientX;host.style.cursor='grabbing';try{host.setPointerCapture(e.pointerId);}catch(_){}});
  host.addEventListener('pointermove',function(e){if(!dn)return;var d=(e.clientX-px)*.011;px=e.clientX;G.rotation.y+=d;vel=d*.5;draw();});
  function up(){dn=false;host.style.cursor='grab';}host.addEventListener('pointerup',up);host.addEventListener('pointercancel',up);
  size();
  if(window.ResizeObserver)new ResizeObserver(size).observe(host);else addEventListener('resize',size);
  if(!rm&&window.IntersectionObserver){new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!run){run=true;last=0;requestAnimationFrame(tick);}else if(!v){run=false;}}).observe(host);}
  else if(!rm){run=true;requestAnimationFrame(tick);}
  }
  if(window.THREE)return start();
  var t=document.createElement('script');t.src='three.min.js';t.onload=start;document.body.appendChild(t);
})();
