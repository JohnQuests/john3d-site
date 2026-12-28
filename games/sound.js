// All sounds are made here from tones and noise. Nothing is downloaded or recorded.
window.SND=(()=>{
let ac=null,out=null,mute=false,voice=null;
const chain=c=>{const g=c.createGain(),l=c.createDynamicsCompressor();g.gain.value=.95;l.threshold.value=-15;l.ratio.value=8;l.attack.value=.003;l.release.value=.14;g.connect(l).connect(c.destination);return g};
function ctx(){if(mute)return null;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=chain(ac)}if(ac.state!=='running')ac.resume();return ac}catch(e){return null}}
let nb=null;const noise=c=>{if(nb&&nb.sampleRate===c.sampleRate)return nb;nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nb};
// n = tone (f to g, start, length, volume), z = noise through a filter
function kit(c,to,t0){return{
 n(f,g,t,d,v,w='triangle',vib=0,dep=0){const o=c.createOscillator(),a=c.createGain(),s=t0+t;o.type=w;o.frequency.setValueAtTime(f,s);if(g!==f)o.frequency.exponentialRampToValueAtTime(g,s+d);if(vib){const l=c.createOscillator(),b=c.createGain();l.frequency.value=vib;b.gain.value=dep;l.connect(b).connect(o.frequency);l.start(s);l.stop(s+d)}a.gain.setValueAtTime(.0001,s);a.gain.linearRampToValueAtTime(v,s+Math.min(.014,d*.3));a.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(a).connect(to);o.start(s);o.stop(s+d+.02)},
 z(f,g,t,d,v,k='bandpass',q=1){const o=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain(),s=t0+t;o.buffer=noise(c);o.loop=true;b.type=k;b.Q.value=q;b.frequency.setValueAtTime(f,s);if(g!==f)b.frequency.exponentialRampToValueAtTime(g,s+d);a.gain.setValueAtTime(.0001,s);a.gain.linearRampToValueAtTime(v,s+Math.min(.03,d*.3));a.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(b).connect(a).connect(to);o.start(s,Math.random());o.stop(s+d+.02)}}}
