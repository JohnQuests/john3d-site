/* The five robots in 3D. Picture first, the 3D model when it comes near the screen, a small friendly sway until somebody turns it. (Dec 27 2026) */
(function(){
  var L=[].slice.call(document.querySelectorAll('model-viewer.bot3'));if(!L.length)return;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<=700,save=!!(navigator.connection&&navigator.connection.saveData),raf=0,last=0;
  function get(m){if(m.dataset.src&&!m.getAttribute('src'))m.setAttribute('src',m.dataset.src)}
  function put(m){if(m.getAttribute('src')){try{if(m.showPoster)m.showPoster()}catch(e){}m.removeAttribute('src');m.__on=0}}
  function run(t){
    raf=0;var go=false;
    for(var i=0;i<L.length;i++){var m=L[i];if(!m.__see||!m.__on||m.__mine)continue;go=true;
      if(t-last>30){m.__t=(m.__t||0)+Math.min(t-(m.__l||t),100);m.__l=t;var a=m.__a+m.__s*24*Math.sin(m.__t/2600);m.cameraOrbit=a.toFixed(2)+'deg 84deg auto'}}
    if(t-last>30)last=t;
    if(go)raf=requestAnimationFrame(run);
  }
  function wake(){if(!raf&&!still)raf=requestAnimationFrame(run)}
  L.forEach(function(m,i){
    m.__a=parseFloat(m.getAttribute('camera-orbit'))||0;m.__s=i%2?-1:1;
    m.addEventListener('load',function(){m.__on=1;m.__l=0;wake()});
    m.addEventListener('camera-change',function(e){if(e.detail&&e.detail.source==='user-interaction')m.__mine=1});
    m.addEventListener('pointerdown',function(){get(m)});
  });
  if(window.customElements&&customElements.whenDefined)customElements.whenDefined('model-viewer').then(function(){try{customElements.get('model-viewer').minimumRenderScale=.7}catch(e){}});
  if(!('IntersectionObserver' in window)){L.forEach(get);return}
  var near=new IntersectionObserver(function(q){q.forEach(function(e){if(e.isIntersecting&&!save)get(e.target)})},{rootMargin:'600px 0px'}),
      see=new IntersectionObserver(function(q){q.forEach(function(e){e.target.__see=e.isIntersecting;e.target.__l=0;if(e.isIntersecting)wake()})},{threshold:.12});
  L.forEach(function(m){near.observe(m);see.observe(m)});
  if(small){var far=new IntersectionObserver(function(q){q.forEach(function(e){if(!e.isIntersecting)put(e.target)})},{rootMargin:'2600px 0px'});L.forEach(function(m){far.observe(m)})}
})();
