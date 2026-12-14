'use strict';
const one = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const root = document.documentElement;
const header = one('header'), menu=one('#menu'), player=one('#cinema'), video=one('video');
let stage=0, still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function navigation(open){
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.onclick=()=>navigation(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))navigation(false);
 const anchor=e.target.closest('a[href^="#"]');
 if(anchor)one(anchor.hash)?.classList.add('visible')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){navigation(false);menu.focus()}});
const nav=all('nav a');
function updateHeader(){
  header.classList.toggle('scrolled',scrollY>35);
  let current=nav.filter(a=>one(a.hash).getBoundingClientRect().top<innerHeight*.42).pop()||nav[0];
  if(innerHeight+scrollY>=root.scrollHeight-4)current=nav[3];
  for(const a of nav)if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(items=>items.forEach(i=>{
  if(i.isIntersecting){i.target.classList.add('visible');observer.unobserve(i.target)}
 }),{rootMargin:'0px 0px 6% 0px'});
 all('.reveal').forEach(el=>observer.observe(el));root.classList.add('js');
}
// Sound starts only after a gesture. The ambient synth pauses while a film plays.
const sound=one('#sound');let ctx,gain,audible=false;
function level(){
  if(gain)gain.gain.setTargetAtTime(audible&&!document.hidden&&!player.open ? .022 : 0,ctx.currentTime,.12);
}
function chime(n=0){
 if(!audible||!ctx||player.open)return;
 const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;
 o.frequency.value=[440,554.37,659.25,880][n];o.connect(v).connect(ctx.destination);
 v.gain.setValueAtTime(.026,t);v.gain.exponentialRampToValueAtTime(.0001,t+.35);o.start(t);o.stop(t+.38);
}
sound.onclick=async()=>{
 if(!ctx){
  ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
  [73.42,110,146.83,220.2,293.67,329.63].forEach((f,i)=>{
    const o=ctx.createOscillator(),v=ctx.createGain(),mod=ctx.createOscillator(),depth=ctx.createGain();
    o.frequency.value=f;v.gain.value=.28;mod.frequency.value=.067+i*.016;depth.gain.value=.22;
    mod.connect(depth).connect(v.gain);o.connect(v).connect(gain);o.start();mod.start();
  });
 }
 await ctx.resume();audible=!audible;sound.setAttribute('aria-pressed',String(audible));
 sound.lastElementChild.textContent=audible?'Sound on':'Sound off';level();chime();
};
const texts=[
 'A Git commit gives Jenkins a specific version of the application to build. Each release can be traced back to that change.',
 'Docker packages the Flask application and its dependencies into an image. A version tag identifies the build.',
 'The pipeline starts a temporary container and checks its response. A failed check stops this example release.',
 'Kubernetes rolls out the tested image. A readiness check determines when the new pods can receive traffic.'
];
all('.stages button').forEach((button,i)=>button.onclick=()=>{
 stage=i;all('.stages button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 one('.description').textContent=texts[i];chime(stage);refresh();
});
const projects=[
 {title:'Flask for Google Cloud',category:'DevOps & automation',summary:'I packaged a small Python web service in a Docker image. The repository includes the Flask application, its dependencies and a Dockerfile.',approach:'The next step is to deploy it to Google Kubernetes Engine. The pipeline on this site illustrates how a build could move through testing and deployment.',stack:'Python · Flask · Docker',label:'View repository',url:'https://github.com/Mohammed-musaab/gcp-devops-project'},
 {title:'ERPNext on Oracle Cloud',category:'Cloud & networking',summary:'I documented how to plan and run ERPNext on Oracle Cloud Infrastructure, from choosing compute resources to connecting the application to a domain.',approach:'The guide breaks the setup into stages. Network configuration and compute provisioning come first, followed by storage, backups, installation, DNS and TLS.',stack:'Oracle Cloud Infrastructure · ERPNext · DNS · TLS',label:'View documentation source',url:'https://github.com/Mohammed-musaab/erpnext-oci-docs'},
 {title:'Transaction monitoring',category:'Security & machine learning',summary:'I built an explainable anti-money laundering project in Python. It uses a Random Forest model trained on historical transactions to highlight activity that warrants a closer look.',approach:'The aim is to explain the flag alongside the prediction so a reviewer can check the context before drawing a conclusion.',stack:'Python · Random Forest · Explainable ML',label:'Ask about the project',url:'mailto:Mohammedmusaib532005@gmail.com?subject=Transaction%20monitoring%20project'}
];
const detail=one('#detail');
all('.project').forEach((b,i)=>b.onclick=()=>{
 const data=projects[i];
 for(const [key,q] of Object.entries({title:'h2',category:'small',summary:'.summary',approach:'.approach',stack:'.stack',label:'a'}))detail.querySelector(q).textContent=data[key];
 detail.querySelector('a').href=data.url;
 detail.showModal();chime(i);detail.scrollTop=0;refresh();
});
const films=[
 ['Signal','A network becomes a deployment pipeline, then my initials.'],
 ['Pulse','Two pulses carry a signal across an ink landscape.'],
 ['Switch','A rhythmic print and wireframe study. Contains quick cuts.']
];
function playClip(i){
 all('.clips button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 one('.caption').textContent=films[i][1];
 video.src='media/'+films[i][0]+'.mp4';video.volume=.68;
 video.setAttribute('aria-label',films[i][1]+' Music only, no speech.');
 video.muted=!audible;video.play().catch(()=>{});
}
one('#reel').onclick=()=>{player.showModal();level();playClip(0);refresh()};
all('.clips button').forEach((b,i)=>b.onclick=()=>playClip(i));
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 d.onclose=()=>{if(d===player){video.pause();video.removeAttribute('src');video.load();level()}refresh()};
});
let copyTimer;
one('#copy').onclick=async()=>{
 const status=one('.copyStatus');
 try{await navigator.clipboard.writeText(one('.mail a').textContent);status.textContent='Email address copied.';chime(2)}
 catch(e){const r=document.createRange();r.selectNodeContents(one('.mail a'));getSelection().removeAllRanges();getSelection().addRange(r);status.textContent='Email selected. Copy it with your device’s copy command.'}
 clearTimeout(copyTimer);copyTimer=setTimeout(()=>status.textContent='',4000);
};
// Use the image's actual bounding box, so the particle overlay follows its crop.
const draw=networkField(one('#field')), surface=one('#field'), sculpture=one('.sculpture'),lane=one('.lane');
const motionButtons=all('.motion'), shieldBox=one('.shield'), contactBody=one('.contact .shell');
function smooth(from,to,value){
 const x=Math.min(1,Math.max(0,(value-from)/(to-from)));
 return x*x*(3-2*x);
}
let tick=0, time=0, scheduled=false,dirty=true;
const entering=new Set();
let mouse=[0,0],target=[0,0],bounds;
function refresh(){dirty=true;if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
function size(){
 const c=surface.getBoundingClientRect(),a=sculpture.getBoundingClientRect(),p=lane.getBoundingClientRect();
 const dpi=Math.min(devicePixelRatio||1,2,3840/c.width,2400/c.height);
 const W=Math.round(c.width*dpi),H=Math.round(c.height*dpi);
 if(surface.width!==W||surface.height!==H){surface.width=W;surface.height=H}
 const hero=one('.hero').getBoundingClientRect();
 const lettering=one('#signature').getBoundingClientRect();
 const shield=shieldBox.getBoundingClientRect(),contact=contactBody.getBoundingClientRect();
 const middle=r=>r.top+r.height*.5-c.top;
 const screenY=r=>middle(r)/c.height;
 // Track section positions, including direct anchor jumps and reverse scrolling.
 const progress=smooth(.035,.947,-hero.top/(hero.height+lettering.height));
 const signature=(.77*c.height-lettering.top+c.top)/(lettering.height+.52*c.height);
 const nameWidth=Math.min(c.width*(c.width<760?.885:.85),c.height*(c.width<760?1.18:2.25),2020);
 const flow=smooth(.36,-.06,screenY(p))*smooth(.85,1,progress);
 const gather=smooth(1.15,.73,screenY(shield))*smooth(-.17,.25,screenY(shield));
 const halo=smooth(1.14,.68,screenY(contact));
 const phone=c.width<760;
 bounds={
   screen:[c.width,c.height],dpi,orb:[a.left+a.width*.587,a.top+a.height*.317-c.top],radius:a.width*.161,
   track:[p.left+p.width/2,middle(p)],spacing:p.width/4,progress,
   flow, travel:scrollY, gather, halo, signature, nameWidth,
   shieldCenter:[shield.left+shield.width*.5,middle(shield)],
   shieldSize:Math.min(shield.width*.45,shield.height*.47),
   contactCenter:[c.width*.5,middle(contact)],
   radii:[c.width*(phone ? .605 : .51),Math.max(155,contact.height*(phone ? .76 : .66))]
 };
 dirty=false;
}
function paint(now){
 scheduled=false;
 if(document.hidden||player.open||detail.open){time=0;return}
 if(dirty||entering.size)size();
 const elapsed=time?Math.min((now-time)/1000,.06):0;time=now;
 if(!still){tick+=elapsed;mouse[0]+=(target[0]-mouse[0])*.054;mouse[1]+=(target[1]-mouse[1])*.054}
 draw({...bounds,tick,mouse,selectedStage:stage});
 if(!still){scheduled=true;requestAnimationFrame(paint)}
}
function preferences(){
 root.classList.toggle('still',still);root.classList.toggle('animate',!still);
 for(const motion of motionButtons){
   motion.textContent=still?'Enable motion':'Pause motion';
   motion.setAttribute('aria-pressed',String(still));
 }
 if(still)mouse=[0,0];refresh();
}
for(const motion of motionButtons)motion.onclick=()=>{still=!still;preferences()};
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')target=[e.clientX/innerWidth-.5,e.clientY/innerHeight-.5]},{passive:true});
window.addEventListener('scroll',()=>{updateHeader();refresh()},{passive:true});
document.addEventListener('visibilitychange',()=>{level();refresh()});
window.addEventListener('resize',()=>{updateHeader();refresh()});
const layoutObserver=new ResizeObserver(refresh);
for(const el of [lane,shieldBox,contactBody,one('main')])layoutObserver.observe(el);
for(const section of [one('#about'),one('#contact')]){
 // Keep the particle center aligned during the short type reveal as well as scrolling.
 const follow=e=>{
   if(e.target!==section||e.propertyName!=='transform')return;
   if(e.type==='transitionstart')entering.add(section);else entering.delete(section);
   refresh();
 };
 for(const event of ['transitionstart','transitioncancel','transitionend'])section.addEventListener(event,follow);
}
sculpture.onload=refresh;document.fonts.ready.then(refresh);
updateHeader();preferences();
