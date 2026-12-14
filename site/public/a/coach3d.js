import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

/* ---------- FSC MMA Mind: 3D filming coach ----------
   A mannequin performs the chosen move; a phone on a box shows where to film from,
   with the phone's field of view drawn to the fighter. Three views: 3D guide, phone view, pro clip. */

const CY=0x41c8ff, PH={x:0,y:0.98,z:2.6}, LOOK=new THREE.Vector3(0,0.93,0);
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.05,...o});
// Studio mannequin: soft satin skin, dark shorts and wraps, cyan gloves so the striking hands read at a glance
const MB=new THREE.MeshPhysicalMaterial({color:0xe9edf3,roughness:.42,clearcoat:.35,clearcoatRoughness:.5,sheen:.4,sheenColor:new THREE.Color(0xbcd6ff)});
const MG=new THREE.MeshPhysicalMaterial({color:CY,roughness:.35,clearcoat:.6,emissive:0x0a3048});
const MD=mat(0x161c28,{roughness:.7}), MS=mat(0x121823,{roughness:.85});

/* Tapered, slightly muscled limb from a lathe profile; hangs along -y (or +y when up). */
function limb(len,r0,r1,bulge=.12,up=false){
  const pts=[],N=14;
  pts.push(new THREE.Vector2(0,r0*.95));
  for(let k=0;k<=4;k++){const a=k/4*Math.PI/2;pts.push(new THREE.Vector2(Math.sin(a)*r0,Math.cos(a)*r0*.95))}
  for(let k=1;k<N;k++){const t=k/N,r=(r0+(r1-r0)*t)*(1+bulge*Math.sin(Math.PI*Math.min(1,t*1.35)));pts.push(new THREE.Vector2(r,-t*len))}
  for(let k=0;k<=4;k++){const a=k/4*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*r1,-len-Math.sin(a)*r1*.95))}
  const g=new THREE.LatheGeometry(pts,20);if(up)g.rotateX(Math.PI);g.computeVertexNormals();return g;
}
function seg(parent,len,r0,r1,m,o={}){
  const j=new THREE.Group();parent.add(j);
  const mesh=new THREE.Mesh(limb(len,r0,r1,o.bulge??.12,o.up),m);mesh.castShadow=true;j.add(mesh);
  if(o.sx)mesh.scale.x=o.sx;if(o.sz)mesh.scale.z=o.sz;
  const end=new THREE.Group();end.position.y=(o.up?1:-1)*len;j.add(end);
  return {j,end,mesh};
}
function torsoGeo(){ // waist to shoulders, wider at the chest and lats
  const prof=[[0,.0],[.125,.0],[.13,.05],[.125,.12],[.13,.2],[.15,.28],[.168,.36],[.175,.42],[.165,.47],[.12,.5],[.06,.52],[0,.525]];
  const g=new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),28);g.scale(1.3,1,.78);g.computeVertexNormals();return g;
}
function figure(){
  const root=new THREE.Group(),hips=new THREE.Group();root.add(hips);
  const pel=new THREE.Mesh(new THREE.SphereGeometry(.15,24,16),MS);pel.scale.set(1.2,.75,.85);pel.position.y=-.02;pel.castShadow=true;hips.add(pel);
  const band=new THREE.Mesh(new THREE.TorusGeometry(.155,.016,8,32),mat(CY,{emissive:0x0a3048}));band.rotation.x=Math.PI/2;band.scale.set(1.15,.85,1);band.position.y=.06;hips.add(band);
  // spine (abdomen) and chest share one torso mesh on the chest joint, plus an abdomen piece on the spine
  const sp={j:new THREE.Group(),end:new THREE.Group()};hips.add(sp.j);sp.end.position.y=.2;sp.j.add(sp.end);
  const ab=new THREE.Mesh(limb(.22,.13,.13,.05,true),MB);ab.scale.set(1.18,1,.8);ab.castShadow=true;sp.j.add(ab);
  const ch={j:new THREE.Group()};sp.end.add(ch.j);
  const tor=new THREE.Mesh(torsoGeo(),MB);tor.position.y=-.06;tor.castShadow=true;ch.j.add(tor);
  const hd=new THREE.Group();hd.position.y=.44;ch.j.add(hd);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.05,.062,.12,14),MB);neck.position.y=.02;neck.castShadow=true;hd.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.1,32,24),MB);head.position.set(0,.15,.005);head.scale.set(.88,1.08,.98);head.castShadow=true;hd.add(head);
  const jaw=new THREE.Mesh(new THREE.SphereGeometry(.07,24,16),MB);jaw.position.set(0,.09,.035);jaw.scale.set(1,.85,1);hd.add(jaw);
  const arm=s=>{const sh=new THREE.Group();sh.position.set(s*.205,.36,0);ch.j.add(sh);
    const delt=new THREE.Mesh(new THREE.SphereGeometry(.068,20,14),MB);delt.scale.set(1,.9,1);delt.castShadow=true;sh.add(delt);
    const ua=seg(sh,.29,.062,.05,MB,{bulge:.16}),fa=seg(ua.end,.26,.05,.038,MB,{bulge:.14});
    const wrap=new THREE.Mesh(new THREE.CylinderGeometry(.042,.04,.06,14),MD);wrap.position.y=-.005;fa.end.add(wrap);
    const fist=new THREE.Group();fist.position.y=-.075;fa.end.add(fist);
    const g=new THREE.Mesh(new THREE.SphereGeometry(.058,22,16),MG);g.scale.set(.95,1.15,1.05);g.castShadow=true;fist.add(g);
    const kn=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.07,4,10),MG);kn.rotation.z=Math.PI/2;kn.position.set(0,-.04,.03);fist.add(kn);
    const tip=new THREE.Object3D();tip.position.y=-.06;fist.add(tip);
    return {sh,el:fa.j,tip}};
  const leg=s=>{const hp=new THREE.Group();hp.position.set(s*.095,-.04,0);hips.add(hp);
    const th=seg(hp,.44,.085,.058,MB,{bulge:.1}),sn=seg(th.end,.43,.058,.04,MB,{bulge:.18});
    const sh=new THREE.Mesh(limb(.2,.095,.082,0),MS);sh.castShadow=true;th.j.add(sh); // shorts leg
    const an=new THREE.Group();sn.end.add(an);
    const ft=new THREE.Mesh(new THREE.CapsuleGeometry(.042,.15,6,12),MB);ft.rotation.x=Math.PI/2;ft.scale.set(1.05,1,.62);ft.position.set(0,-.035,.06);ft.castShadow=true;an.add(ft);
    const mk=[[0,-.06,-.05],[0,-.06,.17]].map(p=>{const o=new THREE.Object3D();o.position.set(...p);an.add(o);return o});
    const kn=new THREE.Object3D();kn.position.set(0,0,.06);th.end.add(kn);mk.push(kn);
    const tip=new THREE.Object3D();tip.position.set(0,-.03,.15);an.add(tip);
    return {hp,kn:sn.j,an,mk,tip}};
  const L=arm(1),R=arm(-1),LL=leg(1),LR=leg(-1);
  return {root,J:{pv:hips,sp:sp.j,ch:ch.j,hd,sL:L.sh,sR:R.sh,hL:LL.hp,hR:LR.hp},E:{eL:L.el,eR:R.el},K:{kL:LL.kn,kR:LR.kn},F:{fL:LL.an,fR:LR.an},
    mk:[...LL.mk,...LR.mk],tips:[L.tip,R.tip,LL.tip,LR.tip],chest:tor};
}

