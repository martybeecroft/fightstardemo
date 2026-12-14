import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';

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
  const sp={j:new THREE.Group(),end:new THREE.Group()};sp.j.position.set(0,.123,.036);hips.add(sp.j);sp.end.position.set(0,.239,.014);sp.j.add(sp.end);
  const ab=new THREE.Mesh(limb(.22,.13,.13,.05,true),MB);ab.scale.set(1.18,1,.8);ab.castShadow=true;sp.j.add(ab);
  const ch={j:new THREE.Group()};sp.end.add(ch.j);
  const tor=new THREE.Mesh(torsoGeo(),MB);tor.position.y=-.06;tor.castShadow=true;ch.j.add(tor);
  const hd=new THREE.Group();hd.position.set(0,.209,-.048);ch.j.add(hd);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.05,.062,.12,14),MB);neck.position.y=.02;neck.castShadow=true;hd.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.1,32,24),MB);head.position.set(0,.15,.005);head.scale.set(.88,1.08,.98);head.castShadow=true;hd.add(head);
  const jaw=new THREE.Mesh(new THREE.SphereGeometry(.07,24,16),MB);jaw.position.set(0,.09,.035);jaw.scale.set(1,.85,1);hd.add(jaw);
  const arm=s=>{const sh=new THREE.Group();sh.position.set(s*.212,.144,-.072);ch.j.add(sh);
    const delt=new THREE.Mesh(new THREE.SphereGeometry(.068,20,14),MB);delt.scale.set(1,.9,1);delt.castShadow=true;sh.add(delt);
    const ua=seg(sh,.251,.062,.05,MB,{bulge:.16}),fa=seg(ua.end,.243,.05,.038,MB,{bulge:.14});
    const wrap=new THREE.Mesh(new THREE.CylinderGeometry(.042,.04,.06,14),MD);wrap.position.y=-.005;fa.end.add(wrap);
    const fist=new THREE.Group();fist.position.y=-.075;fa.end.add(fist);
    // boxing glove: padded mitt (thicker over the back of the hand, +z), knuckle pad, thumb on the inside (-x for the left)
    const g=new THREE.Mesh(new THREE.SphereGeometry(.058,24,18),MG);g.scale.set(.92,1.12,1.08);g.position.z=.006;g.castShadow=true;fist.add(g);
    const kn=new THREE.Mesh(new THREE.CapsuleGeometry(.034,.05,6,12),MG);kn.rotation.z=Math.PI/2;kn.position.set(0,-.045,.012);kn.castShadow=true;fist.add(kn);
    const th=new THREE.Mesh(new THREE.CapsuleGeometry(.019,.045,4,10),MG);th.position.set(-s*.05,-.012,-.012);th.rotation.set(-.35,0,s*.35);th.castShadow=true;fist.add(th);
    const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.048,.044,.045,16),MD);cuff.position.y=.04;cuff.userData.keep=1;fist.add(cuff);
    const tip=new THREE.Object3D();tip.position.y=-.06;fist.add(tip);
    return {sh,el:fa.j,tip}};
  const leg=s=>{const hp=new THREE.Group();hp.position.set(s*.114,.022,.007);hips.add(hp);
    const th=seg(hp,.429,.085,.058,MB,{bulge:.1}),sn=seg(th.end,.459,.058,.04,MB,{bulge:.18});
    const sh=new THREE.Mesh(limb(.2,.095,.082,0),MS);sh.castShadow=true;th.j.add(sh); // shorts leg
    const an=new THREE.Group();sn.end.add(an);
    const ft=new THREE.Mesh(new THREE.CapsuleGeometry(.042,.15,6,12),MB);ft.rotation.x=Math.PI/2;ft.scale.set(1.05,1,.62);ft.position.set(0,-.035,.06);ft.castShadow=true;an.add(ft);
    const mk=[[0,-.086,-.045],[0,-.086,.2]].map(p=>{const o=new THREE.Object3D();o.position.set(...p);an.add(o);return o});
    const kn=new THREE.Object3D();kn.position.set(0,0,.06);th.end.add(kn);mk.push(kn);
    const tip=new THREE.Object3D();tip.position.set(0,-.06,.19);an.add(tip);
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
  sL:[-.62,-.38,-.25],sR:[-.58,.4,.25],eL:2.2,eR:2.3,hL:[-.32,0,.07],hR:[.28,0,-.07],kL:.38,kR:.38});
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
  rollL:{kL:1.15,kR:1,sp:[.3,0,-.3],hd:[.25,0,-.15],hL:[-.85,0,.07],hR:[-.15,0,-.07]},
  rollR:{kL:1,kR:1.15,sp:[.3,0,.3],hd:[.25,0,.15],hL:[-.85,0,.07],hR:[-.15,0,-.07]},
  // Spinning elbow: turn on the balls of both feet, head first, right arm folded tight, point of the elbow at head height
  elbow:{sR:[-1.35,0,1.25],eR:2.5,sL:[-1.2,0,-.3],eL:2.2,tL:.7,tR:.4,hd:[.05,-.6,0]},
  knee:{hR:[-1.7,0,-.05],kR:2.15,fR:1,sp:[.08,0,0],pv:[-.15,0,0],pz:.14,kL:.1,tL:.5,sL:[-1.2,0,-.1],eL:.45,hd:[.3,0,0]},
  /* ---- from the technical breakdown (the steps written for each clip) ---- */
  // Hook feint: starts the left hook (shoulder and hip turn) and stops short, weight centred
  feint:{sL:[-.55,0,.75],eL:1.75,ch:[.06,-.35,0],pv:[0,-.15,0],hd:[.15,.25,0]},
  // Hip load: right hand drops to body height, rear foot on its ball, right hip turns forward; left hand stays at the chin
  hipLoad:{sR:[-.15,0,.2],eR:1.45,pv:[0,.3,0],ch:[.06,.15,0],tR:.4,hR:[.22,.3,-.07]},
  // Low slip left: knees bend, head moves to the left off the centre line, right hand covers the head, left hand at waist height
  slipL:{kL:.85,kR:.7,hL:[-.7,0,.07],hR:[-.05,0,-.07],sp:[.2,0,-.3],ch:[.06,0,-.12],hd:[.1,0,-.1],sL:[-.35,0,-.2],eL:1.4,sR:[-.75,0,.3],eR:2.35,tR:.5},
  // Kick set-up: weight onto the lead leg, rear foot pushes off, right arm starts to swing down, left arm reaches out
  rhSet:{pv:[0,.25,0],ch:[.06,.1,0],sR:[.15,0,.25],eR:1.1,sL:[-1.2,0,-.15],eL:.7,kL:.45,hL:[-.4,-.25,.07],hR:[.2,.2,-.07],kR:.35,tR:.6},
  // Check (left shin): lead knee up and bent, shin turned out, standing leg slightly bent, hands at the chin
  checkL:{hL:[-1.25,-.35,.45],kL:1.85,fL:.3,kR:.5,hR:[-.15,0,-.07]},
  // Catch: left arm wraps the kicking leg close to the body, right hand loaded by the chin
  catchL:{sL:[-.25,0,.3],eL:1.85,ch:[.06,.25,0],pv:[0,.1,0],kL:.5,kR:.5},
  // Spinning elbow: set-up (left hand reaches out straight, weight onto the lead leg), turn (head first, right arm folded tight)
  elSet:{sL:[-1.5,0,-.05],eL:.1,ch:[.06,-.2,0],kL:.5,hL:[-.45,0,.07],tR:.4},
  elTurn:{hd:[.05,-.9,0],sR:[-1.1,0,.9],eR:2.5,sL:[-1,0,-.3],eL:1.9,tL:.8,tR:.5},
  // Flying knee: load (deep knees, hands low), drive (legs straighten, arms swing forward), jump (arms above the head, tall), land (feet wide)
  fkLoad:{kL:1.3,kR:1.3,hL:[-.9,0,.07],hR:[-.6,0,-.07],sp:[.3,0,0],sL:[-.3,0,-.3],sR:[-.3,0,.3],eL:.6,eR:.6},
  fkDrive:{kL:.6,kR:.6,hL:[-.45,0,.07],hR:[-.3,0,-.07],sp:[.15,0,0],sL:[-1.4,0,-.15],sR:[-1.4,0,.15],eL:.5,eR:.5,tL:.8,tR:.8},
  fkJump:{sL:[-2.9,0,-.2],sR:[-2.9,0,.2],eL:.3,eR:.3,kL:.2,kR:.5,hR:[-.6,0,-.07],fL:.7,fR:.7,sp:[-.05,0,0]},
  fkLand:{kL:.9,kR:.9,hL:[-.5,0,.18],hR:[-.35,0,-.18],sp:[.15,0,0]}
};
// kicks: the left arm reaches out for balance and distance while the right arm swings down and back
Object.assign(P.rhChamber,{sL:[-1.3,0,-.1],eL:.55});Object.assign(P.rhKick,{sL:[-1.35,0,-.1],eL:.4});
P.rhHigh=Object.assign({},P.rhKick,{hR:[-.2,0,-1.8],sp:[0,0,-.5],hd:[.1,-.5,.3]});
P.rhLow=Object.assign({},P.rhKick,{hR:[-.15,0,-.95],kR:.12,pv:[0,1.25,0],sp:[0,0,-.15],kL:.3});
P.crossC=Object.assign({},P.cross,{sL:P.catchL.sL,eL:P.catchL.eL});
const m=(...a)=>Object.assign({},...a);
const MOVES={
  jab:{pose:'nathan',yaw:-.6,len:2.3,k:[[0,{}],[.3,{}],[.42,P.jab],[.54,{}],[.68,P.cross],[.88,P.rollL],[1.06,P.rollR],[1.22,{}],[1.34,P.jab],[1.46,{}],[1.6,P.cross],[1.9,{}]]},
  hook:{pose:'sabir',yaw:-.4,len:2.8,k:[[0,{}],[.3,{}],[.5,m(P.hook,{pz:.22})],[.7,{pz:.22}],[.84,m(P.jab,{pz:.22})],[.98,{pz:.22}],[1.12,m(P.cross,{pz:.22})],[1.3,{pz:.22}],[1.5,m(P.jab,{pz:.02})],[1.66,{pz:.02}],[1.86,m(P.jab,{pz:-.18})],[2,{pz:-.18}],[2.2,m(P.cross,{pz:-.12})],[2.5,{}]]},
  body:{pose:'broster',yaw:-.35,len:2.3,k:[[0,{}],[.3,{}],[.42,P.jab],[.56,P.dip],[.74,P.body],[.9,P.body],[1.1,{}],[1.3,P.dip],[1.48,P.bodyL],[1.6,P.dip],[1.72,P.bodyL],[2,{}]]},
  round:{pose:'karson',yaw:-.3,len:2.1,k:[[0,{}],[.3,{}],[.42,P.jab],[.54,{}],[.66,P.cross],[.82,{}],[1,P.rhChamber],[1.2,m(P.rhKick,{hR:[-.2,0,-1.75],sp:[0,0,-.5]})],[1.33,m(P.rhKick,{hR:[-.2,0,-1.75],sp:[0,0,-.5]})],[1.52,P.rhChamber],[1.8,{}]]},
  // Liam Harrison rapid-fire uppercut combo, timed to the breakdown: jab .8, uppercut .93, hook feint 1.1, cross 1.3, body hook 1.53,
  // duck 1.8, uppercuts 1.95/2.07/2.23, body shot 2.43, duck 2.6, uppercuts 2.8/2.9/3.08, body shot 3.33
  teep:{yaw:0,len:3.9,plant:1,k:[[0,{}],[.7,{}],[.8,P.jab],[.87,{}],[.93,P.upR],[1,{}],[1.1,m(P.hookLoad,{ch:[.06,-.4,0],pv:[0,-.25,0],sL:[-.4,0,.9],eL:1.6})],[1.2,{}],
    [1.3,P.cross],[1.4,{}],[1.53,P.bodyL],[1.62,{}],[1.8,P.duck],[1.86,m(P.duck,{kL:.8,kR:.8,sp:[.25,0,0]})],[1.95,P.upR],[2.01,{}],[2.07,P.upL],[2.14,{}],[2.23,P.upR],[2.3,{}],
    [2.43,P.bodyL],[2.5,{}],[2.6,P.duck],[2.7,m(P.duck,{kL:.8,kR:.8,sp:[.25,0,0]})],[2.8,P.upR],[2.85,{}],[2.9,P.upL],[2.97,{}],[3.08,P.upR],[3.18,{}],[3.33,P.bodyL],[3.43,{}],[3.9,{}]]},
  switch:{pose:'jamie',yaw:-.3,len:2.4,k:[[0,{}],[.3,{}],[.42,m(P.swap,{lift:.1})],[.54,P.swap],[.68,P.lkChamber],[.88,P.lkKick],[1.1,P.lkKick],[1.3,P.lkChamber],[1.55,{}]]},
  shadow:{pose:'mullen',yaw:-.5,len:2.1,k:[[0,{}],[.3,{}],[.42,P.jab],[.54,{}],[.66,P.cross],[.8,P.dip],[.94,P.bodyL],[1.06,P.bodyL],[1.2,P.hook],[1.32,P.hook],[1.48,P.cross],[1.76,{}]]},
  // footwork plan [time, x, z, lift? (0 = drag along the floor)] per foot (left = lead): penetration step, rear knee drops as the back foot trails in, back foot steps up under the hips, reset
  dleg:{yaw:0,len:3,feet:[[[0,.21,.22],[.75,.21,.22],[1,.21,.78],[1.9,.21,.78],[2.2,.21,.22]],[[0,-.17,-.32],[.8,-.17,-.32],[1,-.17,0,0],[1.3,-.17,0],[1.5,-.17,.5],[2.25,-.17,.5],[2.6,-.17,-.32]]],k:[[0,{}],[.35,{}],[.7,P.dlDrop],[1,P.dlShoot],[1.3,P.dlStep],[1.6,P.dlDrive],[1.85,P.dlDrive],[2.35,{}]]},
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
  f.root.position.y=0;f.root.updateMatrixWorld(true);rigFix(f);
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
/* ---------- skinned body ----------
   A rigged human body (Universal Base Characters by Quaternius, CC0) wears the motion. The simple rig above still does
   all the work (tracked motion, planted feet, IK); every frame each body bone copies the world rotation of its rig
   joint. The rig's proportions are the body's own, so feet and hands land where the rig puts them. */
let BODY=null;
const loadBody=()=>BODY||(BODY=Promise.all([new GLTFLoader().loadAsync(new URL('body/fighter.gltf',import.meta.url).href),
  new THREE.TextureLoader().loadAsync(new URL('body/fighter_n.jpg',import.meta.url).href).catch(()=>null)]).catch(()=>null));
function dressBody(f,g,nm){
  const sc=cloneSkinned(g.scene),B={};let mesh=null;
  sc.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isSkinnedMesh)mesh=o});if(!mesh||!B.pelvis)return null;
  // studio skin with the body's muscle detail; dark shorts and a cyan waistband painted on by height
  const geo=mesh.geometry,pos=geo.attributes.position,col=new Float32Array(pos.count*3),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){const y=pos.getY(i),x=Math.abs(pos.getX(i));
    c.set(y>.6&&y<1.03&&x<.26?(y>1.005?CY:0x10141c):0xe9edf3);c.toArray(col,i*3)}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  if(nm){nm.flipY=false;nm.colorSpace=THREE.NoColorSpace}
  mesh.material=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.46,clearcoat:.3,clearcoatRoughness:.55,sheen:.35,sheenColor:new THREE.Color(0xbcd6ff),
    normalMap:nm||null,normalScale:new THREE.Vector2(.9,.9)});
  mesh.castShadow=true;mesh.frustumCulled=false;
  sc.updateMatrixWorld(true);
  const W=n=>B[n].getWorldQuaternion(new THREE.Quaternion()),P=n=>B[n].getWorldPosition(new THREE.Vector3());
  // hands sit inside the gloves: shrink the body's own hands into the wrist so no fingers poke through
  for(const sd of ['l','r'])B[`hand_${sd}`].scale.setScalar(.45);
  sc.updateMatrixWorld(true);
  // each body bone's rest rotation, relative to the frame the rig would have in that rest pose
  const fr=(n,ch,zh)=>{const q=new THREE.Quaternion();if(!ch)return q;frYZ(q,P(n).sub(P(ch)),zh,new THREE.Vector3(0,0,1));return q};
  const up=new THREE.Vector3(0,1,0),fw=new THREE.Vector3(0,0,1),wq=o=>o.getWorldQuaternion(new THREE.Quaternion());
  const map=[['pelvis',null,null,()=>wq(f.J.pv)],['spine_01',null,null,()=>wq(f.J.sp)],['spine_02',null,null,()=>wq(f.J.sp).slerp(wq(f.J.ch),.5)],
    ['spine_03',null,null,()=>wq(f.J.ch)],['neck_01',null,null,()=>wq(f.J.ch).slerp(wq(f.J.hd),.5)],['Head',null,null,()=>wq(f.J.hd)]];
  for(const [sd,S] of [['l','L'],['r','R']])map.push(
    [`upperarm_${sd}`,`lowerarm_${sd}`,fw,()=>wq(f.J['s'+S])],[`lowerarm_${sd}`,`hand_${sd}`,up,()=>wq(f.E['e'+S])],[`hand_${sd}`,`middle_01_${sd}`,up,()=>wq(f.E['e'+S])],
    [`thigh_${sd}`,`calf_${sd}`,fw,()=>wq(f.J['h'+S])],[`calf_${sd}`,`foot_${sd}`,fw,()=>wq(f.K['k'+S])],[`foot_${sd}`,null,null,()=>wq(f.F['f'+S])]);
  const D=map.map(([n,ch,zh,get])=>({b:B[n],get,o:fr(n,ch,zh).invert().multiply(W(n))})).filter(d=>d.b);
  const drv=new Map(D.map(d=>[d.b,d])),order=[];B.root.traverse(o=>{if(o.isBone)order.push(o)});
  const pelRest=P('pelvis'),thRest=P('thigh_l').add(P('thigh_r')).multiplyScalar(.5).sub(pelRest),pelQ0=W('pelvis').invert();
  const WQ=new Map(),pq=new THREE.Quaternion(),hm=new THREE.Vector3(),hr=new THREE.Vector3();
  f.root.traverse(o=>{if(o.isMesh&&o.material!==MG&&!o.userData.keep)o.visible=false});
  const sync=()=>{
    for(const b of order){const par=b.parent&&b.parent.isBone?WQ.get(b.parent):sc.quaternion;const d=drv.get(b);
      if(d){const w=d.get().multiply(d.o);b.quaternion.copy(par).invert().multiply(w);WQ.set(b,w)}else WQ.set(b,par.clone().multiply(b.quaternion))}
    // hips: the body's hip joints sit on the rig's hip joints
    f.J.hL.getWorldPosition(hm);f.J.hR.getWorldPosition(hr);hm.add(hr).multiplyScalar(.5);
    pq.copy(WQ.get(B.pelvis)).multiply(pelQ0);B.pelvis.position.copy(hm).sub(thRest.clone().applyQuaternion(pq));
    if(B.pelvis.parent!==sc&&B.pelvis.parent.isBone){B.pelvis.parent.updateMatrixWorld(true);B.pelvis.parent.worldToLocal(B.pelvis.position)}};
  return {scene:sc,sync};
}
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
// smooth curve through the tracked frames (Catmull-Rom), so motion between frames has no corners
const cr=(a,b,c,d,u)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
function drive(f,D,t){
  const fi=Math.min(D.n-1.001,Math.max(0,t*D.fps)),i=fi|0,u=fi-i,ix=k=>D.j[Math.min(D.n-1,Math.max(0,k))];
  const P0=ix(i-1),A=ix(i),B=ix(i+1),P3=ix(i+2);
  for(let k=0;k<19;k++)PJ[k].set(cr(P0[k][0],A[k][0],B[k][0],P3[k][0],u),cr(P0[k][1],A[k][1],B[k][1],P3[k][1],u),cr(P0[k][2],A[k][2],B[k][2],P3[k][2],u)).multiplyScalar(.01);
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
    // fist roll: in guard the fists are vertical (backs of the hands outwards); as the arm reaches full extension the
    // fist turns over, palm down, knuckles flat to the target, the way a straight punch lands
    const sd=s=='L'?1:-1,ext=_v.subVectors(PJ[wr],PJ[sh]).length()/(ua.length()+fa.length()||1),w=Math.min(1,Math.max(0,(ext-.8)/.16));
    const hint=new THREE.Vector3(1,0,0).applyQuaternion(Q.c).multiplyScalar(sd).lerp(_x.set(0,1,0),w*w*(3-2*w));
    frYZ(Q['fa'+s],fa.clone().negate(),hint,fwdC)});
  [['L',9,11,13,15,17],['R',10,12,14,16,18]].forEach(([s,hp,kn,an,he,to])=>{
    const th=V(kn,hp),sn=V(an,kn),ft=V(to,he);
    frYZ(Q['th'+s],th.clone().negate(),sn.clone().normalize().negate().addScaledVector(fwdP,.25),fwdP);
    frYZ(Q['sn'+s],sn.clone().negate(),ft,fwdP);
    frZY(Q['ft'+s],ft,sn.clone().negate().lerp(_v.set(0,1,0),.3))});
  f.root.quaternion.copy(QI);f.root.position.set(rx,0,rz);
  f.J.pv.quaternion.copy(Q.p);local(f.J.sp,Q.p,Q.ab);local(f.J.ch,Q.ab,Q.c);local(f.J.hd,Q.c,Q.h);
  local(f.J.sL,Q.c,Q.uaL);local(f.J.sR,Q.c,Q.uaR);local(f.E.eL,Q.uaL,Q.faL);local(f.E.eR,Q.uaR,Q.faR);
  local(f.J.hL,Q.p,Q.thL);local(f.J.hR,Q.p,Q.thR);local(f.K.kL,Q.thL,Q.snL);local(f.K.kR,Q.thR,Q.snR);local(f.F.fL,Q.snL,Q.ftL);local(f.F.fR,Q.snR,Q.ftR);
  if(D.mix)D.mix(f,t);
  f.root.updateMatrixWorld(true);rigFix(f);let lo=1e9;f.mk.forEach(o=>{o.getWorldPosition(_v);lo=Math.min(lo,_v.y)});
  if(D.g){const g=D.g[i]+(D.g[Math.min(D.n-1,i+1)]-D.g[i])*u;f.root.position.y=g+air}else f.root.position.y=-lo+air;
  return lo;
}
/* The breakdown leads, the video fills in. Each clip carries its doc timeline (pose/<clip>.json: doc = technique poses at
   the breakdown's times; wa / wl = per frame, how much of the tracked arms / legs to keep, 0 where the tracker disagrees
   with the doc about which side strikes; tl = most the hips may tilt; wt = trunk, 60 % video except in rolls, ducks, slips and dips where the doc's
   trunk leads). Hips, travel and turning always come from the video; the limbs follow the doc's technique wherever the tracking can't be trusted. Joint limits run after the blend. */