const PENTA=[0,2,4,7,9,12,14,16,19,21,24,26,28],hz=s=>523.25*2**(s/12);
// p = the robot's pitch, x = extra number
const BANK={
 layer:(k,p,x)=>{k.n(190,120,0,.09,.34,'triangle');k.z(2600,900,0,.05,.2);k.n(hz(PENTA[(x|0)%8]-12),hz(PENTA[(x|0)%8]-12),.02,.2,.1)},
 cut:(k)=>{k.z(3200,700,0,.13,.3);k.n(300,160,.02,.14,.12)},
 clack:(k,p,x)=>{k.n(420*(x||1),260*(x||1),0,.06,.22);k.z(2400,1400,0,.03,.2)},
 lift:(k)=>k.n(330,560,0,.09,.13,'sine'),
 merge:(k,p,x)=>{const b=hz(PENTA[Math.min(x|0,12)]-5);k.n(b,b*1.02,0,.18,.17);k.n(b*1.5,b*1.5,.06,.2,.12);k.z(900,2600,0,.08,.12)},
 laser:(k)=>{k.n(1400,900,0,.4,.08,'sawtooth',40,60);k.z(4200,2400,0,.42,.18,'bandpass',2)},
 unscrew:(k)=>{for(let i=0;i<5;i++)k.z(2600+i*200,1700,i*.045,.035,.2);k.n(500,900,.18,.12,.13,'sine')},
 clang:(k)=>{[523,811,1290].forEach((f,i)=>k.n(f,f*.98,0,.5-.1*i,.09));k.z(1500,400,0,.09,.3)},
 boop:(k,p)=>k.n(620*p,880*p,0,.09,.16,'sine'),
 giggle:(k,p)=>{for(let i=0;i<7;i++)k.n((760+60*(i%2)-i*22)*p,(980-i*30)*p,i*.085,.075,.17,'triangle',34,30)},
 hop:(k,p)=>{k.n(260*p,720*p,0,.2,.2,'sine');k.n(520*p,240*p,.24,.16,.15,'sine')},
 spin:(k,p)=>{k.n(420*p,1500*p,0,.42,.13,'sine',22,60);k.n(1500*p,900*p,.42,.14,.12,'sine')},
 love:(k,p)=>{[0,4,7,12].forEach((s,i)=>k.n(hz(s)*p,hz(s)*p,i*.11,.34,.13,'sine',6,6))},
 starry:(k,p)=>{[0,4,7,12,16,19].forEach((s,i)=>k.n(hz(s+5),hz(s+5),i*.06,.3,.1))},
 sneeze:(k,p)=>{k.n(520*p,700*p,0,.16,.12);k.n(600*p,860*p,.22,.2,.13);k.z(1800,900,.52,.3,.5);k.n(700*p,280*p,.52,.16,.14,'square')},
 nap:(k,p)=>{k.n(150*p,95*p,0,.5,.2,'sawtooth',26,14);k.n(240*p,330*p,.62,.42,.1,'sine');k.n(980*p,1400*p,1.3,.12,.16,'sine')},
 shock:(k,p)=>{k.n(420*p,1650*p,0,.13,.2,'square');k.n(1650*p,1480*p,.13,.2,.1,'sine')},
 dance:(k,p)=>{[0,.2,.4,.6].forEach((t,i)=>{k.n(150,52,t,.12,.42,'sine');k.z(7000,7000,t+.1,.05,.12,'highpass')});[0,7,4,9,12].forEach((s,i)=>k.n(hz(s)*p/1.5,hz(s)*p/1.5,i*.15,.12,.12,'square'))},
 hi:(k,p)=>{k.n(560*p,700*p,0,.13,.17);k.n(820*p,640*p,.16,.24,.17,'triangle',7,14)},
 battery:(k,p)=>{k.n(700*p,300*p,0,.45,.14,'square');[0,2,4,6,9].forEach((s,i)=>k.n(hz(s-5)*p,hz(s-5)*p,.75+i*.09,.08,.13,'square'))},
 dizzy:(k,p)=>k.n(700*p,260*p,0,1.0,.17,'sine',7,130),
 grumpy:(k,p)=>{k.n(210*p,150*p,0,.24,.22,'sawtooth');k.z(700,300,.02,.2,.12)},
 burp:(k,p)=>{k.n(120*p,72*p,0,.62,.42,'sawtooth',21,26);k.z(320,170,0,.6,.34,'lowpass',2)},
 peek:(k,p)=>{k.n(900*p,300*p,0,.28,.13,'sine');k.n(300*p,1250*p,.62,.2,.16,'sine')},
 zap:(k,p)=>{for(let i=0;i<6;i++)k.n((300+900*((i*7)%5)/5)*p,(500+700*((i*3)%4)/4)*p,i*.06,.055,.11,'square')},
 bulb:(k,p)=>{k.n(1320,1320,0,.5,.15,'sine');k.n(1980,1980,.07,.6,.1,'sine')},
 gears:(k,p)=>{[0,.09,.2,.34,.5].forEach((t,i)=>{k.n(900+260*(i%3),820,t,.07,.13,'square');k.z(4200,2500,t,.05,.2)})},
 paint:(k,p)=>{[0,.13,.28].forEach((t,i)=>{k.z(500-90*i,140,t,.16,.5,'lowpass',3);k.n(260-40*i,90,t,.12,.2,'sine')})},
 sew:(k,p)=>{for(let i=0;i<13;i++)k.z(3000,1800,i*.062,.03,.24);k.n(880,1320,.86,.2,.13,'sine')},
 shutter:(k,p)=>{k.z(5200,2600,0,.05,.4);k.z(3400,1500,.09,.07,.36);k.n(1500,2100,.26,.12,.07,'sine')},
 honk:(k,p)=>{k.n(330,320,0,.3,.13,'sawtooth');k.n(415,405,0,.3,.12,'sawtooth')},
 grab:(k,p,x)=>{const s=PENTA[Math.min(x|0,12)];k.n(hz(s+7),hz(s+7),0,.16,.15,'sine');k.n(hz(s+19),hz(s+19),.03,.2,.06,'sine')},
 gift:(k)=>{[0,4,7,11,12].forEach((s,i)=>k.n(hz(s+7),hz(s+7),i*.055,.28,.12));k.z(6000,9000,0,.3,.05,'highpass')},
 thing:(k)=>{k.n(300,900,0,.07,.2,'sine');[7,12,16].forEach((s,i)=>k.n(hz(s),hz(s),.08+i*.07,.24,.12))},
 rock:(k)=>{k.n(190,70,0,.2,.5,'triangle');k.z(900,250,0,.12,.42,'lowpass',1);k.n(900,500,.05,.5,.08,'sine',9,90)},
 snow:(k)=>{k.z(1500,350,0,.17,.55,'lowpass',1);k.n(520,300,.03,.12,.11,'sine')},
 thrown:(k)=>k.z(700,2200,0,.16,.2),
 poof:(k)=>{k.z(700,260,0,.24,.34,'lowpass',1);k.n(500,760,.02,.14,.08,'sine')},
 boing:(k,p,x)=>k.n(150*(x||1),330*(x||1),0,.42,.3,'sine',15,34),
 ting:(k)=>{[1568,2093,2637].forEach((f,i)=>k.n(f,f,i*.045,.7,.08,'sine'))},
 storm:(k)=>{k.z(260,700,0,.7,.4,'lowpass',2);k.n(90,140,0,.6,.2,'sine',5,20)},
 wind:(k)=>k.z(500,1500,0,.8,.3,'bandpass',3),
 flare:(k)=>{k.z(400,2600,0,.5,.24,'bandpass',.8);k.n(330,990,0,.5,.1)},
 beeps:(k)=>[0,.12,.24].forEach((t,i)=>k.n(1200+i*160,1200+i*160,t,.07,.09,'square')),
 morse:(k)=>[[0,.06],[.12,.06],[.24,.18],[.5,.06],[.62,.18]].forEach(([t,d])=>k.n(980,980,t,d,.1,'sine')),
 squeak:(k)=>{k.n(900,1650,0,.09,.17,'square');k.n(1550,820,.1,.12,.14,'square')},
 prop:(k)=>k.n(120,190,0,.6,.16,'sawtooth',30,20),
 alien:(k)=>k.n(500,1300,0,.55,.14,'sine',13,150),
 bird:(k)=>[0,.1,.22].forEach((t,i)=>k.n(2300+i*250,3100,t,.08,.08,'sine')),
 stamp:(k)=>{k.n(140,60,0,.12,.5,'sine');k.z(1200,500,0,.06,.3);[4,7,12].forEach((s,i)=>k.n(hz(s),hz(s),.12+i*.08,.3,.12))},
 tick:(k)=>k.n(760,760,0,.05,.09,'sine'),
 key:(k,p,x)=>k.n(hz(PENTA[(x|0)%11]-5),hz(PENTA[(x|0)%11]-5),0,.09,.09,'sine'),
 nope:(k,p)=>{k.n(300*p,240*p,0,.14,.17);k.n(240*p,190*p,.15,.2,.16)},
 count:(k,p,x)=>k.n(480+(x||0)*7,480+(x||0)*7,0,.04,.07,'square'),
 t0:(k)=>{k.n(392,440,0,.16,.14);k.n(523,523,.14,.26,.14)},
 t1:(k)=>[0,4,7].forEach((s,i)=>k.n(hz(s),hz(s),i*.09,.32,.13)),
 t2:(k)=>[0,4,7,12].forEach((s,i)=>k.n(hz(s),hz(s),i*.09,.36,.13)),
 t3:(k)=>{[0,4,7,12,16].forEach((s,i)=>k.n(hz(s),hz(s),i*.085,.4,.13));k.n(hz(-12),hz(-12),0,.6,.12)},
 t4:(k)=>{[0,4,7,12,16,19,24].forEach((s,i)=>k.n(hz(s),hz(s),i*.075,.46,.12));[0,7].forEach(s=>k.n(hz(s-12),hz(s-12),.52,.9,.12));k.z(5000,9000,.5,.6,.06,'highpass')},
 streak:(k)=>{k.z(500,3000,0,.35,.22);[7,12,19].forEach((s,i)=>k.n(hz(s),hz(s),.1+i*.08,.3,.11,'square'))},
 charge:(k)=>{k.n(110,330,0,.62,.17,'sawtooth',18,10);k.z(200,900,0,.62,.2,'lowpass',2)},
 whoosh:(k,p,x)=>{const d=Math.min(7,x||2);k.z(260,1500,0,d*.5,.34,'lowpass',1);k.z(1500,260,d*.38,d*.62,.3,'lowpass',1);k.n(95,60,0,.5,.3,'sine')},
 drop:(k)=>{k.n(900,220,0,.3,.13,'sine');k.n(180,320,.3,.16,.2,'sine')},
 win:(k)=>{[[0,0],[4,.13],[7,.26],[12,.4],[7,.56],[12,.68]].forEach(([s,t])=>{k.n(hz(s),hz(s),t,.3,.13,'square');k.n(hz(s-12),hz(s-12),t,.3,.12)});k.z(5000,9000,.7,.6,.07,'highpass')}};
