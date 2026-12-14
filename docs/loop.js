// An illustrative conveyor, built in plan coordinates then projected into the page.
(() => {
  const svg = document.querySelector('#loop')
  if (!svg) return
  const ink = '#1b2428', light = '#fffef9', grey = '#cbd0cc', orange = '#ff5b17'
  const p = ([x,y,z=0]) => [+(0.92*(x-y)).toFixed(2), +(.5*(x+y)-z).toFixed(2)]
  const path = (a,fill='none',width=1,stroke=ink) =>
    '<path d="M'+a.map(p).join('L')+(fill==='none'?'':'Z')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
  function block(x,y,z,w,d,h,colors=[light,'#e5e7e3',grey],edge=1.25) {
    const A=[x,y,z+h],B=[x+w,y,z+h],C=[x+w,y+d,z+h],D=[x,y+d,z+h]
    return path([A,B,C,D],colors[0],edge)+path([D,C,[x+w,y+d,z],[x,y+d,z]],colors[1],edge)+
      path([B,C,[x+w,y+d,z],[x+w,y,z]],colors[2],edge)
  }
  const R=67, X=112, Y=68, Q=R*Math.PI/2, L=4*(X+Y+Q)
  // u follows the lane. v is positive toward the outside.
  function lane(u,v=0,z=0) {
    u=(u+L)%L
    for (let i=0;i<4;i++){
      const a=i%2?Y:X, b=i%2?X:Y, r=R+v
      let x,y
      if(u<=2*a){x=u-a;y=-b-r}
      else if(u<=2*a+Q){let t=(u-2*a)/R;x=a+r*Math.sin(t);y=-b-r*Math.cos(t)}
      else {u-=2*a+Q;continue}
      return [[x,y,z],[-y,x,z],[-x,-y,z],[y,-x,z]][i]
    }
    return [-X,-Y-R,z]
  }
  const count=144, step=L/count
  function ring(v,z){
    return Array.from({length:count},(_,i)=>lane(i*step,v,z))
  }
  const band=(a,b,z,color)=>'<path fill-rule="evenodd" fill="'+color+'" d="M'+ring(a,z).map(p).join('L')+'Z M'+ring(b,z).map(p).join('L')+'Z"/>'
  function wall(v,z,h,shade){
    let result=''
    for(let i=0;i<count;i++){
      let u=i*step, a=lane(u,v,z), b=lane(u+step,v,z)
      if((b[0]-a[0]-b[1]+a[1])*v>0)continue
      result+=path([a,b,lane(u+step,v,z+h),lane(u,v,z+h)],shade,.6,shade)
    }
    return result
  }
  function rail(v,z){
    return path([...ring(v,z),lane(0,v,z)],'none',1.45)
  }
  let deck=band(43,-43,-79,'#dadbd5')
  for(let j=0;j<12;j++){
    let u=(j+.4)*L/12
    for(let d of [-30,30]){
      let [x,y]=lane(u,d)
      deck+=block(x-9,y-9,-77,18,18,4)+block(x-5,y-5,-73,10,10,51,[light,light,'#899292'])
      deck+=block(x-6,y-6,-39,12,12,7,[grey,grey,ink])
    }
  }
  deck+=wall(-40,-24,24,ink)+wall(40,-24,24,'#bfc6c6')+rail(40,-24)+rail(40,-19)
  deck+=band(40,-40,0,'#e8e9e4')+rail(40,0)+rail(-40,0)
  for(let i=0;i<count;i++){
    const u=i*step
    deck+=path([lane(u,-34),lane(u,34)],'none',1.4,'#303636')
    deck+=path([lane(u+2,-34),lane(u+2,34)],'none',1.3,'#a3acaa')
    if(i%3===0){
      let a=lane(u,40,-10),b=lane(u+1,40,-10)
      if(p(a)[0]>p(b)[0])deck+='<circle cx="'+p(a)[0]+'" cy="'+p(a)[1]+'" r="1.65" fill="#414c50"/>'
    }
  }
  for(let sign of [1,-1]){
    deck+=band(sign*40,sign*34,0,light)+rail(sign*34,0)+rail(sign*40,0)
  }
  function parcel(k){
    const w=k%2?41:53,d=k%2?39:46,h=k%3?38:48
    let x=-w/2,y=-d/2
    let a=block(x,y,1,w,d,h,['#ff8845',orange,'#d1430b'],1.6)
    a+=path([[-4,y,h+1],[4,y,h+1],[4,-y,h+1],[-4,-y,h+1]],'#ffd299',.65)
    a+=path([[-4,-y,h+1],[4,-y,h+1],[4,-y,h-10],[-4,-y,h-10]],'#ffc081',.65)
    a+=path([[-x,-y-6,h-6],[-x,-y-23,h-6],[-x,-y-23,h-19],[-x,-y-6,h-19]],light,.8)
    for(let j of [8,10,11,14,17,18,21])a+=path([[-x,-y-j,h-9],[-x,-y-j,h-16]],'none',.9)
    for(let j of [6,11])a+=path([[x+j,-y,6],[x+j,-y,14],[x+j-2,-y,11],[x+j,-y,14],[x+j+2,-y,11]],'none',1.4)
    return a
  }
  // Scanner bridge. The moving layer passes between the columns.
  const g=-52
  deck+=block(g-16,-189,0,35,17,93)+block(g-12,-187,93,26,12,10)
  let gate=block(g-18,-101,0,37,20,98,[light,'#f9f9f6',grey],1.7)
  gate+=block(g-18,-101,6,37,20,13,[grey,ink,ink])
  gate+=block(g-24,-193,84,49,116,25,[light,'#f8faf5','#afbaba'],1.7)
  gate+=block(g-13,-166,109,26,57,4)
  gate+=block(g-4,-97,109,8,8,13,[light,grey,ink])
  gate+=block(g-5,-98,122,10,10,12,['#ff924d',orange,'#de4915'])
  for(let j=0;j<7;j++)gate+=path([[g-15+j*4,-77,92],[g-15+j*4,-77,101]],'none',1.8)
  gate+=path([[g-12,-81,67],[g+12,-81,67],[g+12,-81,43],[g-12,-81,43]],ink)
  for(let j=0;j<3;j++)gate+=path([[g-8,-81,61-j*5],[g+(j===1?1:8),-81,61-j*5]],'none',1.8,j?light:orange)
  const parcels=Array.from({length:5},(_,i)=>'<g id="box'+i+'">'+parcel(i)+'</g>')
  svg.innerHTML=deck+'<g id="rear">'+parcels.join('')+'</g>'+gate+'<g id="front"></g>'
  const boxes=parcels.map((_,i)=>svg.querySelector('#box'+i))
  const front=svg.querySelector('#front'),rear=svg.querySelector('#rear')
  function draw(t){
    boxes.forEach((box,i)=>{
      const u=(t+12+i*L/5)%L,[x,y]=lane(u),[a,b]=p([x,y])
      const parent=y>-70||x>g+84?front:rear
      if(box.parentNode!==parent)parent.append(box)
      box.setAttribute('transform','translate('+a+' '+b+')')
    })
  }
  let frame, last, phase=92, visible=true
  const btn=document.querySelector('#motion'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let lastPreference=reduce.matches, paused=lastPreference
  function tick(now){
    if(lastPreference!==reduce.matches){syncMotion();return}
    if(last)phase+=Math.min(60,now-last)*.034
    last=now
    draw(phase)
    frame=requestAnimationFrame(tick)
  }
  function play(){
    cancelAnimationFrame(frame)
    last=0
    if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
    btn.setAttribute('aria-label',paused?'Play conveyor':'Pause conveyor')
    btn.classList.toggle('paused',paused)
  }
  btn.hidden=false
  btn.onclick=()=>{paused=!paused;play()}
  function syncMotion(){
    if(lastPreference!==reduce.matches){
      lastPreference=reduce.matches
      paused=lastPreference
    }
    play()
  }
  reduce.addEventListener('change',syncMotion)
  document.addEventListener('visibilitychange',syncMotion)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(svg)
  draw(phase)
  play()
})()
