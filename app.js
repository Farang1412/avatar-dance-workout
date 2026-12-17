const $ = id => document.getElementById(id);
const mode = new URLSearchParams(location.search).get('view') === 'avatar' ? 'avatar' : 'camera';
const channel = new BroadcastChannel('motion-studio-v1');
const tick = () => Date.now();
const format = ms => { const sec = Math.floor(Math.max(0,ms)/1000); return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'); };
$(mode+'Page').hidden=false; $(mode+'Nav').classList.add('active');
document.title=(mode==='avatar'?'Avatar':'Camera')+' · Motion Studio';
function connect(status,on){$('connection').textContent=status;$('connectionDot').classList.toggle('on',on);}
function tagged(el,text,on){el.textContent=text;el.classList.toggle('on',on);}
function post(data){channel.postMessage({...data, sentAt:tick()});}
const links=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[27,29],[29,31],[27,31],[24,26],[26,28],[28,30],[30,32],[28,32],[15,17],[15,19],[15,21],[16,18],[16,20],[16,22],[0,7],[0,8]];
const clean=p=>p.map(j=>({x:j.x,y:j.y,z:j.z??0,visibility:j.visibility??1}));
const confidence=p=>[11,12,13,14,15,16,23,24,25,26,27,28].reduce((n,i)=>n+(p[i]?.visibility??0),0)/12;
if(mode==='camera') initCamera(); else initAvatar();

