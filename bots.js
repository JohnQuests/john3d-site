/* The five robots in 3D. Picture first, the 3D model when it comes near the screen, a small friendly sway until somebody turns it.
   Living faces: the eyes on the glass look around, blink and change mood; a touch or the mouse makes the robot look at you. (Dec 28 2026) */
(function(){
  var L=[].slice.call(document.querySelectorAll('model-viewer.bot3'));if(!L.length)return;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<=700,save=!!(navigator.connection&&navigator.connection.saveData),raf=0,last=0;
  function get(m){if(m.dataset.src&&!m.getAttribute('src'))m.setAttribute('src',m.dataset.src)}
  function put(m){if(m.getAttribute('src')){m.__f=null;try{if(m.showPoster)m.showPoster()}catch(e){}m.removeAttribute('src');m.__on=0}}
  function run(t){
    raf=0;var go=false;
    for(var i=0;i<L.length;i++){var m=L[i];if(!m.__see||!m.__on)continue;if(m.__f){go=true;face(m,t)}if(m.__mine)continue;go=true;
      if(t-last>30){m.__t=(m.__t||0)+Math.min(t-(m.__l||t),100);m.__l=t;var a=m.__a+m.__s*24*Math.sin(m.__t/2600);m.cameraOrbit=a.toFixed(2)+'deg 84deg auto'}}
    if(t-last>30)last=t;
    if(go)raf=requestAnimationFrame(run);
  }
  /* faces: x, y = middle between the eyes, u = size of one face unit, a = tilt; all as parts of a 1024 wide glass */
  var G={m01:{two:1,u:7.3,a:.16},m02:{x:503.5,y:384,u:3.09,a:-.155,h:712},m03:{x:512,y:336,u:2.86,a:.145,h:668},m04:{x:505,y:362,u:2.82,a:.0946,h:676},m05:{x:527,y:374,u:2.95,a:-.165,h:708}},
      MOOD={m01:['happy','round','star','oval'],m02:['happy','wink','flat','oval'],m03:['happy','heart','wink','oval'],m04:['wink','happy','squint','oval'],m05:['happy','round','star','oval']},FIRST={m01:'happy',m03:'happy',m04:'wink'},kit=0;
  function need(){return kit||(kit=new Promise(function(ok,no){var s=document.createElement('script');s.src='games/robot.js?v=5';s.onload=ok;s.onerror=no;document.head.appendChild(s)}))}
  function pic(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=u})}
  function alive(m){
    var id=(/m0[1-5]/.exec(m.dataset.src||'')||[])[0];if(still||!id||m.__f||!m.createCanvasTexture)return;
    Promise.all([need(),pic('assets/faces/glass-'+id+'.webp')]).then(function(r){
      if(!m.__on||m.__f||!m.model)return;
      var g=G[id],w=g.two?256:small?512:640,k=w/(g.two?512:1024),h=g.two?w:Math.round(g.h*k),cv=document.createElement('canvas'),f=new Face(cv),u=g.two?3.65*k:g.u*k,T=[];
      cv.width=Math.ceil(310*u);cv.height=Math.ceil(240*u);f.g={a:g.a,nm:g.two};f.u=u;f.d=1;
      (g.two?['lens1','lens2']:['face']).forEach(function(n,i){
        var M=m.model.materials.filter(function(q){return q.name.slice(-n.length-1)==='_'+n})[0];if(!M)return;
        var t=m.createCanvasTexture(),e=t.source.element;e.width=w;e.height=h;T.push({m:M,t:t,e:e,c:e.getContext('2d'),dx:g.two?-(i?1:-1)*77.5*u*Math.cos(g.a):0,dy:g.two?-(i?1:-1)*77.5*u*Math.sin(g.a):0})});
      if(!T.length)return;
      var paint=f.draw;f.draw=function(t,o){paint.call(f,t,o);T.forEach(function(q){
        q.c.setTransform(1,0,0,1,0,0);q.c.clearRect(0,0,w,h);q.c.setTransform(1,0,0,-1,0,h);q.c.drawImage(r[1],0,0,w,h);q.c.drawImage(cv,(g.two?w/2:g.x*k)+q.dx-cv.width/2,(g.two?h/2:g.y*k)+q.dy-cv.height/2);
        q.t.source.update();if(!q.on){q.on=1;q.m.pbrMetallicRoughness.baseColorTexture.setTexture(q.t)}})};
      var n=performance.now();f.k=FIRST[id]||'oval';f.m='smile';f.nb=n+1200;f.nm=n+3500;f.kinds=MOOD[id];if(FIRST[id]){f.until=n+3500}
      m.__f=f;f.draw(n,1);f.sig='';wake();
    }).catch(function(){});
  }
  function face(m,t){var f=m.__f;if(t-(f.last||0)<40)return;f.last=t;
    if(t>f.nm){f.nm=t+8000+Math.random()*7000;if(!f.until&&t>(f.you||0))f.set(f.kinds[Math.random()*3|0],1300+Math.random()*900,'smile')}
    f.tick(t)}
  /* look at the visitor for a while, then go back to looking around */
  function see2(m,e,hit){var f=m.__f;if(!f)return;var b=m.getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*2.4,y=((e.clientY-b.top)/b.height-.3)*2.2;
    if(hit){f.look(0,.15,7500);f.you=performance.now()+7500;f.set(f.kinds[Math.random()*3|0],1500,'open')}else if(e.pointerType==='mouse'&&!e.buttons){f.look(x,y,2500);f.you=performance.now()+2500}}
  function wake(){if(!raf&&!still)raf=requestAnimationFrame(run)}
  L.forEach(function(m,i){
    m.__a=parseFloat(m.getAttribute('camera-orbit'))||0;m.__s=i%2?-1:1;
    m.addEventListener('load',function(){m.__on=1;m.__l=0;alive(m);wake()});
    m.addEventListener('camera-change',function(e){if(e.detail&&e.detail.source==='user-interaction')m.__mine=1});
    m.addEventListener('pointerdown',function(e){get(m);see2(m,e,1);wake()});
    m.addEventListener('pointermove',function(e){see2(m,e,0)});
  });
  if(window.customElements&&customElements.whenDefined)customElements.whenDefined('model-viewer').then(function(){try{customElements.get('model-viewer').minimumRenderScale=.7}catch(e){}});
  if(!('IntersectionObserver' in window)){L.forEach(get);return}
  var near=new IntersectionObserver(function(q){q.forEach(function(e){if(e.isIntersecting&&!save)get(e.target)})},{rootMargin:'600px 0px'}),
      see=new IntersectionObserver(function(q){q.forEach(function(e){e.target.__see=e.isIntersecting;e.target.__l=0;if(e.isIntersecting)wake()})},{threshold:.12});
  L.forEach(function(m){near.observe(m);see.observe(m)});
  if(small){var far=new IntersectionObserver(function(q){q.forEach(function(e){if(!e.isIntersecting)put(e.target)})},{rootMargin:'2600px 0px'});L.forEach(function(m){far.observe(m)})}
})();