/* Motion trail: a fading ribbon behind whichever hand or foot is moving fastest. */
function trail(scene){
  const N=18,pos=new Float32Array(N*2*3),col=new Float32Array(N*2*4),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));
  const idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false}));
  m.frustumCulled=false;m.renderOrder=7;scene.add(m);
  const hist=[],prev=[],v=new THREE.Vector3(),side=new THREE.Vector3(),c=new THREE.Color(CY);let who=-1,heat=0;
  return {update(tips,cam){
    let best=-1,bs=0;tips.forEach((t,i)=>{t.getWorldPosition(v);if(prev[i]){const d=v.distanceTo(prev[i]);if(d>bs){bs=d;best=i}}else prev[i]=new THREE.Vector3();prev[i].copy(v)});
    heat=Math.max(0,Math.min(1,heat*.86+(bs>.03?.5:0)));
    if(bs>.03&&best!==who){who=best;hist.length=0}
    if(who>=0){tips[who].getWorldPosition(v);hist.unshift(v.clone());if(hist.length>N)hist.pop()}
    for(let i=0;i<N;i++){const p=hist[Math.min(i,hist.length-1)]||v,q=hist[Math.min(i+1,hist.length-1)]||p;
      side.subVectors(p,q).cross(cam.getWorldDirection(new THREE.Vector3())).normalize().multiplyScalar(.035*(1-i/N));
      pos.set([p.x+side.x,p.y+side.y,p.z+side.z,p.x-side.x,p.y-side.y,p.z-side.z],i*6);
      const al=hist.length>1?heat*Math.pow(1-i/N,1.6)*.85:0;col.set([c.r,c.g,c.b,al,c.r,c.g,c.b,al],i*8)}
    g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;
  }};
}

/* ---------- poses ---------- */
const V3=['pv','sp','ch','hd','sL','sR','hL','hR'],SC=['eL','eR','kL','kR'];
const G=yaw=>({r:yaw,px:0,pz:0,lift:0,pv:[0,0,0],sp:[.1,0,0],ch:[.06,0,0],hd:[.05,0,0],
  sL:[-.55,0,-.28],sR:[-.5,0,.28],eL:2.25,eR:2.35,hL:[-.32,0,.07],hR:[.28,0,-.07],kL:.38,kR:.38});
/* Poses follow standard coaching cues (FightCamp, Evolve MMA, Muay Thai Guy, Low Kick MMA, BJJ Fanatics):
   t = heel lift (onto the ball of the foot), hip y = foot pivot, pz = step. */