const _e=new THREE.Euler(),_qd=new THREE.Quaternion(),XA=new THREE.Vector3(1,0,0);
function docMix(D,yaw){
  const ks=resolve({yaw,len:D.dur,k:D.doc.map(([t,n])=>[t,n==='g'?{}:P[n]||{}])});
  return (f,t)=>{const p=sample(ks,t),fi=Math.min(D.n-1,Math.max(0,t*D.fps)),i=fi|0,u=fi-i,
    W=a=>1-(a[i]+((a[i+1]??a[i])-a[i])*u)/100,wa=W(D.wa),wl=W(D.wl),wt=D.wt?W(D.wt):.4;
    const E=(o,v,w)=>o.quaternion.slerp(_qd.setFromEuler(_e.set(v[0],v[1],v[2])),w),X=(o,a,w)=>o.quaternion.slerp(_qd.setFromAxisAngle(XA,a),w);
    if(D.tl){// the hips stay level in stance; they tilt only for kicks, knees, jumps and spins
      const mx=(D.tl[i]+((D.tl[i+1]??D.tl[i])-D.tl[i])*u)*DEG,up=AY.clone().applyQuaternion(f.J.pv.quaternion),a=Math.acos(clampN(up.y,-1,1));
      if(a>mx){const tgt=up.clone().lerp(AY,1-mx/a).normalize();f.J.pv.quaternion.premultiply(_qd.setFromUnitVectors(up,tgt))}}
    E(f.J.sp,p.sp,wt);E(f.J.ch,p.ch,wt);E(f.J.hd,p.hd,Math.max(.5,wt));
    E(f.J.sL,p.sL,wa);E(f.J.sR,p.sR,wa);X(f.E.eL,-p.eL,wa);X(f.E.eR,-p.eR,wa);
    E(f.J.hL,p.hL,wl);E(f.J.hR,p.hR,wl);X(f.K.kL,p.kL,wl);X(f.K.kR,p.kR,wl);X(f.F.fL,p.fL,wl);X(f.F.fR,p.fR,wl)};
}
// Ground height for every frame, worked out once and smoothed (about 0.1 s), so the body doesn't bob when
// the lowest point switches from one foot to the other.
function groundFor(f,D){
  const g=[];for(let i=0;i<D.n;i++)g.push(-drive(f,D,i/D.fps));
  const R=4,sg=2.2,w=[...Array(2*R+1)].map((_,k)=>Math.exp(-((k-R)**2)/(2*sg*sg)));
  return g.map((_,i)=>{let s=0,ws=0;for(let k=-R;k<=R;k++){const j=(i+k+g.length)%g.length;s+=g[j]*w[k+R];ws+=w[k+R]}return s/ws});
}

