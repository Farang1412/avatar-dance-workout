import * as THREE from './vendor/three/three.module.min.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
const mid=(a,b)=>a.clone().add(b).multiplyScalar(.5);
const norm=(a,b)=>b.clone().sub(a).normalize();
const clamp=THREE.MathUtils.clamp;
const material=(color,roughness=.7)=>new THREE.MeshStandardMaterial({color,roughness});
const sphere=new THREE.SphereGeometry(1,32,20);
const cyl=new THREE.CylinderGeometry(1,1,1,24);
const tapered=new THREE.CylinderGeometry(.85,1,1,24);
const skin=material(0xb97852), hair=material(0x35271e), shirt=material(0x9ad52b), pants=material(0x26344e), shoes=material(0xe4e7ed), dark=material(0x19242c), iris=material(0x302626), white=material(0xf8f9ef);
function mesh(g,mat,parent,x=0,y=0,z=0,sx=1,sy=1,sz=1){const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function ball(mat,parent,x,y,z,sx,sy=sx,sz=sx){return mesh(sphere,mat,parent,x,y,z,sx,sy,sz);}
function segment(m,a,b,r,d=r){m.position.copy(mid(a,b));m.quaternion.setFromUnitVectors(UP,norm(a,b));m.scale.set(r,Math.max(.001,a.distanceTo(b)),d);}
function idle(){
 const p=Array.from({length:33},()=>V());
 p[11]=V(-.23,1.25,0);p[12]=V(.23,1.25,0);p[23]=V(-.15,.77,0);p[24]=V(.15,.77,0);
 p[13]=V(-.38,1.02,.02);p[14]=V(.38,1.02,.02);p[15]=V(-.41,.79,.07);p[16]=V(.41,.79,.07);
 p[25]=V(-.16,.43,0);p[26]=V(.16,.43,0);p[27]=V(-.18,.10,0);p[28]=V(.18,.10,0);
 p[31]=V(-.18,.06,.13);p[32]=V(.18,.06,.13);p[0]=V(0,1.50,.12);p[7]=V(-.08,1.49,0);p[8]=V(.08,1.49,0);
 return p;
}
export class Avatar{
 constructor(canvas){
   this.canvas=canvas;this.scene=new THREE.Scene();
   this.renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.28;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
   this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,30);this.camera.position.set(0,1.23,5);this.camera.lookAt(0,.88,0);
   this.scene.add(new THREE.HemisphereLight(0xe4f2ff,0x687077,2.8));const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(2,4,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;this.scene.add(key);const rim=new THREE.DirectionalLight(0xaee9ff,2);rim.position.set(-2,2,-3);this.scene.add(rim);
   const floor=mesh(new THREE.CylinderGeometry(1.55,1.65,.035,100),material(0x343e50),this.scene,0,-.035,0);floor.receiveShadow=true;floor.castShadow=false;
   const ringMat=new THREE.MeshBasicMaterial({color:0x9adb3f,transparent:true,opacity:.5});const ring=new THREE.Mesh(new THREE.TorusGeometry(1.4,.008,10,100),ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=-.012;this.scene.add(ring);
   const grid=new THREE.GridHelper(6,20,0x52605d,0x293545);grid.position.y=-.061;this.scene.add(grid);
   this.figure=new THREE.Group();this.scene.add(this.figure);
   this.torso=new THREE.Group();this.figure.add(this.torso);
   this.body=mesh(new THREE.CylinderGeometry(.27,.18,.42,40),shirt,this.torso,0,-.01,0,1,1,.58);
   ball(shirt,this.torso,0,.14,0,.255,.105,.14);
   this.waist=ball(pants,this.torso,0,-.22,0,.18,.105,.115);
   const collar=mesh(new THREE.TorusGeometry(.076,.012,12,28),dark,this.torso,0,.207,.035);collar.rotation.x=-Math.PI/2;
   this.chestMark=ball(white,this.torso,-.107,.085,.139,.019,.019,.006);
   this.neck=mesh(cyl,skin,this.figure);
   this.head=new THREE.Group();this.figure.add(this.head);
   ball(skin,this.head,0,0,0,.124,.152,.116);
   ball(hair,this.head,0,.075,-.025,.132,.104,.12);
   ball(hair,this.head,-.055,.105,.025,.088,.06,.091);
   ball(hair,this.head,.048,.116,.018,.078,.045,.085);
   for(const sign of [-1,1]){
     ball(skin,this.head,sign*.12,-.006,0,.027,.043,.023);
     ball(white,this.head,sign*.047,.014,.105,.034,.022,.016);
     ball(iris,this.head,sign*.046,.014,.118,.014,.015,.008);
     const brow=ball(hair,this.head,sign*.047,.055,.104,.037,.008,.009);brow.rotation.z=sign*-.1;
   }
   ball(skin,this.head,0,-.015,.115,.024,.032,.026);
   ball(dark,this.head,0,-.066,.105,.038,.009,.008);
   this.limbs=[];
   for(let side=0;side<2;side++){
     const arm={upper:mesh(tapered,skin,this.figure),shoulder:ball(shirt,this.figure,0,0,0,.072),sleeve:mesh(cyl,shirt,this.figure),elbow:ball(skin,this.figure,0,0,0,.051),lower:mesh(tapered,skin,this.figure),hand:ball(skin,this.figure,0,0,0,.046,.07,.038)};
     const leg={upper:mesh(tapered,pants,this.figure),knee:ball(pants,this.figure,0,0,0,.075),lower:mesh(tapered,pants,this.figure),shoe:ball(shoes,this.figure,0,0,0,.085,.057,.144),sole:ball(dark,this.figure,0,0,0,.086,.025,.145)};
     this.limbs.push({arm,leg});
   }
   this.target=idle();this.points=idle();this.mirror=true;this.last=performance.now();this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas.parentElement);this.resize();this.render();
 }
 resize(){const w=this.canvas.clientWidth,h=this.canvas.clientHeight;if(!w||!h)return;const aspect=w/h,half=Math.max(1.03,.85/aspect);this.camera.left=-half*aspect;this.camera.right=half*aspect;this.camera.top=half;this.camera.bottom=-half;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);}
 reset(){this.target=idle();this.mirror=true;}
 setPose(packet){
   const raw=packet.world||packet.points;if(!raw||raw.length!==33)return;
   const s=packet.mirror?-1:1;const p=raw.map(j=>V(s*j.x*(packet.world?1:packet.aspect),-j.y,-(j.z||0)*(packet.world?1:packet.aspect)));
   const hip=mid(p[23],p[24]),shoulder=mid(p[11],p[12]);const torso=shoulder.distanceTo(hip);if(torso<.04)return;
   let scale=clamp(.48/torso,.25,5);
   if(this.scale===undefined||this.lastSource!==packet.source)this.scale=scale;else this.scale=THREE.MathUtils.lerp(this.scale,scale,.12);scale=this.scale;this.lastSource=packet.source;
   p.forEach(v=>v.sub(hip).multiplyScalar(scale));
   const feet=Math.min(p[27].y,p[28].y);const hipY=clamp(.10-feet,.25,1.02);
   const centerImg=(packet.points[23].x+packet.points[24].x)/2;
   p.forEach(v=>v.add(V(s*(centerImg-.5)*.9,hipY,0)));
   for(let i of [11,12,13,14,15,16,23,24,25,26,27,28,31,32,0,7,8]){
     if((packet.points[i]?.visibility??1)<.25&&this.target[i])p[i].copy(this.target[i]);
   }
   this.target=p;this.mirror=packet.mirror;
 }
 render(){
   requestAnimationFrame(()=>this.render());const now=performance.now(),alpha=1-Math.exp(-Math.min(.1,(now-this.last)/1000)*15);this.last=now;
   for(let i=0;i<33;i++)this.points[i].lerp(this.target[i],alpha);
   const p=this.points,sh=mid(p[11],p[12]),hip=mid(p[23],p[24]),up=norm(hip,sh);
   const right=this.mirror?norm(p[11],p[12]):norm(p[12],p[11]);const front=right.clone().cross(up).normalize();if(front.lengthSq()<.01)front.set(0,0,1);
   const axis=up.clone().cross(front).normalize(),rot=new THREE.Matrix4().makeBasis(axis,up,front);
   this.torso.position.copy(mid(sh,hip));this.torso.quaternion.setFromRotationMatrix(rot);const tw=clamp(p[11].distanceTo(p[12])/.46,.72,1.25);this.torso.scale.set(tw,clamp(sh.distanceTo(hip)/.48,.75,1.2),1);
   const headCenter=sh.clone().addScaledVector(up,.22);const trackedHead=V(p[0].x,p[0].y-.015,p[0].z-.06);if(trackedHead.distanceTo(headCenter)<.26)headCenter.lerp(trackedHead,.22);this.head.position.copy(headCenter);this.head.quaternion.setFromRotationMatrix(rot);
   segment(this.neck,sh.clone().addScaledVector(up,-.033),headCenter.clone().addScaledVector(up,-.095),.048);
   for(let i=0;i<2;i++){
     const {arm,leg}=this.limbs[i],a=p[11+i],b=p[13+i],c=p[15+i],h=p[23+i],k=p[25+i],f=p[27+i],toe=p[31+i];
     segment(arm.upper,a,b,.048);arm.shoulder.position.copy(a);const sleeveEnd=a.clone().lerp(b,.36);segment(arm.sleeve,a.clone().addScaledVector(norm(a,b),-.012),sleeveEnd,.073);arm.elbow.position.copy(b);segment(arm.lower,b,c,.037);arm.hand.position.copy(c.clone().addScaledVector(norm(b,c),.036));arm.hand.quaternion.setFromUnitVectors(UP,norm(b,c));
     segment(leg.upper,h,k,.079);leg.knee.position.copy(k);segment(leg.lower,k,f,.062);
     const dir=toe.clone().sub(f);dir.y=0;if(dir.lengthSq()<.001)dir.copy(front);dir.normalize();const angle=Math.atan2(dir.x,dir.z);
     leg.shoe.position.copy(f.clone().addScaledVector(dir,.048).add(V(0,-.038,0)));leg.shoe.rotation.y=angle;leg.sole.position.copy(leg.shoe.position).add(V(0,-.041,0));leg.sole.rotation.y=angle;
   }
   this.renderer.render(this.scene,this.camera);
 }
}