const P={
  // Jab: weight stays on the rear foot, small step, chin behind the lead shoulder, snap back
  jab:{sL:[-1.55,0,-.12],eL:.05,ch:[.06,-.3,0],hd:[.2,.25,0],pz:.06},
  // Cross: rear heel lifts and pivots, hips then shoulders turn, lead hand guards the chin
  cross:{sR:[-1.55,0,.12],eR:.05,pv:[0,.4,0],ch:[.06,.45,0],hd:[.15,-.3,0],hR:[.22,.5,-.07],kR:.25,tR:.7,pz:.06},
  hookLoad:{ch:[.06,.25,0],pv:[0,.1,0]},
  // Lead hook: elbow at 90°, pivot on the ball of the lead foot, body rotation does the work
  hook:{sL:[-.15,0,1.42],eL:1.57,ch:[.06,-.65,0],pv:[0,-.4,0],hd:[.15,.4,0],hL:[-.32,-.6,.07],tL:.6},
  // Body shot: bend the knees (not the waist), step in, spine stays tall, chin covered
  dip:{sp:[.22,0,0],kL:1,kR:1,hL:[-.75,0,.07],hR:[-.05,0,-.07],pz:.12,hd:[.2,0,0]},
  body:{sp:[.25,0,0],kL:1,kR:1,hL:[-.75,0,.07],hR:[-.05,.45,-.07],tR:.6,pz:.12,sR:[-1.15,0,.15],eR:.12,ch:[.1,.5,0],pv:[0,.35,0],hd:[.1,-.3,0]},
  // Roundhouse: rise on the ball of the standing foot, heel turns to the target, hip turns over, shin lands, same-side arm swings down
  rhChamber:{hR:[-1.1,0,-.3],kR:1.9,fR:.6,pv:[0,.6,0],kL:.25,hL:[-.32,-.5,.07],tL:.5,sR:[.4,0,.2],eR:.7},
  rhKick:{pv:[0,1.55,0],hR:[-.2,0,-1.45],kR:.08,fR:.8,sp:[0,0,-.35],ch:[0,-.6,0],sR:[.75,0,.35],eR:.35,kL:.12,hL:[-.32,-1.2,.07],tL:.7,hd:[.1,-.5,.2]},
  // Teep: knee up the centreline, push through with the hips, toes pulled back (ball of the foot), lean only at the end
  tpChamber:{hL:[-1.55,0,.03],kL:2.05,fL:.1,sp:[0,0,0],hR:[.12,0,-.07],kR:.3},
  tpKick:{hL:[-1.55,0,.03],kL:.05,fL:-1.2,sp:[-.18,0,0],hR:[.18,0,-.07],kR:.12,tR:.3,pz:.1},
  // Switch kick: small hop swaps the feet, kick fires the moment the new stance lands
  swap:{hL:[.28,0,.07],hR:[-.32,0,-.07]},
  lkChamber:{hL:[-1.1,0,.3],kL:1.9,fL:.6,pv:[0,-.6,0],hR:[-.32,.5,-.07],tR:.5,kR:.25,sL:[.4,0,-.2],eL:.7},
  lkKick:{pv:[0,-1.55,0],hL:[-.2,0,1.45],kL:.08,fL:.8,hR:[-.32,1.2,-.07],tR:.7,sp:[0,0,.35],ch:[0,.6,0],sL:[.75,0,-.35],eL:.35,kR:.12,hd:[.1,.5,-.2]},
  // Double-leg: level change from the knees, deep penetration step, rear knee drops, hands behind the knees, trail leg steps up and drives
  dlDrop:{kL:1.25,kR:1.15,hL:[-.95,0,.07],hR:[.05,0,-.07],sp:[.28,0,0],sL:[-.9,0,.1],sR:[-.9,0,-.1],eL:.9,eR:.9,hd:[-.2,0,0]},
  dlShoot:{pz:.55,hL:[-1.35,0,.07],kL:1.2,hR:[.45,0,-.07],kR:1.95,sp:[.75,0,0],sL:[-1.35,0,-.35],sR:[-1.35,0,.35],eL:1.25,eR:1.25,hd:[-.55,0,0]},
  dlStep:{pz:.6,hL:[-.9,0,.1],kL:1.1,hR:[-.6,0,-.15],kR:1.1,sp:[.7,0,0],sL:[-1.3,0,-.35],sR:[-1.3,0,.35],eL:1.25,eR:1.25,hd:[-.5,0,0]},
  dlDrive:{pz:.72,hL:[-.5,0,.07],kL:.6,hR:[.4,0,-.07],kR:.6,tR:.6,sp:[.55,0,0],sL:[-1.2,0,-.35],sR:[-1.2,0,.35],eL:1.2,eR:1.2,hd:[-.35,0,0]},
  // Ground and pound: high mount, knees wide, hips down, posture up to strike
  mount:{hL:[-.55,0,.45],kL:2.05,hR:[-.55,0,-.45],kR:2.05,fL:.9,fR:.9,sp:[.25,0,0],ch:[.1,0,0]},
  gR1:{sR:[-2.7,0,.25],eR:1.5,ch:[.1,-.25,0],sp:[.1,0,0]},
  gR2:{sR:[-.75,0,.1],eR:.1,ch:[.15,.45,0],sp:[.6,0,0]},
  gL1:{sL:[-2.7,0,-.25],eL:1.5,ch:[.1,.25,0],sp:[.1,0,0]},
  gL2:{sL:[-.75,0,-.1],eL:.1,ch:[.15,-.45,0],sp:[.6,0,0]},
  // Knee (flying knee uses the knee pose mid-air): plum grip (hands behind the head, forearms framing), pull the head down, stay upright, thrust the hips, toes pointed
  clinch:{sL:[-1.6,0,-.5],sR:[-1.6,0,.5],eL:1.35,eR:1.35,sp:[.1,0,0],hd:[.15,0,0],hL:[-.1,0,.07],hR:[.1,0,-.07],kL:.3,kR:.3},
  pull:{sp:[.15,0,0],eL:1.7,eR:1.7,sL:[-1.3,0,-.5],sR:[-1.3,0,.5]},
  // Uppercut (Liam Harrison): drive up from the legs, elbow bent, palm facing you. Duck leads with the head, knees bend
  upR:{sR:[-1.1,0,.15],eR:1.75,pv:[0,.35,0],ch:[.06,.35,0],tR:.5,kL:.3,kR:.3,hd:[.15,-.2,0]},
  upL:{sL:[-1.1,0,-.15],eL:1.75,pv:[0,-.3,0],ch:[.06,-.3,0],kL:.3,kR:.3,hd:[.15,.2,0]},
  duck:{kL:1.15,kR:1.15,hL:[-.85,0,.07],hR:[-.15,0,-.07],sp:[.35,0,0],hd:[.3,0,0]},
  // Left body hook (Tom Mullen): dip the left knee, pivot on the lead foot, fire the hip
  bodyL:{sp:[.25,0,0],kL:1,kR:1,hL:[-.75,-.45,.07],hR:[-.05,0,-.07],tL:.6,pz:.12,sL:[-1.15,0,-.15],eL:1.5,ch:[.1,-.5,0],pv:[0,-.35,0],hd:[.1,.3,0]},
  // Roll (Nathan Jones): bend the knees, head dips on the left, travels under the punch, comes up on the right
  rollL:{kL:1.15,kR:1,sp:[.3,0,.3],hd:[.25,0,.15],hL:[-.85,0,.07],hR:[-.15,0,-.07]},
  rollR:{kL:1,kR:1.15,sp:[.3,0,-.3],hd:[.25,0,-.15],hL:[-.85,0,.07],hR:[-.15,0,-.07]},
  // Spinning elbow: turn on the balls of both feet, head first, right arm folded tight, point of the elbow at head height
  elbow:{sR:[-1.35,0,1.25],eR:2.5,sL:[-1.2,0,-.3],eL:2.2,tL:.7,tR:.4,hd:[.05,-.6,0]},
  knee:{hR:[-1.7,0,-.05],kR:2.15,fR:1,sp:[-.05,0,0],pv:[-.15,0,0],pz:.14,kL:.1,tL:.5,sL:[-1.15,0,-.5],sR:[-1.15,0,.5],eL:1.85,eR:1.85,hd:[.35,0,0]}
};
const m=(...a)=>Object.assign({},...a);
const MOVES={
  jab:{pose:'nathan',yaw:-.6,len:2.3,k:[[0,{}],[.3,{}],[.42,P.jab],[.54,{}],[.68,P.cross],[.88,P.rollL],[1.06,P.rollR],[1.22,{}],[1.34,P.jab],[1.46,{}],[1.6,P.cross],[1.9,{}]]},
  hook:{pose:'sabir',yaw:-.4,len:2.8,k:[[0,{}],[.3,{}],[.5,m(P.hook,{pz:.22})],[.7,{pz:.22}],[.84,m(P.jab,{pz:.22})],[.98,{pz:.22}],[1.12,m(P.cross,{pz:.22})],[1.3,{pz:.22}],[1.5,m(P.jab,{pz:.02})],[1.66,{pz:.02}],[1.86,m(P.jab,{pz:-.18})],[2,{pz:-.18}],[2.2,m(P.cross,{pz:-.12})],[2.5,{}]]},
  body:{pose:'broster',yaw:-.35,len:2.3,k:[[0,{}],[.3,{}],[.42,P.jab],[.56,P.dip],[.74,P.body],[.9,P.body],[1.1,{}],[1.3,P.dip],[1.48,P.bodyL],[1.6,P.dip],[1.72,P.bodyL],[2,{}]]},
  round:{pose:'karson',yaw:-.3,len:2.1,k:[[0,{}],[.3,{}],[.42,P.jab],[.54,{}],[.66,P.cross],[.82,{}],[1,P.rhChamber],[1.2,m(P.rhKick,{hR:[-.2,0,-1.75],sp:[0,0,-.5]})],[1.33,m(P.rhKick,{hR:[-.2,0,-1.75],sp:[0,0,-.5]})],[1.52,P.rhChamber],[1.8,{}]]},
  teep:{yaw:-.4,len:2.6,k:[[0,{}],[.25,{}],[.38,P.jab],[.5,P.upR],[.64,P.cross],[.8,P.bodyL],[1,P.duck],[1.15,P.duck],[1.3,P.upR],[1.44,P.upL],[1.58,P.upR],[1.75,P.bodyL],[2.05,{}]]},
  switch:{pose:'jamie',yaw:-.3,len:2.4,k:[[0,{}],[.3,{}],[.42,m(P.swap,{lift:.1})],[.54,P.swap],[.68,P.lkChamber],[.88,P.lkKick],[1.1,P.lkKick],[1.3,P.lkChamber],[1.55,{}]]},
  shadow:{pose:'mullen',yaw:-.5,len:2.1,k:[[0,{}],[.3,{}],[.42,P.jab],[.54,{}],[.66,P.cross],[.8,P.dip],[.94,P.bodyL],[1.06,P.bodyL],[1.2,P.hook],[1.32,P.hook],[1.48,P.cross],[1.76,{}]]},
  dleg:{yaw:-.3,len:3,k:[[0,{}],[.35,{}],[.7,P.dlDrop],[1,P.dlShoot],[1.3,P.dlStep],[1.6,P.dlDrive],[1.85,P.dlDrive],[2.35,{}]]},
  gnp:{pose:'elbow',yaw:-.3,len:2.8,k:[[0,{}],[.3,{}],[.5,P.dip],[.68,P.bodyL],[.88,{}],[1.05,{sL:[-1.55,0,-.12],eL:.1}],[1.3,m(P.elbow,{r:-2.2})],[1.45,m(P.elbow,{r:-3.4})],[1.58,m(P.elbow,{r:-3.4})],[2,{r:-1.2}],[2.3,{}]]},
  knee:{pose:'fknee',yaw:-.2,len:2.2,k:[[0,{}],[.3,{}],[.5,{kL:1.3,kR:1.3,hL:[-.9,0,.07],hR:[-.6,0,-.07],sp:[.3,0,0],sL:[-.3,0,-.3],sR:[-.3,0,.3],eL:.6,eR:.6}],[.66,{lift:.3,sL:[-2.9,0,-.2],sR:[-2.9,0,.2],eL:.3,eR:.3,kL:.2,kR:.2}],[.82,m(P.knee,{lift:.42})],[.96,m(P.knee,{lift:.32})],[1.15,{kL:.9,kR:.9,hL:[-.5,0,.18],hR:[-.35,0,-.18]}],[1.45,{}]]}
};
function resolve(mv){
  const base=m(G(mv.yaw),mv.base||{});
  const ks=mv.k.map(([t,o])=>{const p=m(base,o);
    ['L','R'].forEach(s=>{if(p['f'+s]==null)p['f'+s]=-(p['h'+s][0]+p['k'+s])+(p['t'+s]||0)});return [t,p]});
  ks.push([mv.len,ks[0][1]]);return ks;
}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function sample(ks,t){
  let i=0;while(i<ks.length-2&&t>=ks[i+1][0])i++;
  const [ta,a]=ks[i],[tb,b]=ks[i+1],u=ease(Math.min(1,Math.max(0,(t-ta)/(tb-ta||1))));
  const L=(x,y)=>x+(y-x)*u,o={};
  for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,j)=>L(v,b[k][j])):L(a[k],b[k]);
  return o;
}
function apply(f,p){
  f.root.rotation.y=p.r;f.root.position.x=p.px;f.root.position.z=p.pz;
  V3.forEach(k=>f.J[k].rotation.set(...p[k]));
  f.E.eL.rotation.x=-p.eL;f.E.eR.rotation.x=-p.eR;f.K.kL.rotation.x=p.kL;f.K.kR.rotation.x=p.kR;
  f.F.fL.rotation.x=p.fL;f.F.fR.rotation.x=p.fR;
  f.root.position.y=0;f.root.updateMatrixWorld(true);
  const v=new THREE.Vector3();let lo=1e9;f.mk.forEach(o=>{o.getWorldPosition(v);lo=Math.min(lo,v.y)});
  f.root.position.y=-lo+p.lift;
}