/* ---------- human joint limits ----------
   Applied to every pose before the feet are planted, whatever produced it (tracked motion, the breakdown's technique
   poses, or a blend). Normal adult ranges (AAOS-style norms) with a little room for trained fighters:
   - elbows and knees are hinges: they bend one way only, up to 150°, and never past straight
   - a straight arm or leg has no bend to say which way it faces, so its roll stays at the natural default
     (knees point over the toes) instead of guessing; a bent one faces its bend, within ±85° at the shoulder, ±45° at the hip
   - forearm roll stays within ±90° of a thumb-up fist (full palm-down to palm-up)
   - ankle: toes up 45° (bent-knee stance), pointed 55°, turned ±30°, tilted ±25°
   - spine twist ±55° (past that the hips turn with the shoulders), lean back 30° / forward 75°, side 35°
   - neck turn ±75°, nod ±50°, tilt ±40° */
const DEG=Math.PI/180,clampN=(v,a,b)=>Math.min(b,Math.max(a,v)),sstep=(a,b,x)=>{const t=clampN((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const AY=new THREE.Vector3(0,1,0),AZ=new THREE.Vector3(0,0,1);
const wqN=o=>o.getWorldQuaternion(new THREE.Quaternion()),wpN=o=>o.getWorldPosition(new THREE.Vector3());
const setW=(o,w)=>{o.quaternion.copy(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(w));o.updateMatrixWorld(true)};
const perpN=(v,n)=>v.clone().addScaledVector(n,-v.dot(n));
const sAngN=(a,b,n)=>Math.atan2(new THREE.Vector3().crossVectors(a,b).dot(n),a.dot(b));
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const _eu=new THREE.Euler(0,0,0,'YXZ');
function clampLocal(q,y,x,z){_eu.setFromQuaternion(q,'YXZ');const e=_eu.y-clampN(_eu.y,y[0],y[1]);
  _eu.set(clampN(_eu.x,x[0],x[1]),clampN(_eu.y,y[0],y[1]),clampN(_eu.z,z[0],z[1]),'YXZ');q.setFromEuler(_eu);return e}
function rigFix(f){
  f.root.updateMatrixWorld(true);
  const dir=(a,b)=>wpN(b).sub(wpN(a)).normalize(),S={};
  for(const [s,i] of [['L',0],['R',1]]){const fq=wqN(f.F['f'+s]);
    S[s]={ua:dir(f.J['s'+s],f.E['e'+s]),fa:dir(f.E['e'+s],f.tips[i]),th:dir(f.J['h'+s],f.K['k'+s]),sn:dir(f.K['k'+s],f.F['f'+s]),
      back:AZ.clone().applyQuaternion(wqN(f.E['e'+s])),ftZ:AZ.clone().applyQuaternion(fq),ftY:AY.clone().applyQuaternion(fq)}}
  // trunk and neck
  const P=wqN(f.J.pv),C=wqN(f.J.ch),H=wqN(f.J.hd);
  let L=P.clone().invert().multiply(C);const ex=clampLocal(L,[-55*DEG,55*DEG],[-30*DEG,75*DEG],[-35*DEG,35*DEG]);
  if(ex)P.multiply(new THREE.Quaternion().setFromAxisAngle(AY,ex));C.copy(P).multiply(L);
  L=C.clone().invert().multiply(H);clampLocal(L,[-75*DEG,75*DEG],[-50*DEG,50*DEG],[-40*DEG,40*DEG]);H.copy(C).multiply(L);
  setW(f.J.pv,P);setW(f.J.sp,P.clone().slerp(C,.5));setW(f.J.ch,C);setW(f.J.hd,H);
  const Q=new THREE.Quaternion();
  for(const [s,sd] of [['L',1],['R',-1]]){
    // arm: roll from the elbow's bend when bent, natural default when straight; elbow a hinge
    const {ua,fa,back}=S[s],y=ua.clone().negate(),cy=AY.clone().applyQuaternion(C),cz=AZ.clone().applyQuaternion(C);
    const zDef=cz.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(cy,y)).normalize();
    const bend=Math.acos(clampN(ua.dot(fa),-1,1)),bp=perpN(fa,y);let a=0;
    if(bp.lengthSq()>1e-6)a=sstep(12*DEG,40*DEG,bend)*sAngN(zDef,bp.normalize(),y);a=clampN(a,-85*DEG,85*DEG);
    const z=zDef.clone().applyAxisAngle(y,a);frYZ(Q,y,z,cz);setW(f.J['s'+s],Q);
    const x=new THREE.Vector3().crossVectors(y,z);let fd=perpN(fa,x);if(fd.lengthSq()<1e-6)fd.copy(ua);fd.normalize();
    let t=Math.acos(clampN(fd.dot(ua),-1,1));if(fd.dot(z)<0)t=0;t=Math.min(t,150*DEG);
    fd=ua.clone().multiplyScalar(Math.cos(t)).addScaledVector(z,Math.sin(t));
    const yf=fd.clone().negate(),lat=perpN(x.clone().multiplyScalar(sd),yf).normalize(),bk=perpN(back,yf);
    let r=bk.lengthSq()>1e-6?sAngN(lat,bk.normalize(),yf):0;r=clampN(r,-90*DEG,90*DEG);
    frYZ(Q,yf,lat.applyAxisAngle(yf,r),z);setW(f.E['e'+s],Q);
    // leg: knee over the toes when straight, follows its bend when bent, hip roll ±45°; knee a hinge; ankle in range
    {const v=S[s].th.clone().applyQuaternion(P.clone().invert());let r=Math.hypot(v.y,v.z),ph=Math.atan2(v.z,-v.y);
      if(ph<-35*DEG&&-v.y>-.2){v.y=-r*Math.cos(-35*DEG);v.z=r*Math.sin(-35*DEG)}
      const ab=Math.atan2(v.x*sd,Math.hypot(v.y,v.z));if(ab<-35*DEG){const q=Math.hypot(v.y,v.z)||1e-6,nx=Math.sin(-35*DEG),nq=Math.cos(-35*DEG);v.x=nx*sd;v.y*=nq/q;v.z*=nq/q}
      S[s].th.copy(v.normalize().applyQuaternion(P))}
    const {th,sn,ftZ,ftY}=S[s],yl=th.clone().negate(),py=AY.clone().applyQuaternion(P),pz=AZ.clone().applyQuaternion(P);
    const zD=pz.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(py,yl)).normalize();
    const kb=Math.acos(clampN(th.dot(sn),-1,1)),toes=perpN(ftZ,yl),bpl=perpN(sn.clone().negate(),yl);
    let at=toes.lengthSq()>1e-4?sAngN(zD,toes.normalize(),yl):0;
    if(bpl.lengthSq()>1e-6)at+=sstep(12*DEG,40*DEG,kb)*wrapA(sAngN(zD,bpl.normalize(),yl)-at);
    at=clampN(at,-45*DEG,45*DEG);const zl=zD.clone().applyAxisAngle(yl,at);frYZ(Q,yl,zl,pz);setW(f.J['h'+s],Q);
    const xl=new THREE.Vector3().crossVectors(yl,zl);let sd2=perpN(sn,xl);if(sd2.lengthSq()<1e-6)sd2.copy(th);sd2.normalize();
    let k=Math.acos(clampN(sd2.dot(th),-1,1));if(sd2.dot(zl)>0)k=0;k=Math.min(k,150*DEG);
    sd2=th.clone().multiplyScalar(Math.cos(k)).addScaledVector(zl,-Math.sin(k));
    const Qs=new THREE.Quaternion();frYZ(Qs,sd2.clone().negate(),zl,pz);setW(f.K['k'+s],Qs);
    const Qf=new THREE.Quaternion();frZY(Qf,ftZ,ftY);const Lf=Qs.clone().invert().multiply(Qf);
    clampLocal(Lf,[-30*DEG,30*DEG],[-45*DEG,55*DEG],[-25*DEG,25*DEG]);setW(f.F['f'+s],Qs.clone().multiply(Lf));
  }
  f.root.updateMatrixWorld(true);
}
// after the feet are planted: the knee is a hinge. Each leg bone is turned only about its own line (hip-knee for the
// thigh, knee-ankle for the shin), so no joint moves and planted feet stay put: the knee faces its bend (or the toes
// when the leg is straight, hip roll within ±45° of neutral), and the shin carries no twist against the thigh.
const _rq=new THREE.Quaternion();
function legHinge(f){const P=wqN(f.J.pv),pz=AZ.clone().applyQuaternion(P),py=AY.clone().applyQuaternion(P);
  for(const [s,si] of [['L',0],['R',1]]){const H=wpN(f.J['h'+s]),A=wpN(f.F['f'+s]),Fw=wqN(f.F['f'+s]);let K=wpN(f.K['k'+s]);
    const lo=Math.min(wpN(f.mk[si*3]).y,wpN(f.mk[si*3+1]).y);
    if(lo<.05){// planted: a bent knee tracks over the toes (swing it about the hip-ankle line, within 20° of the toes)
      const ax=A.clone().sub(H).normalize(),kd=perpN(K.clone().sub(H),ax),toe=perpN(AZ.clone().applyQuaternion(Fw),ax);
      if(kd.length()>.02&&toe.lengthSq()>.04){const ph=sAngN(kd.normalize(),toe.normalize(),ax),ex=ph-clampN(ph,-20*DEG,20*DEG);
        if(Math.abs(ex)>1e-4){_rq.setFromAxisAngle(ax,ex);const Wt=wqN(f.J['h'+s]),Ws=wqN(f.K['k'+s]);setW(f.J['h'+s],_rq.clone().multiply(Wt));setW(f.K['k'+s],_rq.clone().multiply(Ws));K=wpN(f.K['k'+s])}}}
    const th=K.clone().sub(H).normalize(),sn=A.clone().sub(K).normalize(),y=th.clone().negate();
    const zD=pz.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(py,y)).normalize();
    const toes=perpN(AZ.clone().applyQuaternion(Fw),y),bp=perpN(sn.clone().negate(),y),kb=Math.acos(clampN(th.dot(sn),-1,1));
    let at=toes.lengthSq()>1e-4?sAngN(zD,toes.normalize(),y):0;
    if(bp.lengthSq()>1e-6)at+=sstep(12*DEG,40*DEG,kb)*wrapA(sAngN(zD,bp.normalize(),y)-at);
    const z=zD.clone().applyAxisAngle(y,clampN(at,-45*DEG,45*DEG));
    const Wt=wqN(f.J['h'+s]),Ws=wqN(f.K['k'+s]),zc=perpN(AZ.clone().applyQuaternion(Wt),th);
    if(zc.lengthSq()>1e-8){_rq.setFromAxisAngle(th,sAngN(zc.normalize(),perpN(z,th).normalize(),th));setW(f.J['h'+s],_rq.multiply(Wt))}
    const zt=AZ.clone().applyQuaternion(wqN(f.J['h'+s])),zs=perpN(AZ.clone().applyQuaternion(Ws),sn),zw=perpN(zt,sn);
    if(zs.lengthSq()>1e-8&&zw.lengthSq()>1e-8)_rq.setFromAxisAngle(sn,sAngN(zs.normalize(),zw.normalize(),sn));else _rq.identity();
    setW(f.K['k'+s],_rq.multiply(Ws));
    // in the air the foot follows the shin, within the ankle's range; planted it keeps its place on the floor
    if(lo<.05){// planted: the foot points within 30° of the knee (turned about the vertical, so the sole stays flat)
      const kz=perpN(AZ.clone().applyQuaternion(wqN(f.J['h'+s])),AY),fz=perpN(AZ.clone().applyQuaternion(Fw),AY);
      if(kz.lengthSq()>.01&&fz.lengthSq()>.01){const ps=sAngN(kz.normalize(),fz.normalize(),AY),ex=ps-clampN(ps,-30*DEG,30*DEG);if(ex)Fw.premultiply(_rq.setFromAxisAngle(AY,-ex))}
      setW(f.F['f'+s],Fw)}else{const Qs=wqN(f.K['k'+s]),L=Qs.clone().invert().multiply(Fw);clampLocal(L,[-30*DEG,30*DEG],[-45*DEG,55*DEG],[-25*DEG,25*DEG]);setW(f.F['f'+s],Qs.multiply(L))}}}