// loudness of each sound, measured, so that none is too quiet or too loud
const LV={count:3.24,tick:2.92,thrown:4.5,key:2.4,wind:4.47,boop:2.85,bird:1.93,poof:2.51,beeps:1.93,shutter:2.88,honk:2.0,grab:2.0,flare:2.66,grumpy:2.51,morse:1.43,shock:2.29,spin:2.14,prop:1.26,gears:2.09,snow:2.07,zap:2.04,giggle:1.88,charge:1.41,t0:1.86,nope:1.55,nap:1.82,sew:1.82,squeak:1.78,hop:1.74,starry:1.74,thing:1.74,alien:1.72,t1:1.7,battery:1.64,hi:1.62,t2:1.58,gift:1.55,peek:1.51,paint:1.45,love:1.43,t3:1.35,ting:1.33,drop:1.33,stamp:1.35,bulb:1.26,streak:1.24,storm:1.14,sneeze:1.16,rock:1.3,dizzy:1.08,win:1.43,boing:0.99,t4:1.35,whoosh:0.97,burp:1.08,dance:0.99};
const lvl=(c,to,n)=>{const g=c.createGain();g.gain.value=LV[n]||1;g.connect(to);return g};
function play(name,o={}){const c=ctx();if(!c||!BANK[name])return;const t=c.currentTime+.01;let to=out;
 if(o.solo){if(voice){voice.gain.cancelScheduledValues(t);voice.gain.setTargetAtTime(0,t,.012);const v=voice;setTimeout(()=>v.disconnect(),120)}voice=c.createGain();voice.connect(out);to=voice}
 BANK[name](kit(c,lvl(c,to,name),t),o.p||1,o.x)}
return{play,names:Object.keys(BANK),get mute(){return mute},set mute(v){mute=v;if(v&&ac)ac.suspend()},ready:()=>!!ctx(),state:()=>ac&&ac.state,
 async test(name,x){const c=new OfflineAudioContext(1,44100*3,44100),g=chain(c);nb=null;BANK[name](kit(c,lvl(c,g,name),.01),1,x);const b=await c.startRendering();nb=null;return b.getChannelData(0)}}})();