/* ---------- real motion ----------
   pose/<clip>.json holds the fighter's body tracked frame by frame from their clip (MediaPipe Pose, 30 fps),
   cleaned and smoothed. Each bone of the mannequin points the same way as the fighter's bone in that frame,
   so reach, height, knee lift, hip turn and level changes match the video. Bone lengths stay the mannequin's.
   Each clip is turned so its punches and kicks land towards the phone, whatever the fighter was hitting.
   Joints: 0 nose, 1-2 ears, 3-4 shoulders, 5-6 elbows, 7-8 wrists, 9-10 hips, 11-12 knees, 13-14 ankles, 15-16 heels, 17-18 toes (left, right). */
const PCACHE={};
const loadPose=k=>PCACHE[k]||(PCACHE[k]=fetch(new URL('pose/'+k+'.json',import.meta.url)).then(r=>r.ok?r.json():null).catch(()=>null));
const _m=new THREE.Matrix4(),_x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3(),_v=new THREE.Vector3();
const PJ=[...Array(19)].map(()=>new THREE.Vector3()),Q={},QI=new THREE.Quaternion();
['p','ab','c','h','uaL','uaR','faL','faR','thL','thR','snL','snR','ftL','ftR'].forEach(k=>Q[k]=new THREE.Quaternion());
const basis=q=>q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));
const perp=(out,v,axis)=>out.copy(v).addScaledVector(axis,-v.dot(axis));
// y is the main axis (bone hangs along -y), z leans towards hint
function frYZ(q,y,zh,fb){_y.copy(y).normalize();perp(_z,zh,_y);if(_z.lengthSq()<1e-5)perp(_z,fb,_y);_z.normalize();_x.crossVectors(_y,_z);return basis(q)}
// y is the main axis, x leans towards hint (left side)
function frYX(q,y,xh){_y.copy(y).normalize();perp(_x,xh,_y).normalize();_z.crossVectors(_x,_y);return basis(q)}
// z is the main axis (the foot), y leans towards hint
function frZY(q,z,yh){_z.copy(z).normalize();perp(_y,yh,_z).normalize();_x.crossVectors(_y,_z);return basis(q)}
const local=(o,parent,world)=>o.quaternion.copy(parent).invert().multiply(world);
function drive(f,D,t){
  const fi=Math.min(D.n-1.001,Math.max(0,t*D.fps)),i=fi|0,u=fi-i,A=D.j[i],B=D.j[i+1]||A;
  for(let k=0;k<19;k++)PJ[k].set(A[k][0]+(B[k][0]-A[k][0])*u,A[k][1]+(B[k][1]-A[k][1])*u,A[k][2]+(B[k][2]-A[k][2])*u).multiplyScalar(.01);
  const ra=D.r[i],rb=D.r[i+1]||ra,R=k=>(ra[k]+(rb[k]-ra[k])*u)*.01,rx=R(0),rz=R(1),air=R(2);
  const V=(a,b)=>new THREE.Vector3().subVectors(PJ[a],PJ[b]);
  const hipM=new THREE.Vector3().addVectors(PJ[9],PJ[10]).multiplyScalar(.5),shM=new THREE.Vector3().addVectors(PJ[3],PJ[4]).multiplyScalar(.5);
  const up=shM.clone().sub(hipM),earM=new THREE.Vector3().addVectors(PJ[1],PJ[2]).multiplyScalar(.5);
  frYX(Q.p,up,V(9,10));frYX(Q.c,up,V(3,4));Q.ab.copy(Q.p).slerp(Q.c,.5);
  const fwdC=new THREE.Vector3(0,0,1).applyQuaternion(Q.c),fwdP=new THREE.Vector3(0,0,1).applyQuaternion(Q.p);
  frYZ(Q.h,earM.clone().sub(shM).lerp(up,.35),V(0,1).add(V(0,2)),fwdC);
  [['L',3,5,7],['R',4,6,8]].forEach(([s,sh,el,wr])=>{
    const ua=V(el,sh),fa=V(wr,el);
    frYZ(Q['ua'+s],ua.clone().negate(),fa.clone().normalize().addScaledVector(fwdC,.25),fwdC);
    frYZ(Q['fa'+s],fa.clone().negate(),_v.set(0,0,1).applyQuaternion(Q['ua'+s]),fwdC)});
  [['L',9,11,13,15,17],['R',10,12,14,16,18]].forEach(([s,hp,kn,an,he,to])=>{
    const th=V(kn,hp),sn=V(an,kn),ft=V(to,he);
    frYZ(Q['th'+s],th.clone().negate(),sn.clone().normalize().negate().addScaledVector(fwdP,.25),fwdP);
    frYZ(Q['sn'+s],sn.clone().negate(),ft,fwdP);
    frZY(Q['ft'+s],ft,sn.clone().negate().lerp(_v.set(0,1,0),.3))});
  f.root.quaternion.copy(QI);f.root.position.set(rx,0,rz);
  f.J.pv.quaternion.copy(Q.p);local(f.J.sp,Q.p,Q.ab);local(f.J.ch,Q.ab,Q.c);local(f.J.hd,Q.c,Q.h);
  local(f.J.sL,Q.c,Q.uaL);local(f.J.sR,Q.c,Q.uaR);local(f.E.eL,Q.uaL,Q.faL);local(f.E.eR,Q.uaR,Q.faR);
  local(f.J.hL,Q.p,Q.thL);local(f.J.hR,Q.p,Q.thR);local(f.K.kL,Q.thL,Q.snL);local(f.K.kR,Q.thR,Q.snR);local(f.F.fL,Q.snL,Q.ftL);local(f.F.fR,Q.snR,Q.ftR);
  f.root.updateMatrixWorld(true);let lo=1e9;f.mk.forEach(o=>{o.getWorldPosition(_v);lo=Math.min(lo,_v.y)});
  f.root.position.y=-lo+air;
}