/* ---------- planted feet ----------
   A foot on the floor must not slide. Once per move, every frame is posed and each foot's contact stretches are
   found (sole within 5 cm of the floor, foot not swinging). During a stretch the ankle is pinned to one spot on the
   floor, and the leg reaches it by bending at the knee (two-bone IK), easing in and out over 3 frames.
   The same solve keeps every knee bending forwards, the way the foot points. */
const _H=new THREE.Vector3(),_K=new THREE.Vector3(),_A=new THREE.Vector3(),_T=new THREE.Vector3(),_P=new THREE.Vector3(),_F=new THREE.Vector3(),_N=new THREE.Vector3();
const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_wt=new THREE.Quaternion(),_ws=new THREE.Quaternion(),_wf=new THREE.Quaternion(),_wp=new THREE.Quaternion();
const _d1=new THREE.Vector3(),_d2=new THREE.Vector3();
function legIK(f,LK,t){
  f.root.updateMatrixWorld(true);
  const fi=LK?((t%LK.len)+LK.len)%LK.len*30:0,i=Math.min(LK?LK.n-1:0,fi|0);
  // if a planted foot is out of the leg's reach, lower the hips just enough to reach it (no hanging feet)
  // (worked out once per move in reachDowns and smoothed, so the hips never drop suddenly)
  if(LK&&LK.down){const u=fi-i,d=LK.down[i]+(LK.down[(i+1)%LK.n]-LK.down[i])*u;if(d>0){f.root.position.y-=d;f.root.updateMatrixWorld(true)}}
  for(const s of [0,1]){
    const hp=s?f.J.hR:f.J.hL,kn=s?f.K.kR:f.K.kL,an=s?f.F.fR:f.F.fL;
    hp.getWorldPosition(_H);kn.getWorldPosition(_K);an.getWorldPosition(_A);f.tips[2+s].getWorldPosition(_F);
    _T.copy(_A);const lk=LK&&LK.a[s][i];if(lk&&lk[3]>0)_T.lerp(_P.set(lk[0],lk[1],lk[2]),lk[3]);
    for(let pass=0;pass<2;pass++){
    if(pass){// second pass: a sole below the floor is lifted out; a planted sole hovering above it is pressed down
      let lo=1e9;f.mk.slice(s*3,s*3+2).forEach(o=>{o.getWorldPosition(_d1);lo=Math.min(lo,_d1.y)});
      const pw=lk&&!lk[4]?lk[3]:0;if(lo>=-.002&&(pw<=0||lo<.004))break;if(lo>0)lo*=pw;
      hp.getWorldPosition(_H);kn.getWorldPosition(_K);an.getWorldPosition(_A);f.tips[2+s].getWorldPosition(_F);_T.copy(_A);_T.y-=lo}
    const a=_K.distanceTo(_H),b=_A.distanceTo(_K),d=_N.subVectors(_T,_H),L=Math.max(Math.abs(a-b)+1e-3,Math.min(d.length(),a+b-1e-3));d.normalize();
    // knee direction: the tracked knee, with its forward part made to match the way the foot points
    const pole=_P.subVectors(_K,_H);pole.addScaledVector(d,-pole.dot(d));
    _F.sub(_A);_F.y=0;_F.addScaledVector(d,-_F.dot(d));if(_F.lengthSq()>1e-6){_F.normalize();const fw=pole.dot(_F);if(fw<0)pole.addScaledVector(_F,-2*fw)}
    if(pole.lengthSq()<1e-8)pole.copy(_F);pole.normalize();
    const along=(a*a-b*b+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-along*along));
    const nK=new THREE.Vector3().copy(_H).addScaledVector(d,along).addScaledVector(pole,h),nA=new THREE.Vector3().copy(_H).addScaledVector(d,L);
    hp.getWorldQuaternion(_wt);kn.getWorldQuaternion(_ws);an.getWorldQuaternion(_wf);hp.parent.getWorldQuaternion(_wp);
    _q1.setFromUnitVectors(_d1.subVectors(_K,_H).normalize(),_d2.subVectors(nK,_H).normalize());
    _q2.setFromUnitVectors(_d1.subVectors(_A,_K).normalize().applyQuaternion(_q1),_d2.subVectors(nA,nK).normalize());
    _wt.premultiply(_q1);_ws.premultiply(_q1).premultiply(_q2);
    if(LK&&LK.flat&&lk&&!lk[4]&&lk[3]>0){// hand-made moves: a planted foot sits flat, pointing the way it pointed
      _d1.set(0,0,1).applyQuaternion(_wf);_d1.y=0;if(_d1.lengthSq()>1e-6){_d1.normalize();_y.set(0,1,0);_z.copy(_d1);_x.crossVectors(_y,_z);_q2.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));_wf.slerp(_q2,lk[3])}}
    hp.quaternion.copy(_wp).invert().multiply(_wt);kn.quaternion.copy(_wt).invert().multiply(_ws);an.quaternion.copy(_ws).invert().multiply(_wf);
    f.root.updateMatrixWorld(true);
    }
  }
}
// how far the hips must lower in each frame for the planted feet to be reachable, smoothed over ~0.1 s
function reachDowns(f,pose,LK){
  const D=[];for(let i=0;i<LK.n;i++){pose(i/30);f.root.updateMatrixWorld(true);let down=0;
    for(const s of [0,1]){const lk=LK.a[s][i];if(!lk||lk[3]<=0)continue;
      const hp=s?f.J.hR:f.J.hL,kn=s?f.K.kR:f.K.kL,an=s?f.F.fR:f.F.fL;hp.getWorldPosition(_H);kn.getWorldPosition(_K);an.getWorldPosition(_A);
      let so=1e9;f.mk.slice(s*3,s*3+2).forEach(o=>{o.getWorldPosition(_P);so=Math.min(so,_P.y)});so=_A.y-so; // ankle height above the sole, as the foot is angled now
      const r=(_K.distanceTo(_H)+_A.distanceTo(_K))*.985,dx=lk[0]-_H.x,dz=lk[2]-_H.z,v=Math.sqrt(Math.max(0,r*r-dx*dx-dz*dz)),cur=_H.y-(lk[4]||LK.flat?lk[1]:so);
      if(cur>v)down=Math.max(down,(cur-v)*lk[3])}
    D.push(down)}
  // smooth, but never by less than needed nearby: take a running max over +-3 frames first, then a Gaussian
  const n=D.length,M=D.map((_,i)=>{let m=0;for(let k=-3;k<=3;k++)m=Math.max(m,D[(i+k+n)%n]);return m});
  const R=5,sg=2.5,w=[...Array(2*R+1)].map((_,k)=>Math.exp(-((k-R)**2)/(2*sg*sg)));
  LK.down=M.map((_,i)=>{let a=0,ws=0;for(let k=-R;k<=R;k++){a+=M[(i+k+n)%n]*w[k+R];ws+=w[k+R]}return a/ws});return LK;
}
// planted-foot targets from a hand-written footwork plan: feet glide between spots with a small lift
function planLocks(plan,len){
  const n=Math.round(len*30);
  const a=plan.map(K=>{const out=[];for(let i=0;i<n;i++){const t=i/30;let k=0;while(k<K.length-1&&t>=K[k+1][0])k++;
    const A=K[k],B=K[k+1]||K[0],tb=K[k+1]?B[0]:len+K[0][0],u=Math.min(1,Math.max(0,(t-A[0])/(tb-A[0]||1)));
    const moving=Math.hypot(B[1]-A[1],B[2]-A[2])>.02,sm=moving?u*u*(3-2*u):0,lift=B[3]===0?0:.07;
    out.push([A[1]+(B[1]-A[1])*sm,.06+(moving?Math.sin(Math.PI*u)*lift:0),A[2]+(B[2]-A[2])*sm,1,moving&&lift&&u>0&&u<1?1:0])}return out});
  return {len,n,a};
}
// contact stretches for each foot, from the move as posed without IK
function footLocks(f,pose,len,always){
  const n=Math.max(2,Math.round(len*30)),rec=[[],[]],v=new THREE.Vector3();
  for(let i=0;i<n;i++){pose(i/30);f.root.updateMatrixWorld(true);
    [0,1].forEach(s=>{const an=s?f.F.fR:f.F.fL;an.getWorldPosition(v);let lo=1e9;f.mk.slice(s*3,s*3+2).forEach(o=>{o.getWorldPosition(_P);lo=Math.min(lo,_P.y)});rec[s].push([v.x,v.y,v.z,lo])})}
  const a=[0,1].map(s=>{const R=rec[s],out=Array(n).fill(null);
    const on=R.map((r,i)=>{const p=R[(i-1+n)%n],q=R[(i+1)%n],sp=Math.hypot(q[0]-p[0],q[2]-p[2])/2;return always||(r[3]<.06&&sp<.25)});
    const seg=[];let i=0;while(i<n){if(!on[i]){i++;continue}let j=i;while(j<n&&on[j])j++;const L=j-i;
      if(L>=4){const xs=R.slice(i,j).map(r=>r[0]).sort((x,y)=>x-y),zs=R.slice(i,j).map(r=>r[2]).sort((x,y)=>x-y),
        hy=R.slice(i,j).map(r=>r[1]-r[3]).sort((x,y)=>x-y);seg.push({i,j,T:[xs[L>>1],hy[L>>1],zs[L>>1]],in:5,out:5})}
      i=j}
    // short steps between two planted spots (and across the loop point): the foot glides from one spot to the next
    // on a smooth curve, lifting only as much as the fighter's foot did
    seg.forEach((A,k)=>{if(seg.length<2&&!(A.i===0&&A.j===n))return;const B=seg[(k+1)%seg.length],gap=(B.i-A.j+n)%n;if(gap>12||(seg.length<2))return;
      // a foot that rises well off the floor in the gap is kicking or kneeing, not stepping: leave it free
      let up=0;for(let g=0;g<gap;g++)up=Math.max(up,R[(A.j+g)%n][3]);if(up>.15)return;
      A.out=0;B.in=0;for(let g=0;g<gap;g++){const u=(g+1)/(gap+1),sm=u*u*(3-2*u),fi=(A.j+g)%n,r=R[fi];
        out[fi]=[A.T[0]+(B.T[0]-A.T[0])*sm,A.T[1]+(B.T[1]-A.T[1])*sm+Math.sin(Math.PI*u)*Math.min(.08,Math.max(.02,Math.hypot(B.T[0]-A.T[0],B.T[2]-A.T[2])*.3)),A.T[2]+(B.T[2]-A.T[2])*sm,1,1]}});
    seg.forEach(A=>{const L=A.j-A.i;if(L===n){A.in=A.out=0}for(let k=0;k<L;k++){const e=Math.min(A.in?(k+1)/A.in:1,A.out?(L-k)/A.out:1),w=Math.min(1,e);out[A.i+k]=[...A.T,w*w*(3-2*w)]}});
    return out});
  return {len,n,a};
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

  const f=figure();S.add(f.root);const tr=trail(S);let BD=null,dead=false;
  loadBody().then(r=>{if(!r||dead)return;const d=dressBody(f,r[0],r[1]);if(d){BD=d;S.add(d.scene)}});
  f.root.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const ks=resolve(mv);let PD=null,LK=null;
  // pose the figure at time t (real motion if loaded, else keyframes with a light fighting bounce)
  const pose=t=>{if(PD){drive(f,PD,((t%PD.dur)+PD.dur)%PD.dur);return}
    const p=sample(ks,((t%mv.len)+mv.len)%mv.len);
    if(mv.prop!=='mount'){const w=Math.PI*2/mv.len*Math.max(1,Math.round(mv.len*1.6)),bb=.07*(1+Math.sin(t*w));p.kL+=bb;p.kR+=bb;p.hL[0]-=bb*.5;p.hR[0]-=bb*.5;p.pv[1]+=.04*Math.sin(t*w/2)}
    apply(f,p);
    if(KG){const fi=(((t%mv.len)+mv.len)%mv.len)*30,i=Math.min(KG.length-1,fi|0),u=fi-i;f.root.position.y=KG[i]+(KG[(i+1)%KG.length]-KG[i])*u+p.lift}};
  const plant=t=>{pose(t);legIK(f,LK,t);legHinge(f)};
  // keyframed moves: ground height worked out once and smoothed, so heel lifts don't make the body jump
  let KG=null;if(mv.prop!=='mount'){const n=Math.round(mv.len*30),g=[];for(let i=0;i<n;i++){pose(i/30);g.push(f.root.position.y-(sample(ks,i/30).lift||0))}
    const R=4,sg=2.2,w=[...Array(2*R+1)].map((_,k)=>Math.exp(-((k-R)**2)/(2*sg*sg)));
    KG=g.map((_,i)=>{let a=0,ws=0;for(let k=-R;k<=R;k++){a+=g[(i+k+n)%n]*w[k+R];ws+=w[k+R]}return a/ws})}
  if(mv.prop!=='mount'){const lk=mv.feet?planLocks(mv.feet,mv.len):footLocks(f,pose,mv.len,mv.plant);lk.flat=1;LK=reachDowns(f,pose,lk)}
  if(mv.pose)loadPose(mv.pose).then(d=>{if(!d)return;if(d.doc&&!d.mix)d.mix=docMix(d,mv.yaw);if(!d.g)d.g=groundFor(f,d);PD=d;LK=reachDowns(f,pose,footLocks(f,pose,d.dur,0))});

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
    if(mv.prop==='mount')pose(t);else plant(t);if(BD)BD.sync();f.chest.scale.setScalar(1+.012*Math.sin(t*2.1));tr.update(f.tips,mode==='orbit'?cam:pc);
    if(mode==='orbit'){const cc=window.__c3cam;if(cc){cam.position.set(...cc.p);cam.lookAt(...cc.l)}else if(!user)sway(t);else ctl.update(); // __c3cam: checks only
      pc.aspect=9/16;pc.updateProjectionMatrix();R.setRenderTarget(rt);R.render(S,pc);R.setRenderTarget(null);R.render(S,cam)}
    else{// window.__c3yaw (checks only): view from the original video camera's direction
      const vy=window.__c3yaw;if(vy!=null)pc.position.set(Math.sin(vy)*PH.z,PH.y+.05,Math.cos(vy)*PH.z);else pc.position.set(PH.x,PH.y+.05,PH.z-.02);pc.lookAt(LOOK);
      pc.aspect=w/h;pc.updateProjectionMatrix();pc.layers.enable(2);R.render(S,pc);pc.layers.disable(2)}};
  raf=requestAnimationFrame(tick);

  const fl=el.querySelector('.fl'),vid=el.querySelector('video'),txt={orbit:el.dataset.c3a,phone:el.dataset.c3b,clip:fl&&fl.textContent};
  const setMode=x=>{mode=x;el.dataset.c3m=x;el.querySelectorAll('[data-c3]').forEach(b=>{b.classList.toggle('on',b.dataset.c3===x);b.setAttribute('aria-pressed',b.dataset.c3===x)});
    if(fl&&txt[x])fl.textContent=txt[x];if(vid){x==='clip'?vid.play().catch(()=>{}):vid.pause()}};
  const onClick=e=>{const b=e.target.closest('[data-c3]');if(b){e.preventDefault();setMode(b.dataset.c3)}};
  el.addEventListener('click',onClick);setMode('orbit');

  // read-only probe for checks: poses the figure at time t and returns joint positions in metres
  const probe=t=>{if(mv.prop==='mount')pose(t);else plant(t);f.root.updateMatrixWorld(true);
    const P=o=>o.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(4));
    return {len:PD?PD.dur:mv.len,data:!!PD,hips:P(f.J.pv),chest:P(f.J.ch),head:P(f.J.hd),sh:[P(f.J.sL),P(f.J.sR)],hipJ:[P(f.J.hL),P(f.J.hR)],
      knee:[P(f.K.kL),P(f.K.kR)],ankle:[P(f.F.fL),P(f.F.fR)],hands:[P(f.tips[0]),P(f.tips[1])],toes:[P(f.tips[2]),P(f.tips[3])],mk:f.mk.map(P),
      rot:Object.fromEntries([['pv',f.J.pv],['sp',f.J.sp],['ch',f.J.ch],['hd',f.J.hd],['sL',f.J.sL],['sR',f.J.sR],['eL',f.E.eL],['eR',f.E.eR],['hL',f.J.hL],['hR',f.J.hR],['kL',f.K.kL],['kR',f.K.kR],['fL',f.F.fL],['fR',f.F.fR]].map(([k,o])=>[k,o.getWorldQuaternion(new THREE.Quaternion()).toArray().map(v=>+v.toFixed(5))]))}};
  cur={el,probe,dispose(){dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();el.removeEventListener('click',onClick);ctl.dispose();
    S.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){[].concat(o.material).forEach(q=>{q.map&&q.map!==rt.texture&&q.map.dispose();q.dispose()})}});
    rt.dispose();R.dispose();cv.remove();el.classList.remove('c3d','c3used');delete el.dataset.c3m}};
}
function unmount(){if(cur){try{cur.dispose()}catch(e){}cur=null}}

window.Coach3D={mount,unmount,probe:t=>cur&&cur.probe?cur.probe(t):null};
if(window.__c3q){const q=window.__c3q;window.__c3q=null;const el=document.querySelector(q.sel);if(el)mount(el,q.id)}
