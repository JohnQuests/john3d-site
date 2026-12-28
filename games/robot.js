// The living robot: a face drawn on its glass, and the tricks it does when somebody pokes it.
const GEO={m01:{x:.6218,y:.2109,s:.001202,a:.1698,r:.7062,nm:1},m02:{x:.4174,y:.2201,s:.001022,a:-.1494,r:.7553},m03:{x:.6198,y:.2221,s:.000959,a:.1707,r:.6421},m04:{x:.4933,y:.194,s:.001032,a:.0946,r:.7783},m05:{x:.4391,y:.198,s:.000797,a:-.156,r:.6236}};
const PITCH={m01:1,m02:.8,m03:1.16,m04:1.32,m05:.9};
const starPath=(c,x,y,r,rot=0)=>{c.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
const heartPath=(c,x,y,r)=>{c.beginPath();c.moveTo(x,y+r*.86);c.bezierCurveTo(x-r*1.5,y-r*.15,x-r*.75,y-r*1.12,x,y-r*.36);c.bezierCurveTo(x+r*.75,y-r*1.12,x+r*1.5,y-r*.15,x,y+r*.86);c.closePath()};
class Face{
  constructor(cv){this.cv=cv;this.c=cv.getContext('2d');this.k='oval';this.m='smile';this.b=0;this.base=['oval','smile',0];this.lx=this.ly=this.tx=this.ty=0;this.nb=1500;this.bs=-1;this.nl=0;this.until=0;this.sw=-1;this.nx=null;this.sig=''}
  fit(id,h){const g=this.g=GEO[id],u=this.u=g.s*h,d=this.d=Math.min(3,window.devicePixelRatio||1),w=310*u,q=240*u,s=this.cv.style;s.left=g.x*g.r*h-w/2+'px';s.top=g.y*h-q/2+'px';s.width=w+'px';s.height=q+'px';this.cv.width=Math.ceil(w*d);this.cv.height=Math.ceil(q*d);this.sig=''}
  // kind of eyes, for how long, mouth, brow (-1 sad, 1 cross), text
  set(k,ms=900,m='smile',b=0,x=''){this.nx=[k,m,b,x];this.sw=performance.now();this.until=this.sw+ms}
  rest(k='oval',m='smile',b=0){this.base=[k,m,b,''];if(!this.until)this.set(k,0,m,b)}
  look(x,y,ms=900){this.tx=Math.max(-1,Math.min(1,x));this.ty=Math.max(-1,Math.min(1,y));this.nl=performance.now()+ms}
  tick(t){
    if(this.until&&t>this.until&&this.sw<0){this.until=0;this.nx=this.base.slice();this.sw=t}
    let sq=1;if(this.sw>=0){const e=t-this.sw;if(e<70)sq=1-Math.max(0,e)/70;else{if(this.nx){[this.k,this.m,this.b,this.x]=this.nx;this.k0=t;this.nx=null}sq=Math.min(1,(e-70)/110);if(sq>=1)this.sw=-1}}
    if(t>this.nb&&this.bs<0){this.bs=t;this.nb=t+1700+Math.random()*3600+(Math.random()<.16?-1500:0)}
    let bl=1;if(this.bs>=0){const e=(t-this.bs)/150;if(e>=1)this.bs=-1;else bl=Math.abs(Math.cos(e*Math.PI))}
    if(t>this.nl){const c=Math.random()<.35;this.tx=c?0:Math.random()*2-1;this.ty=c?0:Math.random()*1.5-.75;this.nl=t+900+Math.random()*2600}
    this.lx+=(this.tx-this.lx)*.24;this.ly+=(this.ty-this.ly)*.24;
    const an='star heart spiral bars dots batt round open'.includes(this.k)||this.m==='open'?Math.round(t/33):0,o=Math.max(.06,sq*(this.k==='oval'||this.k==='round'?bl:1));
    const sig=[this.k,this.m,this.b,this.x,this.lx.toFixed(2),this.ly.toFixed(2),o.toFixed(2),an].join();if(sig===this.sig)return;this.sig=sig;this.draw(t,o)}
  draw(t,o){const c=this.c,cv=this.cv,g=this.g;if(!g)return;const e=(t-(this.k0||0))/1000,k=this.k,dx=this.lx*(g.nm?11:15),dy=this.ly*(g.nm?9:12);
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,cv.width,cv.height);c.translate(cv.width/2,cv.height/2);c.rotate(g.a);c.scale(this.u*this.d,this.u*this.d);
    c.lineCap=c.lineJoin='round';c.fillStyle=c.strokeStyle='#ffe277';c.shadowColor='rgba(255,164,38,.85)';c.shadowBlur=15*this.u*this.d;
    const eye=(x,s)=>{c.save();c.translate(x+dx,dy);
      if(k==='oval'){c.beginPath();c.ellipse(0,0,28-(1-o)*-4,42*o,0,0,7);if(this.b>0){c.save();c.beginPath();c.moveTo(-60,s*-10-24);c.lineTo(60,s*10-24);c.lineTo(60,70);c.lineTo(-60,70);c.closePath();c.clip();c.beginPath();c.ellipse(0,0,29,40*o,0,0,7);c.fill();c.restore()}else c.fill()}
      else if(k==='round'){c.beginPath();c.ellipse(0,-2,37,40*o,0,0,7);c.fill()}
      else if(k==='happy'){c.lineWidth=17;c.scale(1,o);c.beginPath();c.arc(0,20,33,Math.PI*1.12,Math.PI*1.88);c.stroke()}
      else if(k==='sleep'){c.lineWidth=13;c.beginPath();c.arc(0,-14,30,Math.PI*.18,Math.PI*.82);c.stroke()}
      else if(k==='flat'){c.lineWidth=15;c.beginPath();c.moveTo(-24,0);c.lineTo(24,0);c.stroke()}
      else if(k==='squint'){c.lineWidth=15;c.scale(1,o);c.beginPath();c.moveTo(s*24,-24);c.lineTo(-s*18,0);c.lineTo(s*24,24);c.stroke()}
      else if(k==='wink'){if(s<0){c.beginPath();c.ellipse(0,0,28,42*o,0,0,7);c.fill()}else{c.lineWidth=15;c.beginPath();c.moveTo(24,-18);c.lineTo(-18,2);c.lineTo(24,20);c.stroke()}}
      else if(k==='cross'){c.lineWidth=15;c.beginPath();c.moveTo(-20,-20);c.lineTo(20,20);c.moveTo(20,-20);c.lineTo(-20,20);c.stroke()}
      else if(k==='star'){starPath(c,0,0,(44+5*Math.sin(e*9))*Math.min(1,o+.1),Math.sin(e*5+s)*.35);c.fill()}
      else if(k==='heart'){c.fillStyle='#ff8fa3';c.shadowColor='rgba(255,70,110,.9)';heartPath(c,0,0,(38+6*Math.sin(e*10))*Math.min(1,o+.1));c.fill()}
      else if(k==='spiral'){c.lineWidth=9;c.rotate(e*9*s);c.beginPath();for(let i=0;i<46;i++){const a=i*.34,r=4+i*.82;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.stroke()}
      c.restore()};
    if(k==='text'){c.font='800 '+(this.x.length>3?62:84)+'px Lexend,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.scale(1,o);c.fillText(this.x,0,4)}
    else if(k==='dots'){for(let i=-1;i<2;i++){c.beginPath();c.arc(i*50,-Math.max(0,Math.sin(e*7-i*.8))*20,15,0,7);c.fill()}}
    else if(k==='bars'){for(let i=-3;i<4;i++){const h=22+46*Math.abs(Math.sin(e*8+i*1.7));c.beginPath();c.roundRect?c.roundRect(i*27-9,-h/2,18,h,7):c.rect(i*27-9,-h/2,18,h);c.fill()}}
    else if(k==='batt'){const f=e<.7?.22:Math.min(1,.22+(e-.7)*1.5),lo=f<.3;if(lo&&Math.floor(e*6)%2)c.globalAlpha=.35;c.fillStyle=c.strokeStyle=lo?'#ff8a6b':'#9df07a';c.shadowColor=lo?'rgba(255,80,40,.9)':'rgba(90,230,80,.8)';c.lineWidth=9;c.beginPath();c.roundRect?c.roundRect(-66,-34,120,68,13):c.rect(-66,-34,120,68);c.stroke();c.fillRect(62,-14,11,28);c.fillRect(-54,-22,96*f,44)}
    else if(k!=='off'){eye(-77.5,-1);eye(77.5,1);
      if(k==='oval'&&!g.nm&&o>.5){c.shadowBlur=0;c.lineWidth=9;c.strokeStyle='rgba(255,226,140,.8)';for(const s of[-1,1]){c.save();c.translate(s*77.5+dx*1.25,-64+dy-(this.b<0?4:0));c.rotate(this.b*s*.34);c.beginPath();c.arc(0,26,30,Math.PI*1.26,Math.PI*1.74);c.stroke();c.restore()}}
      if(!g.nm&&this.m){const x=dx*.8,y=60+dy*.7;c.shadowBlur=8*this.u*this.d;c.lineWidth=7;c.fillStyle=c.strokeStyle='rgba(255,222,120,.92)';c.beginPath();
        if(this.m==='smile'){c.lineWidth=5;c.globalAlpha=.7;c.arc(x,y-14,17,Math.PI*.2,Math.PI*.8);c.stroke()}
        else if(this.m==='open'){const h=15+4*Math.sin(e*16);c.ellipse(x,y-8,21,h,0,0,Math.PI);c.closePath();c.fill()}
        else if(this.m==='o'){c.ellipse(x,y,10,12,0,0,7);c.fill()}
        else if(this.m==='sad'){c.arc(x,y+16,17,Math.PI*1.2,Math.PI*1.8);c.stroke()}
        else if(this.m==='wavy'){for(let i=-24;i<=24;i+=3)c.lineTo(x+i,y+Math.sin(i*.42)*5);c.stroke()}
        else if(this.m==='flat'){c.moveTo(x-14,y);c.lineTo(x+14,y);c.stroke()}}}}
}
const K=(a,o)=>[a.map(s=>({transform:s})),o];
// Every trick: face, body, sparks, sound. R is the robot on the stage.
const TRICKS={
 giggle:R=>{R.f.set('happy',1000,'open');R.a(...K(['none','translateX(-6px) rotate(-5deg)','translateX(6px) rotate(5deg)','translateX(-6px) rotate(-5deg)','translateX(6px) rotate(5deg)','translateX(-4px) rotate(-3deg)','none'],{duration:640}));R.s('giggle')},
 hop:R=>{R.f.set('happy',700,'open');R.a(...K(['scale(1.1,.84)','translateY(-64px) scale(.94,1.08)','translateY(-70px)','scale(1.12,.84)','none'],{duration:560,easing:'cubic-bezier(.4,.1,.5,1)'}));R.s('hop');R.b('smoke',6,'feet')},
 spin:R=>{R.f.set('round',650,'o');R.a(...K(['none','translateY(-24px) scaleX(.1)','translateY(-34px) scaleX(-1)','translateY(-34px) scaleX(-.1)','translateY(-24px) scaleX(1)','scaleX(.1)','scaleX(-1)','scaleX(.1)','none'],{duration:680}));R.s('spin')},
 love:R=>{R.f.set('heart',1500,'smile');R.a(...K(['none','scale(1.07)','none','scale(1.07)','none'],{duration:900}));R.s('love');R.b('heart',9)},
 starry:R=>{R.f.set('star',1300,'open');R.a(...K(['none','translateY(-14px) scale(1.05)','none'],{duration:500}));R.s('starry');R.b('star',12)},
 sneeze:R=>{R.f.set('squint',520,'o');R.w(()=>R.f.set('squint',420,'open'),540);R.a(...K(['none','rotate(-7deg) translateY(-6px)','rotate(-10deg) translateY(-9px)','rotate(15deg) translate(10px,6px) scale(1.06,.93)','rotate(5deg)','none'],{duration:1050}));R.s('sneeze');R.w(()=>R.b('mine',12,'mouth'),540)},
 nap:R=>{R.f.set('sleep',1250,'');R.a(...K(['none','rotate(9deg) translateY(4px)','rotate(11deg) translateY(6px)','rotate(11deg) translateY(4px)','translateY(-26px) scale(.96,1.06)','none'],{duration:1700}));R.s('nap');[0,350,700].forEach((d,i)=>R.w(()=>R.t('z',22+i*9),d));R.w(()=>R.f.set('round',450,'o'),1300)},
 shock:R=>{R.f.set('round',900,'o');R.a(...K(['none','translateY(-40px) scale(.92,1.12)','translateY(-40px) rotate(3deg)','none'],{duration:420}));R.s('shock');R.t('!',60)},
 dance:R=>{R.f.set('bars',1250);R.a(...K(['none','translateX(-26px) rotate(-9deg)','translateX(0) scale(1.05,.93)','translateX(26px) rotate(9deg)','translateX(0) scale(1.05,.93)','translateX(-26px) rotate(-9deg)','translateX(0) scale(1.05,.93)','translateX(20px) rotate(9deg)','none'],{duration:1000}));R.s('dance');R.b('note',5)},
 hi:R=>{R.f.set('text',1000,'',0,'HI!');R.a(...K(['none','rotate(-8deg)','rotate(8deg)','rotate(-6deg)','none'],{duration:700}));R.s('hi')},
 battery:R=>{R.f.set('batt',1500);R.a(...K(['none','translateY(8px) scale(1.04,.93) rotate(3deg)','translateY(9px) scale(1.04,.92) rotate(3deg)','translateY(-18px) scale(.97,1.05)','none'],{duration:1450}));R.s('battery')},
 dizzy:R=>{R.f.set('spiral',1500,'wavy');R.a(...K(['none','rotate(12deg)','rotate(-12deg)','rotate(9deg)','rotate(-7deg)','rotate(4deg)','none'],{duration:1350,easing:'ease-in-out'}));R.s('dizzy');R.b('ring',3)},
 grumpy:R=>{R.f.set('oval',1300,'sad',1);R.a(...K(['none','translateX(5px)','translateX(-5px)','scaleX(-1)','scaleX(-1)','scaleX(-1) translateY(-3px)','scaleX(-1)','none'],{duration:1300}));R.s('grumpy');R.t('hmpf',24)},
 burp:R=>{R.f.set('squint',620,'open');R.w(()=>R.f.set('happy',700,'smile'),640);R.a(...K(['none','scale(1.08,.9)','scale(.93,1.1) rotate(-4deg)','scale(1.05,.95)','none'],{duration:760}));R.s('burp');R.w(()=>{R.b('smoke',8,'mouth');R.t('burp',30)},120)},
 peek:R=>{R.f.set('off',620);R.w(()=>R.f.set('happy',800,'open'),640);R.a(...K(['none','translateY(78px) scale(1.03,.9)','translateY(78px) scale(1.03,.9)','translateY(-22px)','none'],{duration:980,easing:'ease-in-out'}));R.s('peek')},
 zap:R=>{R.f.set('cross',700,'wavy');R.a(...K(['none','translateX(-4px) skewX(6deg)','translateX(5px) skewX(-7deg)','translateX(-4px) skewX(5deg)','translateX(3px) skewX(-4deg)','none'],{duration:380}));R.s('zap');R.b('bolt',7)},
 mine:R=>{R.f.set({m01:'star',m02:'happy',m03:'wink',m04:'squint',m05:'flat'}[R.id],1100,'open');R.a(...K(['none','scale(1.08,.9)','translateY(-20px) scale(.95,1.07)','none'],{duration:520}));R.s({m01:'bulb',m02:'gears',m03:'paint',m04:'sew',m05:'shutter'}[R.id]);R.x()}};
const HEAD=['shock','peek','hi','battery','sneeze','zap','love','starry','nap'],BELLY=['giggle','burp','giggle','mine','love','dance','mine'],FEET=['hop','dance','spin','hop','giggle'];