/* ---------- labels ---------- */
function label(txt,hgt=.2){
  const F='700 84px "FSC Display", "Bebas Neue", Impact, sans-serif',T=txt.toUpperCase();
  const m=document.createElement('canvas').getContext('2d');m.font=F;const tw=Math.ceil(m.measureText(T).width);
  const c=document.createElement('canvas');c.width=tw+48;c.height=128;const x=c.getContext('2d');x.font=F;
  x.fillStyle='rgba(0,0,0,.85)';x.fillRect(0,14,c.width,100);x.fillStyle='#41c8ff';x.textAlign='center';x.textBaseline='middle';x.fillText(T,c.width/2,68);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true,fog:false,toneMapped:false}));
  s.scale.set(hgt*c.width/128,hgt,1);s.layers.set(1);s.renderOrder=9;return s;
}

/* ---------- stage ---------- */
let cur=null;
function mount(el,id){
  unmount();
  const mv=MOVES[id]||MOVES.jab;
  let R;try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'})}catch(e){return}
  R.setPixelRatio(Math.min(2,devicePixelRatio));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
  const cv=R.domElement;cv.className='c3cv';cv.setAttribute('aria-hidden','true');el.prepend(cv);el.classList.add('c3d');

  const S=new THREE.Scene();S.background=new THREE.Color(0x07090d);S.fog=new THREE.Fog(0x07090d,9,18);
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.45;pm.dispose();
  S.add(new THREE.HemisphereLight(0xcfe2ff,0x151a24,1.2));
  const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(2.5,5,3.5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-3,right:3,top:4,bottom:-2,near:.5,far:14});S.add(key);
  const rim=new THREE.DirectionalLight(CY,1.4);rim.position.set(-3,2.5,-3);S.add(rim);

  const floor=new THREE.Mesh(new THREE.CircleGeometry(6,64),mat(0x0d1118,{roughness:.95}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
  const grid=new THREE.GridHelper(12,24,0x1f2735,0x161c27);grid.position.y=.002;S.add(grid);
  const OC={x:0,z:1.1,r:3.4};
  const mat8=new THREE.Mesh(new THREE.CircleGeometry(OC.r,8),mat(0x121722,{roughness:.9}));mat8.rotation.x=-Math.PI/2;mat8.rotation.z=Math.PI/8;mat8.position.set(OC.x,.003,OC.z);mat8.receiveShadow=true;S.add(mat8);
  const oPts=[...Array(9)].map((_,i)=>{const a=i/8*Math.PI*2+Math.PI/8;return new THREE.Vector3(OC.x+Math.sin(a)*OC.r,.006,OC.z+Math.cos(a)*OC.r)});
  S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(oPts),new THREE.LineBasicMaterial({color:0x2a5a78})));
  const postM=mat(0x1d2433,{roughness:.6,metalness:.5}),fenceM=new THREE.MeshBasicMaterial({color:0x2a3447,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false});
  for(let i=0;i<8;i++){const a=oPts[i],b2=oPts[i+1];const mid=a.clone().add(b2).multiplyScalar(.5);if(a.z>OC.z+.4)continue;const post=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.7,10),postM);post.position.set(a.x,.85,a.z);S.add(post);
    if(mid.z>OC.z+.4)continue; // keep the side facing the viewer open
    const w=a.distanceTo(b2),pn=new THREE.Mesh(new THREE.PlaneGeometry(w,1.6),fenceM);pn.position.set(mid.x,.85,mid.z);pn.lookAt(OC.x,.85,OC.z);S.add(pn)}
  const ring=new THREE.Mesh(new THREE.RingGeometry(.5,.54,64),new THREE.MeshBasicMaterial({color:CY,toneMapped:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.004;S.add(ring);

  // phone on a box, at waist height, facing the fighter
  const box=new THREE.Mesh(new THREE.BoxGeometry(.42,PH.y-.1,.32),mat(0x1a202b,{roughness:.85}));box.position.set(PH.x,(PH.y-.1)/2,PH.z+.06);box.castShadow=box.receiveShadow=true;S.add(box);
  const phone=new THREE.Group();phone.position.set(PH.x,PH.y,PH.z);phone.rotation.x=-.06;phone.scale.setScalar(1.7);S.add(phone);
  const body=new THREE.Mesh(new THREE.BoxGeometry(.11,.22,.014),mat(0x0b0d12,{roughness:.3,metalness:.4}));body.castShadow=true;phone.add(body);
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry),new THREE.LineBasicMaterial({color:CY,fog:false,toneMapped:false}));phone.add(edge);
  const lens=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.006,16),mat(0x222,{metalness:.8}));lens.rotation.x=Math.PI/2;lens.position.set(-.03,.08,-.009);phone.add(lens);
  const rt=new THREE.WebGLRenderTarget(180,320);rt.texture.colorSpace=THREE.SRGBColorSpace;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.1,.2),new THREE.MeshBasicMaterial({map:rt.texture}));scr.position.z=.0075;phone.add(scr);

  const pc=new THREE.PerspectiveCamera(64,9/16,.05,30);pc.position.set(PH.x,PH.y+.05,PH.z-.02);pc.lookAt(LOOK);pc.layers.set(0);pc.updateMatrixWorld();

  // what the phone sees: frustum to the fighter's plane
  const cp=pc.position.clone(),pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{const d=new THREE.Vector3(x,y,.5).unproject(pc).sub(cp).normalize();return cp.clone().add(d.multiplyScalar((0-cp.z)/d.z))});
  const lm=new THREE.LineBasicMaterial({color:CY,transparent:true,opacity:.45,depthWrite:false,fog:false,toneMapped:false});
  const fr=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts.flatMap(p=>[cp,p])),lm);fr.layers.set(1);S.add(fr);
  const rect=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:CY,fog:false,toneMapped:false}));rect.layers.set(1);S.add(rect);
  const fill=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]]),new THREE.MeshBasicMaterial({color:CY,transparent:true,opacity:.06,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));fill.layers.set(1);S.add(fill);
  // distance line on the floor
  const dl=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(.75,.006,0),new THREE.Vector3(.75,.006,PH.z)]),new THREE.LineDashedMaterial({color:CY,dashSize:.08,gapSize:.06,toneMapped:false,fog:false}));dl.computeLineDistances();dl.layers.set(1);S.add(dl);
  const l1=label('2–3 m back',.22);l1.position.set(.75,.16,PH.z/2);S.add(l1);
  const l2=label('Phone · waist height');l2.position.set(.7,PH.y+.42,PH.z-.2);S.add(l2);
  const l3=label('Head to feet',.18);l3.position.set(0,pts[2].y+.14,0);S.add(l3);

  // head and feet marks, only in phone view (layer 2)
  [[1.86,'Head'],[.01,'Feet']].forEach(([y,t])=>{
    const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.5,y,0),new THREE.Vector3(.5,y,0)]),new THREE.LineDashedMaterial({color:CY,dashSize:.06,gapSize:.04,toneMapped:false,fog:false,depthTest:false}));
    ln.computeLineDistances();ln.layers.set(2);ln.renderOrder=8;S.add(ln);
    const lb=label(t,.14);lb.layers.set(2);lb.position.set(.68,y+(y>1?.0:.06),0);S.add(lb)});
  if(mv.prop==='mount'){const d=new THREE.Mesh(new THREE.CapsuleGeometry(.15,1.2,6,12),MD);d.rotation.x=Math.PI/2;d.position.set(0,.15,.05);d.castShadow=d.receiveShadow=true;S.add(d)}

  const f=figure();S.add(f.root);const tr=trail(S);
  f.root.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const ks=resolve(mv);let PD=null;if(mv.pose)loadPose(mv.pose).then(d=>{PD=d});

  const cam=new THREE.PerspectiveCamera(34,1,.05,40);cam.layers.enable(1);
  const ctl=new OrbitControls(cam,cv);ctl.target.set(0,.9,1.25);ctl.enablePan=false;ctl.enableZoom=false;ctl.enableDamping=true;
  ctl.minPolarAngle=.6;ctl.maxPolarAngle=1.5;
  const coarse=matchMedia('(pointer:coarse)').matches;if(coarse){ctl.enabled=false;cv.style.touchAction='pan-y'}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let user=false;ctl.addEventListener('start',()=>{user=true;el.classList.add('c3used')});
  const sway=t=>{const a=.95+(reduced?0:Math.sin(t*.22)*.3),r=6.1;cam.position.set(Math.sin(a)*r,2.55,ctl.target.z+Math.cos(a)*r);cam.lookAt(ctl.target)};
  sway(0);

  let mode='orbit',w=0,h=0,raf=0,vis=true,t0=performance.now();
  const size=()=>{const r=el.getBoundingClientRect();w=Math.max(1,r.width|0);h=Math.max(1,r.height|0);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  const ro=new ResizeObserver(size);ro.observe(el);size();
  const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting});io.observe(el);
  const tick=now=>{raf=requestAnimationFrame(tick);if(!vis||document.hidden||mode==='clip')return;
    const t=window.__c3t!=null?window.__c3t:(now-t0)/1000;
    if(PD)drive(f,PD,t%PD.dur);
    else{const p=sample(ks,t%mv.len);
      if(mv.prop!=='mount'){const bb=.07*(1+Math.sin(t*Math.PI*3.2));p.kL+=bb;p.kR+=bb;p.hL[0]-=bb*.5;p.hR[0]-=bb*.5;p.pv[1]+=.04*Math.sin(t*Math.PI*1.6)}
      apply(f,p)}f.chest.scale.setScalar(1+.012*Math.sin(t*2.1));tr.update(f.tips,mode==='orbit'?cam:pc);
    if(mode==='orbit'){if(!user)sway(t);else ctl.update();
      pc.aspect=9/16;pc.updateProjectionMatrix();R.setRenderTarget(rt);R.render(S,pc);R.setRenderTarget(null);R.render(S,cam)}
    else{pc.aspect=w/h;pc.updateProjectionMatrix();pc.layers.enable(2);R.render(S,pc);pc.layers.disable(2)}};
  raf=requestAnimationFrame(tick);

  const fl=el.querySelector('.fl'),vid=el.querySelector('video'),txt={orbit:el.dataset.c3a,phone:el.dataset.c3b,clip:fl&&fl.textContent};
  const setMode=x=>{mode=x;el.dataset.c3m=x;el.querySelectorAll('[data-c3]').forEach(b=>{b.classList.toggle('on',b.dataset.c3===x);b.setAttribute('aria-pressed',b.dataset.c3===x)});
    if(fl&&txt[x])fl.textContent=txt[x];if(vid){x==='clip'?vid.play().catch(()=>{}):vid.pause()}};
  const onClick=e=>{const b=e.target.closest('[data-c3]');if(b){e.preventDefault();setMode(b.dataset.c3)}};
  el.addEventListener('click',onClick);setMode('orbit');

  cur={el,dispose(){cancelAnimationFrame(raf);ro.disconnect();io.disconnect();el.removeEventListener('click',onClick);ctl.dispose();
    S.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){[].concat(o.material).forEach(q=>{q.map&&q.map!==rt.texture&&q.map.dispose();q.dispose()})}});
    rt.dispose();R.dispose();cv.remove();el.classList.remove('c3d','c3used');delete el.dataset.c3m}};
}
function unmount(){if(cur){try{cur.dispose()}catch(e){}cur=null}}

window.Coach3D={mount,unmount};
if(window.__c3q){const q=window.__c3q;window.__c3q=null;const el=document.querySelector(q.sel);if(el)mount(el,q.id)}