function initCamera(){
 const v=$('video'), canvas=$('overlay'), ctx=canvas.getContext('2d');
 let landmarker, loading,stream,clipUrl,source='none',token=0,lastVideoTime=-1,lastFrame=0,samples=[],lastPose=null,elapsed=0,started=null,statusText='Position your whole body within the frame for best results.', connectedAt=0;
 const msg=(text,error=false)=>{$('message').textContent=text;$('message').classList.toggle('error',error);};
 const setControls=()=>{ $('stop').disabled=source==='none'; $('startCamera').disabled=source==='loading'; $('demo').disabled=source==='loading'; $('videoFile').disabled=source==='loading';};
 const setSource=(value)=>{source=value; tagged($('sourceBadge'),value==='none'?'STANDBY':value.toUpperCase(),value!=='none'&&value!=='loading');setControls();};
 const timeNow=()=>elapsed+(started===null?0:tick()-started);
 function sendState(){post({type:'state',source,mirror:$('mirror').checked,timer:{elapsed:timeNow(),running:started!==null}});}
 channel.onmessage=e=>{if(e.data.type==='avatar-alive'){connectedAt=tick();sendState(); if(lastPose)post(lastPose);}};
 setInterval(()=>{sendState();connect(tick()-connectedAt<6500?'Avatar connected':'Open avatar window',tick()-connectedAt<6500);$('timer').textContent=format(timeNow());},300);
 $('timerToggle').onclick=()=>{if(started===null){started=tick();$('timerToggle').textContent='Pause';}else{elapsed=timeNow();started=null;$('timerToggle').textContent='Start';}sendState();};
 $('timerReset').onclick=()=>{started=null;elapsed=0;$('timerToggle').textContent='Start';$('timer').textContent='00:00';sendState();};
 $('mirror').onchange=()=>{v.classList.toggle('mirrored',$('mirror').checked);canvas.classList.toggle('mirrored',$('mirror').checked);if(lastPose){lastPose.mirror=$('mirror').checked;post(lastPose);}sendState();};
 $('mirror').onchange(); $('skeleton').onchange=()=>{if(!$('skeleton').checked)ctx.clearRect(0,0,canvas.width,canvas.height);};
 function clearPose(){ctx.clearRect(0,0,canvas.width,canvas.height);lastPose=null;$('confidence').textContent='—';post({type:'lost'});tagged($('trackBadge'),'● No pose detected',false);}
 function release(){token++;stream?.getTracks().forEach(t=>t.stop());stream=null;v.pause();v.srcObject=null;v.removeAttribute('src');v.load();if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl=null;v.classList.remove('visible');$('emptyStage').hidden=false;lastVideoTime=-1;samples=[];$('fps').textContent='—';clearPose();setSource('none');tagged($('trackBadge'),'● Waiting for input',false);sendState();}
 $('stop').onclick=()=>{release();msg('Stopped. Select a source to continue.');};
 window.addEventListener('pagehide',()=>{stream?.getTracks().forEach(t=>t.stop());post({type:'lost'});});
 async function model(){
   if(landmarker)return landmarker;
   if(!loading)loading=(async()=>{const {FilesetResolver,PoseLandmarker}=await import('./vendor/mediapipe/vision_bundle.mjs');const vision=await FilesetResolver.forVisionTasks('./vendor/mediapipe/wasm'); const config={baseOptions:{modelAssetPath:'./models/pose_landmarker_lite.task',delegate:'GPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45,minTrackingConfidence:.45};try{return await PoseLandmarker.createFromOptions(vision,config)}catch(e){console.warn('GPU unavailable, switching to CPU',e);config.baseOptions.delegate='CPU';return await PoseLandmarker.createFromOptions(vision,config)}})().then(x=>landmarker=x).catch(e=>{loading=null;throw e});
   return loading;
 }
 async function start(kind,file){
   release();const id=token;setSource('loading');msg('Loading the local AI model… this can take a few seconds.');
   try{
     if(kind==='camera'){if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera requires localhost or HTTPS.');const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:960},height:{ideal:540},facingMode:'user'},audio:false});if(id!==token){s.getTracks().forEach(t=>t.stop());return;}stream=s;v.srcObject=s;}
     else{clipUrl=URL.createObjectURL(file);v.src=clipUrl;v.loop=true;}
     await v.play();if(id!==token)return;
     v.classList.add('visible');$('emptyStage').hidden=true;await model();if(id!==token)return;
     setSource(kind);msg(kind==='camera'?'Keep your entire body visible. Your movement is now sent to the avatar.':'This clip loops and its motion is sent to the avatar.');sendState();
   }catch(e){if(id!==token)return;console.error(e);release();msg(e.name==='NotAllowedError'?'Camera access denied. Allow camera permission and try again.':e.name==='NotFoundError'?'No camera was found. Try a video file.':'Could not start: '+e.message,true);}
 }
 $('startCamera').onclick=()=>start('camera');
 $('videoFile').onchange=e=>{const file=e.target.files[0];if(file)start('video',file);e.target.value='';};
 $('demo').onclick=()=>{release();setSource('demo');$('emptyStage').hidden=true;msg('Sample motion is generated locally for testing the two-window connection. No camera is being used.');sendState();};
 function draw(p,w,h){if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.clearRect(0,0,w,h);if(!$('skeleton').checked)return;ctx.lineWidth=Math.max(3,w/230);ctx.strokeStyle='#c3f83e';ctx.lineCap='round';for(const [a,b] of links){if(p[a].visibility<.35||p[b].visibility<.35)continue;ctx.beginPath();ctx.moveTo(p[a].x*w,p[a].y*h);ctx.lineTo(p[b].x*w,p[b].y*h);ctx.stroke();}ctx.fillStyle='#fff';for(const i of [0,11,12,13,14,15,16,23,24,25,26,27,28]){const j=p[i];if(j.visibility<.35)continue;ctx.beginPath();ctx.arc(j.x*w,j.y*h,Math.max(3,w/160),0,Math.PI*2);ctx.fill();}}
 function emit(p,world,w,h){const score=confidence(p);$('confidence').textContent=Math.round(score*100)+'%';tagged($('trackBadge'),'● '+(source==='demo'?'Sample pose':'Pose detected'),true);draw(p,w,h);lastPose={type:'pose',points:clean(p),world:world?.length?clean(world):null,aspect:w/h,mirror:$('mirror').checked,source};post(lastPose);}
 function frame(){
   if(source==='none'||source==='loading')return;
   try {
    if(source==='demo'){const p=demoPose(performance.now()/1000);emit(p,null,960,600);}
    else{if(!landmarker||v.readyState<2||v.currentTime===lastVideoTime)return;lastVideoTime=v.currentTime;const result=landmarker.detectForVideo(v,performance.now());const p=result.landmarks?.[0];if(p?.length===33&&confidence(p)>.35)emit(p,result.worldLandmarks?.[0],v.videoWidth,v.videoHeight);else clearPose();}
    const t=performance.now();samples.push(t);samples=samples.filter(s=>t-s<1000);$('fps').textContent=samples.length+' fps';lastFrame=t;
   }catch(e){console.error(e);release();msg('Tracking stopped: '+e.message,true);}
 }
 setInterval(frame,42);
 setControls();sendState();
}

function demoPose(t){
 const p=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:1}));const s=Math.sin(t*2.7), c=Math.cos(t*2.7),x=.5+.06*s, y=.48+.025*c;
 const put=(i,a,b,z=0)=>p[i]={x:a,y:b,z,visibility:1};
 put(23,x+.055,y);put(24,x-.055,y);
 put(11,x+.10,y-.23);put(12,x-.10,y-.23);
 put(0,x,y-.38);put(7,x+.045,y-.35);put(8,x-.045,y-.35);
 put(13,x+.17,y-.15+.12*s,-.03);put(14,x-.17,y-.15-.12*s,-.03);
 put(15,x+.20+.035*c,y-.26+.19*s,-.06);put(16,x-.20-.035*c,y-.26-.19*s,-.06);
 for(const i of [17,19,21])p[i]={...p[15]};for(const i of [18,20,22])p[i]={...p[16]};
 put(25,x+.09+.04*s,y+.20);put(26,x-.09+.04*s,y+.20);
 put(27,x+.13+.035*s,y+.41);put(28,x-.13+.035*s,y+.41);
 for(const [a,b] of [[29,27],[31,27],[30,28],[32,28]])p[a]={...p[b],y:p[b].y+.02};
 return p;
}
async function initAvatar(){
 let avatar, latest=null, poseAt=0, heartbeat=0, timer={elapsed:0,running:false,at:tick()}, activeSource='none';
 $('fullscreen').onclick=()=>{const el=$('avatarStage');if(document.fullscreenElement)document.exitFullscreen();else el.requestFullscreen?.().catch(()=>{});};
 channel.onmessage=e=>{const d=e.data;
   if(d.type==='pose'){latest=d;poseAt=tick();heartbeat=poseAt;activeSource=d.source; if(avatar)avatar.setPose(d);}
   if(d.type==='lost'){latest=null;poseAt=0;avatar?.reset();}
   if(d.type==='state'){heartbeat=tick();activeSource=d.source;timer={...d.timer,at:tick()};}
 };
 setInterval(()=>{post({type:'avatar-alive'});const alive=tick()-heartbeat<6500,tracked=alive&&tick()-poseAt<5000;connect(alive?'Camera connected':'Waiting for camera',alive);tagged($('avatarBadge'),tracked?(activeSource==='demo'?'SAMPLE MOTION':'LIVE TRACKING'):'WAITING',tracked);tagged($('avatarStatus'),tracked?'● '+(activeSource==='demo'?'Sample motion':'Live motion'):'● Waiting for a pose',tracked);$('avatarHint').hidden=tracked;$('avatarHint').textContent=alive?'Start camera or choose a video. Keep your whole body visible.':'Open the camera window and start tracking.';$('avatarTimer').textContent=format(timer.elapsed+(alive&&timer.running?tick()-timer.at:0));if(!tracked&&latest){latest=null;avatar?.reset();}},300);
 try{const {Avatar}=await import('./avatar.js');avatar=new Avatar($('avatarCanvas'));if(latest)avatar.setPose(latest);}catch(e){console.error(e);$('avatarHint').textContent='3D rendering unavailable. Use Chrome or Edge with hardware acceleration enabled.';$('avatarHint').hidden=false;}
}
