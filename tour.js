import * as T from './vendor/three.module.min.js'
import {RoundedBoxGeometry} from './vendor/round.js'

export function tour(container){
 const renderer=new T.WebGLRenderer({antialias:true})
 const canvas=renderer.domElement
 canvas.setAttribute("aria-hidden","true")
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4))
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(45,1,.05,40)
 scene.background=new T.Color(0x281611)
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 const black=0x17161a,brass=0xc48a42,blue=0x075676,cream=0xf4e4cd,wood=0x814425
 function group(parent,x,y,z){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function mesh(parent,geometry,color,x,y,z){
 const mat=color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:color===brass?.32:.72,metalness:color===brass?.6:0})
 const m=new T.Mesh(geometry,mat)
 m.position.set(x,y,z);parent.add(m);m.receiveShadow=m.castShadow=true;return m
 }
 const box=(g,c,x,y,z,w,h,d,r=0)=>mesh(g,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),c,x,y,z)
 const cyl=(g,c,x,y,z,r,h,b=r)=>mesh(g,new T.CylinderGeometry(r,b,h,36),c,x,y,z)
 function rod(g,c,a,b,r){
 const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start)
 const m=cyl(g,c,...start.addScaledVector(delta,.5).toArray(),r,delta.length())
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m
 }
 function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h
 draw(el.getContext('2d'))
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.MeshStandardMaterial({map:tex})
 }
 const panel=texture(1024,1024,c=>{
 c.fillStyle='#894825';c.fillRect(0,0,1024,1024)
 for(let i=0;i<14000;i++){
 c.fillStyle=i%2?'#fcb67916':'#29090419'
 c.fillRect(Math.random()*1024,Math.random()*1200-300,Math.random()*2,Math.random()*450)
 }
 for(let x=0;x<1024;x+=32){c.fillStyle='#341708';c.fillRect(x,0,2,1024);c.fillStyle='#dfa874';c.fillRect(x+2,0,1,1024)}
 })

 const rug=texture(1024,768,c=>{
 c.fillStyle='#9e5927';c.fillRect(0,0,1024,768)
 for(let i=0;i<6;i++){c.strokeStyle=['#17283a','#edd0a4','#8d4820'][i%3];c.lineWidth=10;c.strokeRect(i*10,i*10,1024-i*20,768-i*20)}
 for(let i=0;i<17;i++)for(let j=0;j<12;j++){
 c.save();c.translate(80+54*i,82+55*j)
 if(i===8&&j===6)c.scale(6,6)
 for(let k=0;k<10;k++){
 c.rotate(Math.PI/5);c.fillStyle=k%2?'#162232':'#edc99d';c.beginPath();c.ellipse(15,0,11,5,0,0,7);c.fill()
 }c.restore()
 }
 })

 function plant(g,x,y,z,size){
 const p=group(g,x,y,z);p.scale.setScalar(size)
 cyl(p,cream,0,.17,0,.16,.34,.115)
 for(let j=0;j<16;j++){
 const a=j*2.4,h=.32+.38*Math.abs(Math.sin(j*32))
 const leaf=mesh(p,new T.SphereGeometry(1,10,12),j%2?0x46732a:0x265329,Math.cos(a)*.12,.28+h/2,Math.sin(a)*.12)
 leaf.scale.set(.052,h*.56,.028);leaf.rotation.order='YXZ';leaf.rotation.y=Math.PI/2-a;leaf.rotation.x=.25+j*.026
 }
 }
 const shade=texture(128,128,c=>{
 const grad=c.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#000c');grad.addColorStop(1,'#0000')
 c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 shade.transparent=true;shade.depthWrite=false
 function shadow(g,x,z,w,d){
 const m=mesh(g,new T.PlaneGeometry(w,d),shade,x,.024,z)
 m.castShadow=false;m.rotation.x=-Math.PI/2
 }
 box(scene,wood,2.8,-.05,1,19,.1,12)
 box(scene,0x25130a,2.8,4.1,1,19,.1,12)
 scene.add(new T.HemisphereLight(0xfff4e7,0xffdcc0,.91))
 for(const desk of [true,false]){
 const world=group(scene,desk?0:5.6,0,0)
 box(world,panel,0,2,-1.65,5.6,4.1,.08)
 box(world,rug,0,.01,.26,5.2,.02,3.55)
 shadow(world,0,.4,2.4,2.8)
 for(const s of [-1,1]){
 shadow(world,s*1.08,0,1.94,1.86)
 for(let j=0;j<10;j++)cyl(world,desk?cream:0x56291b,s*(2.14+j*.07),2,-1.33+Math.sin(j)*.07,.095,4.1)
 if(s===(desk?-1:1)){
 box(world,desk?cream:0x56291b,s*2.8,2,1,.1,4.1,5.3)
 for(let j=0;j<35;j++)cyl(world,desk?cream:0x56291b,s*(2.69+Math.sin(j)*.045),2,-1.21+j*.13,.1,4.1)
 }
 if(desk){
 box(world,wood,s*1.48,1.84,-1.48,.99,.055,.27)
 plant(world,s*1.25,1.87,-1.43,.42)
 for(let j=0;j<5;j++)box(world,[black,brass,cream][j%3],s*(1.54+j*.065),2,-1.44,.06,.26,.15)
 }
 }
 plant(world,desk?-1.86:1.89,.02,-.35,1.32)
 const lamp=group(world,desk?.94:0,0,-1.13)
 for(let j=0;j<3;j++)rod(lamp,brass,[.28*Math.cos(j*2.094),0,.28*Math.sin(j*2.094)],[0,1.42,0],.026)
 for(const h of [.29,.66,.96]){cyl(lamp,brass,0,h,0,.26-h*.145,.028);plant(lamp,0,h,0,.16)}
 cyl(lamp,new T.MeshBasicMaterial({color:0xffe0a1}),0,1.45,0,.215,.35,.265).castShadow=false
 const glow=new T.PointLight(0xffa44a,3,3)
 lamp.add(glow);glow.position.set(0,1.4,-.13)
 for(const s of [-1,1]){
 const seat=group(world,s*(desk?1.04:1.09),0,0)
 seat.rotation.y=-s*(desk?.98:.55)
 if(!desk){
 for(const a of [-1,1])for(const b of [-1,1]){
 for(const dx of [0,.14])rod(seat,brass,[a*.45,.03,b*.39],[a*(.43-dx),.21,b*.37],.016)
 }
 box(seat,cream,0,.285,0,1.07,.21,.97,.055)
 box(seat,blue,0,.47,0,1.04,.21,.97,.065)
 box(seat,cream,0,1,-.398,1.03,1.32,.2,.095).rotation.x=-.095
 for(let i=-3;i<4;i++)box(seat,blue,i*.143,1.105,-.295+Math.abs(i)*.018,.152,1.17,.19,.075).rotation.x=-.095
 for(const a of [-1,1]){
 box(seat,blue,a*.466,1.25,-.25,.2,.875,.36,.099).rotation.x=-.14
 box(seat,cream,a*.463,.54,0,.16,.56,.94,.06)
 box(seat,blue,a*.45,.685,0,.19,.35,.95,.08)
 cyl(seat,blue,a*.46,.83,0,.112,.94).rotation.x=Math.PI/2
 }
 box(seat,0x104762,0,.74,-.055,.68,.355,.24,.113).rotation.x=-.29
 }else{
 cyl(seat,black,0,.26,0,.055,.43)
 for(let k=0;k<5;k++){
 const a=k*1.257,x=.38*Math.sin(a),z=.38*Math.cos(a)
 rod(seat,black,[0,.17,0],[x,.1,z],.03);cyl(seat,black,x,.07,z,.052,.06).rotation.x=1.57
 }
 box(seat,black,0,.51,0,.7,.15,.66,.07)
 box(seat,black,0,.95,-.31,.68,1,.12,.06).rotation.x=-.12
 for(const a of [-1,1]){
 box(seat,black,a*.36,.64,0,.05,.4,.07)
 box(seat,black,a*.36,.84,0,.095,.055,.37,.025)
 }
 }
 if(desk){
 for(let k=0;k<16;k++)box(seat,0x27272c,(k-7.5)*.035,1.04,-.256,.005,.64,.009).rotation.x=-.12
 box(world,black,0,.064,s*.62,.88,.08,.15,.025)
 }
 const mic=group(world,s*(desk?.31:.61),0,desk?-.92:-.43)
 cyl(mic,black,0,.69,0,.019,1.38)
 cyl(mic,black,0,1.32,0,.054,.085).rotation.x=Math.PI/2
 rod(mic,black,[-.19*s,1.55,-.23],[.2*s,1.135,.37],.015)
 rod(mic,black,[.08*s,1.055,.27],[.29*s,1.115,.47],.064)
 rod(mic,0x303034,[.18*s,1.084,.365],[.3*s,1.12,.48],.069)
 for(const h of [.78,1.23])cyl(mic,0x272729,0,h,0,.028,.11)
 for(const a of [0,2.1,4.2])rod(mic,black,[0,.16,0],[Math.cos(a)*.28,.04,Math.sin(a)*.28],.014)
 const wire=new T.CatmullRomCurve3([new T.Vector3(s*.08,1.055,.27),new T.Vector3(s*.05,.95,.16),new T.Vector3(.03,1.23,.01),new T.Vector3(.03,.05,.01)])
 mesh(mic,new T.TubeGeometry(wire,32,.005,6,false),black,0,0,0)
 if(desk)box(world,black,0,.42,s*.62,.13,.8,.14)
 }
 if(desk)box(world,0x272324,0,.845,.12,.99,.07,1.99,.017)
 else{
 cyl(world,brass,0,.45,.77,.49,.047)
 cyl(world,cream,0,.479,.77,.486,.018)
 for(let j=0;j<3;j++){const a=j*2.094;rod(world,black,[.39*Math.sin(a),.02,.77-.39*Math.cos(a)],[.25*Math.sin(a),.45,.77-.25*Math.cos(a)],.035)}
 }

 const key=new T.SpotLight(0xfff2dc,52,14,1,.72)
 key.position.set(-1.7,3.36,2.7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0003;key.shadow.normalBias=.012
 world.add(key,key.target)
 const fill=new T.PointLight(0xffdcb2,9,6);fill.position.set(2,2.6,1);world.add(fill)
 }
 // A tripod on the studio floor anchors the move between sets.
 const rig=group(scene,2.8,0,1.21)
 rig.rotation.y=.86
 shadow(scene,2.8,1.21,1.6,1.6)
 for(let k=0;k<3;k++){
 const x=.56*Math.cos(k*2.094),z=.56*Math.sin(k*2.094)
 rod(rig,black,[x,0,z],[0,1.22,0],.024)
 rod(rig,0x343332,[x*.6,.49,z*.6],[0,1.22,0],.034)
 rod(rig,black,[x*.64,.44,z*.64],[0,.29,0],.012)
 }
 cyl(rig,black,0,.81,0,.04,1.08)
 cyl(rig,0x383635,0,1.25,0,.09,.13)
 box(rig,black,0,1.45,0,.39,.25,.17,.035)
 box(rig,black,0,1.58,0,.16,.09,.15,.02)
 box(rig,0x3c4649,0,1.45,.087,.23,.15,.01)
 for(let i=0;i<5;i++)cyl(rig,i===3?0x982f16:black,0,1.45,-.12-i*.055,.105+i*.006,.054).rotation.x=Math.PI/2
 const light=new T.PointLight(0xffa162,4,4)
 light.position.set(2.8,2.6,.1);scene.add(light)
 let aspect,progress=0,target=0,frame=0
 const start=performance.now()
 let last=start
 const ease=x=>x*x*(3-2*x)
 function draw(now){
 frame=0
 const intro=Math.exp(-(now-start)/650)
 const elapsed=Math.max(0,Math.min(65,now-last))
 last=now
 progress+=(target-progress)*(1-Math.exp(-elapsed/85))
 if(Math.abs(progress-target)<.0005)progress=target
 const t=ease(progress)
 const sweep=Math.sin(Math.PI*t)
 const radius=Math.max(3.45,3.35/aspect)
 const x=5.6*t
 camera.position.set(x+(.5-t)*1.4+intro*.7,1.48+sweep*1.04+intro*.36,radius+sweep*1.68+intro*.84)
 camera.lookAt(x,aspect<1?.72:.67+sweep*.26,0)
 renderer.render(scene,camera)
 if(progress!==target||intro>.002)frame=requestAnimationFrame(draw)
 }
 function queue(){if(!frame)frame=requestAnimationFrame(draw)}
 function resize(){
 aspect=camera.aspect=container.clientWidth/container.clientHeight
 camera.fov=aspect<1?55:Math.min(43,2*Math.atan(.79/aspect)*180/Math.PI)
 camera.updateProjectionMatrix()
 renderer.setSize(container.clientWidth,container.clientHeight)
 queue()
 }
 container.append(canvas)
 container.classList.add('live')
 canvas.addEventListener('webglcontextlost',()=>container.classList.remove('live'))
 canvas.addEventListener('webglcontextrestored',()=>{container.classList.add('live');renderer.shadowMap.needsUpdate=true;queue()})
 new ResizeObserver(resize).observe(container)
 resize()
 let initial=true
 return position=>{
 target=position
 if(initial){progress=target;initial=false}
 queue()
 }
}
