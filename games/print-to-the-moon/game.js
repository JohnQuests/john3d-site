// Print to the Moon: one tap lays a printed layer. What hangs over is cut off. Every layer makes the tower half as tall again.
(()=>{'use strict';const K=KIT,cv=document.getElementById('cv'),c=cv.getContext('2d'),{clamp,rnd}=K;
const M=[[5,'giraffe','a giraffe','f-tree'],[30,'blue whale','a blue whale on its tail','f-fish-simple'],[57,'Niagara Falls','Niagara Falls','f-waves'],[93,'Statue of Liberty','the Statue of Liberty','f-crown'],[330,'Eiffel Tower','the Eiffel Tower','f-broadcast'],[828,'Burj Khalifa','the tallest building','f-buildings'],[8849,'Mount Everest','Mount Everest','f-mountains'],[1e5,'edge of space','the edge of space','f-star'],[4e5,'space station','the space station','f-rocket'],[2.02e7,'GPS satellites','the GPS satellites','f-globe-hemisphere-west'],[3.844e8,'the Moon','the Moon','f-moon'],[2.25e11,'Mars','Mars','f-planet']];
const meters=n=>1.5**n,at=m=>Math.log(m)/Math.log(1.5),us=/-(US|LR|MM)$/i.test(navigator.language||'en-US');
const far=m=>{const f=(v,u)=>(v<10?v.toFixed(1):Math.round(v).toLocaleString('en-US'))+' '+u;if(us){const ft=m*3.28084;return ft<5280?f(ft,'ft'):ft/5280>=1e6?(ft/5.28e9).toFixed(1)+' million mi':f(ft/5280,'mi')}return m<1000?f(m,'m'):m>=1e9?(m/1e9).toFixed(1)+' million km':f(m/1000,'km')};
let W,H,D,X,Y0,LH=22,B,T=[],cut=[],mv=null,cam=0,n=0,streak=0,bw=0,fall=null,bot,hx=0,flash=0,lost=0,passed=0,demo=0;
const SKY=[[0,'#8a5230','#3f2415'],[3,'#5c93d8','#e8cfa6'],[6,'#4d92e6','#c5e4ff'],[18,'#2c62bf','#93c4f5'],[24,'#143079','#4d7fd0'],[29,'#0a1244','#27409a'],[34,'#05061f','#111a52'],[50,'#03030f','#0a0b2c']];
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const sky=v=>{let i=0;while(i<SKY.length-2&&v>SKY[i+1][0])i++;const a=SKY[i],b=SKY[i+1],t=clamp((v-a[0])/(b[0]-a[0]));return[mix(a[1],b[1],t),mix(a[2],b[2],t)]};
const col=(i,l=60)=>`hsl(${(4+i*8)%360} 82% ${l}%)`,img=s=>{const i=new Image();i.src='../../rareship-orbit27/'+s;return i},moon=img('moon.webp'),mars=img('mars.webp');
const stars=Array.from({length:90},()=>[Math.random(),Math.random(),rnd(.6,1.9)]),clouds=Array.from({length:14},(_,i)=>[Math.random(),7+i*1.25+rnd(-.4,.4),rnd(.7,1.4)]);
const top=()=>T.length;
function reset(){B=Math.min(W*.42,190);bw=B;T=[{x:0,w:B}];cut=[];n=0;streak=0;cam=0;lost=0;passed=0;fall=null;next()}
function next(){const w=T[T.length-1].w,s=n%2?1:-1;mv={w,x:s*(X.r-w*.3),d:-s,y:0};}
const speed=()=>Math.min(430,150+n*8)*Math.min(1.25,W/390);
function tap(){if(!K.running||!mv||fall||lost)return;fall={x:mv.x,w:mv.w,y:0};mv=null;SND.play('lift')}
function land(){const p=T[T.length-1],f=fall;fall=null;let d=f.x-p.x;const tol=Math.max(5,p.w*.035);
  if(Math.abs(d)<=tol){f.x=p.x;streak++;let w=p.w;if(streak>2)w=Math.min(bw,w+7);T.push({x:f.x,w});flash=1;SND.play('grab',{x:streak});const[sx,sy]=scr(f.x,T.length-1);K.burst('star',5+Math.min(8,streak),sx,sy,{w,s:7,v:150});K.say(streak>1?`Perfect ×${streak}`:'Perfect',sx,sy-36,{s:22,c:'#ffe277'});if(streak%3===0)bot.f.set('star',900,'open');else bot.f.set('happy',600,'open')}
  else{streak=0;const o=p.w-Math.abs(d);if(o<6){cut.push({x:f.x,w:f.w,y:T.length,vy:0,vx:Math.sign(d)*60,r:0,vr:Math.sign(d)*1.6,i:T.length});lose();return}
    const x=p.x+d/2;T.push({x,w:o});const cw=Math.abs(d),cx=d>0?x+o/2+cw/2:x-o/2-cw/2;cut.push({x:cx,w:cw,y:T.length-1,vy:0,vx:Math.sign(d)*70,r:0,vr:Math.sign(d)*2.4,i:T.length-1});SND.play('layer',{x:n%8});if(cw>8)SND.play('cut');if(o<30)bot.f.set('round',700,'o',-1)}
  n++;const m=meters(n);K.score(n,far(m));while(passed<M.length&&m>=M[passed][0]){const g=M[passed++];K.toast(g[1]==='the Moon'?'You reached the Moon!':`Taller than ${g[2]}`,g[1]==='the Moon'?far(g[0])+' away':far(g[0]));SND.play(g[1]==='the Moon'?'win':'gift');if(g[1]==='the Moon'){K.confetti(90);bot.go('dance')}}
  next()}
function lose(){lost=.001;SND.play('drop');bot.f.set('round',1500,'o');mv=null}
function finish(){const g=M.find(g=>meters(n)<g[0]);K.end({score:n,big:n+(n===1?' layer':' layers'),title:n>=49?'All the way to the Moon!':n>24?'What a tower!':n>11?'Nice and straight!':'Good start!',sub:`Your tower is ${far(meters(n))} tall.`,next:g?`Next stop: ${g[1]}, ${far(g[0])}`:'',sad:n<3})}
const yOf=i=>Y0-(i-cam)*LH,scr=(x,i)=>[X.c+x,yOf(i)];
function bar(x,y,w,i,r=0){c.save();c.translate(X.c+x,y);if(r)c.rotate(r);const h=LH-1.4;c.fillStyle=col(i,46);c.beginPath();c.roundRect(-w/2,-h+3,w,h,Math.min(7,w/2));c.fill();c.fillStyle=col(i);c.beginPath();c.roundRect(-w/2,-h,w,h-2.5,Math.min(7,w/2));c.fill();c.fillStyle='rgba(255,255,255,.28)';if(w>16){c.beginPath();c.roundRect(-w/2+6,-h+3.5,w-12,2.6,1.3);c.fill();c.fillStyle='rgba(0,0,0,.13)';c.fillRect(-w/2+3,-h+9.5,w-6,1.6);c.fillRect(-w/2+3,-h+14.5,w-6,1.6)}c.restore()}
function head(x,y,t){c.save();c.translate(x,y);for(const s of[-1,1]){c.fillStyle='#8fa0b3';c.fillRect(s*48-3,-34,6,12);c.fillStyle='rgba(220,235,255,.5)';c.beginPath();c.ellipse(s*48,-36,24*Math.abs(Math.cos(t*30))+5,3.5,0,0,7);c.fill()}
  c.fillStyle='#5d6b7c';c.beginPath();c.roundRect(-52,-25,104,8,4);c.fill();c.fillStyle='#dfe7f0';c.beginPath();c.roundRect(-34,-30,68,24,9);c.fill();c.fillStyle='#aebccb';c.beginPath();c.roundRect(-34,-14,68,8,4);c.fill();c.fillStyle='#ffb52e';c.beginPath();c.moveTo(-13,-6);c.lineTo(13,-6);c.lineTo(5,6);c.lineTo(-5,6);c.fill();c.fillStyle=mv?'#7ef29a':'#ff8a6b';c.beginPath();c.arc(23,-20,4,0,7);c.fill();c.restore()}
function draw(t){const v=cam+4,[a,b]=sky(Math.max(0,v-2));c.setTransform(D,0,0,D,0,0);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H);
  const so=clamp((v-24)/8);if(so){c.fillStyle='#fff';for(const[x,y,r]of stars){c.globalAlpha=so*(.55+.45*Math.sin(t*1.6+x*40));c.beginPath();c.arc(x*W,((y+cam*.012)%1)*H,r,0,7);c.fill()}c.globalAlpha=1}
  for(const[x,i,s]of clouds){const y=yOf(i*1.5)-60;if(y>-60&&y<H+60){c.fillStyle='rgba(255,255,255,.55)';const cx=((x*W+t*6*s)%(W+200))-100;c.beginPath();c.ellipse(cx,y,46*s,15*s,0,0,7);c.ellipse(cx-18*s,y-11*s,20*s,15*s,0,0,7);c.ellipse(cx+14*s,y-14*s,25*s,18*s,0,0,7);c.fill()}}
  const big=(im,i,s,dx)=>{const y=yOf(i);if(im.complete&&im.naturalWidth&&y>-s&&y<H+s)c.drawImage(im,X.c+dx-s/2,y-s/2,s,s)};big(moon,51,Math.min(W*.8,360),W<700?W*.12:260);big(mars,65,220,60);
  // the workshop at the bottom
  const fy=yOf(0);if(fy<H+260){c.fillStyle='#6b4226';c.fillRect(0,fy+20,W,H);c.fillStyle='#855433';c.fillRect(0,fy+20,W,9);c.fillStyle='#2b3542';c.beginPath();c.roundRect(X.c-B*.72,fy,B*1.44,13,5);c.fill();c.fillStyle='#4b596b';c.fillRect(X.c-B*.72+6,fy+2,B*1.44-12,3);c.fillStyle='#1e2630';c.beginPath();c.roundRect(X.c-B*.5,fy+13,B,16,5);c.fill()}
  // height signs
  c.font='600 13px Lexend,system-ui,sans-serif';c.textBaseline='middle';const L=X.c-X.r;M.forEach((g,i)=>{const y=yOf(at(g[0]));if(y<-20||y>H+20)return;c.strokeStyle='rgba(255,255,255,.35)';c.setLineDash([4,7]);c.beginPath();c.moveTo(L,y);c.lineTo(X.c+X.r,y);c.stroke();c.setLineDash([]);const on=i<passed,w=on?32:c.measureText(g[1]).width+38;c.fillStyle=i<passed?'rgba(38,120,70,.92)':'rgba(13,15,34,.8)';c.beginPath();c.roundRect(L+2,y-13,w,26,13);c.fill();const p=K.pic(g[3],'#ffffff');if(p.complete&&p.naturalWidth)c.drawImage(p,L+9,y-8,16,16);if(on)return;c.fillStyle='#fff';c.textAlign='left';c.fillText(g[1],L+30,y+1)});
  const i0=Math.max(0,Math.floor(cam-(H-Y0)/LH)-2);for(let i=i0;i<T.length;i++)bar(T[i].x,yOf(i),T[i].w,i);
  if(flash>0){const p=T[T.length-1];c.strokeStyle=`rgba(255,255,255,${flash})`;c.lineWidth=3;c.beginPath();c.roundRect(X.c+p.x-p.w/2-4,yOf(T.length-1)-LH-3,p.w+8,LH+5,9);c.stroke()}
  for(const k of cut)bar(k.x,yOf(k.y)+k.oy,k.w,k.i,k.r);
  const by=yOf(T.length)-46;if(fall)bar(fall.x,by+fall.y,fall.w,T.length);if(mv)bar(mv.x,by,mv.w,T.length);
  const hy=by-LH-8;if(lost<.4||!lost)head(X.c+hx,hy,t);return hy}
K.game({id:'moon',path:'print-to-the-moon',name:'Print to the Moon',how:'Tap to lay each layer. Whatever hangs over is cut off.',bot:'m05',fmt:b=>b+(b===1?' layer':' layers'),share:o=>`I printed ${o.big} in Print to the Moon.`,
 onSize(w,h,d){const s=W&&w/W;W=w;H=h;D=d;cv.width=w*d;cv.height=h*d;X={c:w/2,r:Math.min(w/2-8,250)};Y0=h*(h<520?.86:.76);if(!T.length||K.state!=='play')reset();else if(s&&Math.abs(s-1)>.02){const k=Math.min(w*.42,190)/B;T.forEach(q=>{q.x*=k;q.w*=k});bw*=k;B*=k;cut=[];fall=null;next()}if(bot)bot.size('m05',h<520?70:96)},
 onHome(){reset();demo=1;if(!bot){bot=new K.Bot('m05',H<520?70:96,document.body);bot.el.style.cssText+=';left:0;top:0;z-index:5'}bot.el.style.visibility='hidden'},
 onStart(){demo=0;reset();K.score(0,'tap to print');bot.el.style.visibility='';bot.f.rest('oval','smile')},
 frame(dt,t,run){const goal=Math.max(0,T.length-(H<520?3.2:7));cam+=(goal-cam)*Math.min(1,dt*6);flash=Math.max(0,flash-dt*2.4);
  if(mv){mv.x+=mv.d*speed()*dt;const r=X.r-mv.w*.3;if(Math.abs(mv.x)>r){mv.x=clamp(mv.x,-r,r);mv.d*=-1}hx=mv.x;if(demo&&Math.abs(mv.x-T[T.length-1].x)<4&&T.length<5){fall={x:T[T.length-1].x,w:mv.w,y:0};mv=null}else if(demo&&T.length>4){T.length=1;}}
  if(fall){fall.y+=dt*620;if(fall.y>=46){if(demo){T.push({x:fall.x,w:fall.w});fall=null;next()}else land()}}
  for(const k of cut){k.vy+=900*dt;k.oy=(k.oy||0)+k.vy*dt;k.x+=k.vx*dt;k.r+=k.vr*dt}cut=cut.filter(k=>k.oy<H);
  if(lost){lost+=dt;if(lost>1.15&&run)finish()}
  const hy=draw(t);if(bot&&!demo){const h=bot.h,w=GEO.m05.r*h,f=lost?lost:0;bot.el.style.transform=`translate(${X.c+hx-w/2+(f?Math.sin(f*9)*14:0)}px,${hy-30-h+3+(f?f*f*420:0)}px) rotate(${f?Math.sin(f*9)*14:clamp((mv?mv.d:0)*3,-4,4)}deg)`;if(f&&f<1.1){const[x,y]=bot.at('mouth');c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(x-34,y-62);c.lineTo(x,y);c.lineTo(x+34,y-62);c.stroke();c.fillStyle='#ff6b6b';c.beginPath();c.arc(x,y-58,40,Math.PI,0);c.fill();c.fillStyle='#ffd93d';c.beginPath();c.arc(x,y-58,18,Math.PI,0);c.fill()}}}});
cv.addEventListener('pointerdown',e=>{e.preventDefault();tap()});addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='Enter')&&!e.repeat){if(K.state==='play'){e.preventDefault();tap()}}});if(bot)bot.onpoke=null;
window.__g={tap,get s(){return{n,mv:mv&&{...mv},top:T[T.length-1],fall:!!fall,lost,w:T[T.length-1].w}}};
})();
