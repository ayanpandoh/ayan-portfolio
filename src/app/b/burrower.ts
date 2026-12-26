// All surfaces use the 1600 x 1000 illustration space. Distances along
// the spine are measured in display space so phones don't stretch the joints.
type Pen=CanvasRenderingContext2D
type Surface=(x:number)=>number
const {sin,cos,PI,exp,hypot,atan2,max,min,abs}=Math
const clamp=(x:number)=>min(1,max(0,x))
export function smooth(t:number){const n=clamp(t);return n*n*(3-2*n)}
export function loadBurrower(){
 return ['armor','quills','collar'].map(name=>{const img=new Image();img.src='/desert/'+name+'.webp';return img})
}
type Route={
 head:number
 apex:number
 half:number
 radius:number
 aspect:number
 surface:Surface
 // The timeline asks for more than the hero: extra surfacings, a longer body
 // that ripples as it travels, and a way to quiet the buried bulge.
 arches?:{apex:number;half:number;peak:number}[]
 joints?:number
 step?:number
 supple?:number
 bulge?:number
}
// A moving head on a buried rail with a smooth local arch. March backwards
// by arc length rather than elapsed frames. The same geometry scrubs in reverse.
export function spine({head,apex,half,radius:r,aspect:k,surface,arches=[{apex,half,peak:2}],joints:count=54,step=.216,supple=0}:Route){
 const at=(x:number)=>{
 let height=-1.45*r
 for(const a of arches){
 const phase=(x-a.apex)/a.half
 if(abs(phase)<1)height+=r*(a.peak+1.45)*(.5+.5*cos(phase*PI))
 }
 return {x,y:surface(x)-height*k,height}
 }
 // Both ripples are driven by distance travelled, so they hold still when
 // the scroll does and run backwards when it reverses.
 const travel=head/(r*.7)
 const joints=[]
 let x=head
 for(let i=0;i<count;i++){
 const a=at(x),b=at(x+1)
 const tail=smooth((i-count*.54)/(count*.45))
 const drop=tail*r*3.8-supple*r*.15*sin(i*.17-travel*.55)*smooth(i/14)
 const tangent=atan2((b.y-a.y)/k,1)
 const swell=1+.026*sin(i*1.76)+supple*.055*sin(i*.46-travel)
 joints.push({...a,y:a.y+drop*k,height:a.height-drop,tangent,r:r*(1-.12*tail)*swell})
 // Arc-length integration in four small steps per armor band.
 for(let j=0;j<4;j++) x-=r*step/4/hypot(1,(at(x+.5).y-at(x-.5).y)/k)
 }
 if(supple)for(let i=1;i<count-1;i++){
 const ahead=joints[i-1],behind=joints[i+1]
 joints[i].tangent=atan2((ahead.y-behind.y)/k,ahead.x-behind.x)
 }
 return joints
}
type Joint=ReturnType<typeof spine>[number]
// Armor rings are rendered rear to front, normal to the local tangent.
// A narrow overlap keeps the inner radius sealed on tight bends.
function segment(g:Pen,j:Joint,i:number,texture:HTMLImageElement){
 const {x,y,tangent,r}=j
 g.save();g.translate(x,y);g.rotate(tangent)
 const w=r*(.46+.13*cos(tangent))
 g.beginPath();g.ellipse(0,0,w,r,0,0,2*PI);g.clip()
 const shade=g.createLinearGradient(0,-r,0,r)
 shade.addColorStop(0,'#e49a51');shade.addColorStop(.09,'#8d4a25')
 shade.addColorStop(.34,'#59301c');shade.addColorStop(.82,'#24140f');shade.addColorStop(1,'#130d0a')
 g.fillStyle=shade;g.fillRect(-w,-r,2*w,2*r)
 g.globalAlpha=.62
 g.drawImage(texture,302+(i%4)*40,465+i*19%505,230,194,-w,-r,2*w,2*r)
 g.globalAlpha=.94
 g.strokeStyle='#21110a';g.lineWidth=r*.058;g.stroke()
 g.beginPath();g.ellipse(0,0,w*.94,r*.965,0,PI*.92,PI*1.78)
 g.strokeStyle='#d58749';g.lineWidth=r*.018;g.stroke()
 g.restore()
}
function skull(g:Pen,j:Joint,planes:HTMLImageElement[]){
 g.save();g.translate(j.x,j.y)
 // The projected jaw turns into the slope on descent.
 g.rotate(j.tangent+.47)
 g.scale(-j.r/343,j.r/343)
 g.drawImage(planes[1],-292,-262,600,540)
 g.drawImage(planes[2],-392,-342,1000,1240)
 g.restore()
}
function spray(g:Pen,x:number,y:number,r:number,time:number,strength:number,lite:boolean){
 if(strength<.02)return
 g.save();g.translate(x,y);g.scale(r/100,r/100)
 for(let i=0;i<(lite?9:22);i++){
 const t=(time*.48+i*.618)%1
 const dx=(t*(i%2?108:-84)+i*29%75-36)
 const dy=-t*(25+i*17%56)
 const size=12+49*t
 const a=g.createRadialGradient(dx,dy,0,dx,dy,size)
 a.addColorStop(0,'#f9b862');a.addColorStop(1,'#f7974000')
 g.globalAlpha=strength*(1-t)*.31
 g.fillStyle=a;g.fillRect(dx-size,dy-size,2*size,2*size)
 }
 g.fillStyle='#ffcb75'
 for(let i=1;i<(lite?80:225);i++){
 const t=(i*.618+time*(.58+i%7*.05))%1
 g.globalAlpha=strength*(1-t)*.93
 g.fillRect((i%2?-1:1)*(t*(30+i%114)+i%28),-4*t*(1-t)*(8+i*37%79)+t*17,1+i%4,2)
 }
 g.restore()
}
export function traverse(g:Pen,planes:HTMLImageElement[],route:Route,t:number,lite:boolean){
 const {surface,head,aspect:k,radius:r,supple=0,bulge=1,joints:count=54,step=.216}=route
 if(r<1)return
 const joints=spine(route)
 const buried=smooth(-joints[0].height/r)*bulge
 const contacts=joints.filter((j,i)=>i>0&&((j.height>0)!==(joints[i-1].height>0)))
 const from=max(-20,head-r*(count*step+1)),to=min(1620,head+r*2)
 if(from>=to)return
 const crest=(x:number)=>{
 const d=(head-x)/r
 let lift=buried*exp(-d*d*.61)*.29
 for(const j of contacts){
 const q=((x-j.x)/r)**2
 lift+=.23*exp(-q*1.65)
 // A wide, ragged apron where thrown sand settles around the body.
 if(supple)lift+=exp(-q*.28)*(.13+.035*sin(x*.13+t*2)*sin(x*.047))
 }
 return surface(x)-k*r*lift*(1+.05*sin(x*.22+t*4)+.03*cos(x*.62))
 }
 g.save()
 // One variable-height mask for the entire articulated body. Both ends can
 // intersect the dune simultaneously. No opacity fade on submerged segments.
 g.beginPath();g.moveTo(from,0);g.lineTo(to,0)
 for(let x=to;x>=from;x-=3)g.lineTo(x,crest(x))
 g.closePath();g.clip()
 if(planes.every(p=>p.naturalWidth)){
 g.scale(1,k)
 for(let i=joints.length-1;i>=1;i--){
 const j=joints[i]
 if(j.height>-1.32*r)segment(g,{...j,y:j.y/k},i,planes[0])
 }
 if(joints[0].height>-1.32*r)skull(g,{...joints[0],y:joints[0].y/k},planes)
 }
 g.restore()
 // Sand in front of the crossing, then wind streaks left in its wake.
 g.save()
 for(let x=from;x<to;x+=2){
 const d=(head-x)/r,h=crest(x),base=surface(x)
 g.globalAlpha=.92;g.fillStyle='#a43b1a'
 g.fillRect(x,h,2.2,max(0,base-h))
 g.globalAlpha=clamp((base-h)/6)
 g.fillStyle='#ffd07a';g.fillRect(x,h,2.2,2.5)
 if(d<0||d>7)continue
 g.globalAlpha=(1-d/7)*.44
 for(let i=1;i<5;i++){
 g.fillStyle=i%2?'#ffb14f':'#862b16'
 g.fillRect(x,base+k*r*(.032*i*d+.019*sin(x*.033+i)),2.4,1.6)
 }
 }
 g.restore()
 for(const j of contacts)spray(g,j.x,crest(j.x),r,t,1,lite)
 spray(g,head,crest(head),r,t,buried*.8,lite)
}
