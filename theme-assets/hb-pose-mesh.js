// A light retopology of the Sirius GLB, in millimetres relative to its bind
// bones. This viewport only reads the live rig. The original controller owns
// motion, interpolation, bounds, keyframe storage and playback.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const legNames = { FL:'Front left', FR:'Front right', RL:'Rear left', RR:'Rear right' };
const axes = { Head:['headYaw','headPitch'], Body:['roll','height'], Leg:['hip','knee'] };

function topology({body, head, neck, legs}) {
  const jade = [82,200,178], aqua = [101,189,221], lemon = [226,214,111];
  const blue = [117,147,218], lilac = [178,142,217], coral = [230,126,142];
  const peach = [249,174,112], mint = [160,218,149], steel = [157,183,210];
  const glass = [33,45,65], light = [145,252,255];
  const groups = [];
  let part;
  const group = (id, bone) => {
    part = {id, bone, points:[], faces:[], projected:[]};
    groups.push(part);
  };
  const vertex = v => {
    part.projected.push([0,0,0]);
    return part.points.push(v)-1;
  };
  const face = (color, a,b,c,d) => part.faces.push({color, corners:[a,b,c,d]});
  const round = Array.from({length:8}, (_,i)=>[Math.cos(i*Math.PI/4), Math.sin(i*Math.PI/4)]);
  const bevel = [[1,.56],[.72,1],[-.72,1],[-1,.56],[-1,-.56],[-.72,-1],[.72,-1],[1,-.56]];
  // Join successive rings with quads. Each ring is a station, half widths
  // and two optional offsets in the local transverse plane.
  function shell(axis, colors, rings, profile=round) {
    let prev;
    for (const [index,[u,width,height,dx=0,dy=0]] of rings.entries()) {
      const loop = profile.map(([x,y]) => {
        const a = x*width+dx, b = y*height+dy;
        return vertex(axis===0?[u,a,b]:axis===1?[a,u,b]:[a,b,u]);
      });
      if (prev) {
        const color=colors[(index-1)%colors.length];
        for(let i=0;i<loop.length;i++) {
          const j=(i+1)%loop.length;
          face(color,prev[i],prev[j],loop[j],loop[i]);
        }
      }
      if (!prev || index===rings.length-1) {
        const center = vertex(axis===0?[u,dx,dy]:axis===1?[dx,u,dy]:[dx,dy,u]);
        for(let i=0;i<loop.length;i+=2) face(colors[prev?colors.length-1:0],
          loop[i],loop[i+1],loop[(i+2)%loop.length],center);
      }
      prev=loop;
    }
  }

  group('Body',body);
  shell(0,[blue,blue,lilac,lilac,jade,jade,aqua,aqua,jade,jade,blue,blue,steel],[
    [-98,13,12,0,-5],[-90,23,29,0,-5],[-78,27,37,0,-9],[-62,27,34,0,-12],
    [-47,25,30,0,-12],[-32,23,26,0,-13],[-12,22,24,0,-15],[9,23,24,0,-18],
    [30,25,28,0,-18],[52,26,36,0,-15],[72,27,40,0,-14],[90,26,36,0,-17],
    [105,21,25,0,-18],[119,9,9,0,-15]
  ],bevel);
  shell(2,[lilac],[[13,7,6,-78],[26,5,5,-87],[39,5,5,-98],[51,8,7,-103],
    [62,8,7,-102],[69,4,4,-101]]);
  group('Head',neck);
  shell(1,[aqua,jade,steel],[[-1,17,19],[7,18,18],[17,15,14],[30,13,10]]);
  group('Head',head);
  shell(1,[coral,coral,coral,peach,peach,peach,coral],[
    [-14,16,13,0,-16],[-6,24,20,0,-17],[6,26,22,0,-19],[20,26,21,0,-21],
    [34,24,17,0,-19],[48,23,12,0,-14],[59,22,9,0,-11],[67,17,5,0,-9]
  ],bevel);
  // Angled display, matching the head shell rather than the camera.
  const screen = (x,y) => vertex([x,y,-56+y*.57]);
  for (let y=16;y<56;y+=10) for (let x=-20;x<20;x+=10)
    face(glass,screen(x,y),screen(x+10,y),screen(x+10,y+10),screen(x,y+10));
  for(const side of [-1,1]) {
    const x=side*10;
    shell(1,[light],[[29,2,2,x,-40],[32,4,2,x,-39],[37,4,2,x,-36],[40,2,2,x,-34]]);
    shell(2,[coral,lilac,lilac],[
      [-62,2,3,side*23,-18],[-48,3,7,side*24,-12],[-32,4,12,side*25,-4],[-19,5,14,side*24,1]
    ],bevel);
    shell(0,[peach,lemon],[[side*23,13,13,0,-18],[side*28,13,13,0,-18],[side*31,9,9,0,-18]]);
  }

  for (const [id,l] of Object.entries(legs)) {
    const s = id.endsWith('R') ? 1 : -1;
    group(id,l.hip);
    shell(1,[blue,aqua,blue],[[-12,18,18,-10*s],[2,19,19,-10*s],[14,16,16,-10*s],[23,12,14,-11*s]]);
    group(id,l.upper);
    shell(1,[mint,mint,mint],[[-5,9,8],[10,8,8],[31,6,6,0,4],[56,5,5]],bevel);
    group(id,l.auxLower);
    shell(1,[lilac,lilac,blue,blue,lilac],[
      [-9,7,10,6*s,-9],[1,10,17,7*s,-9],[16,9,16,7*s,-8],[34,7,13,6*s,-4],
      [53,6,9,5*s],[66,5,6,4*s]
    ],bevel);
    shell(0,[peach,coral,peach],[
      [s*9,14,14,7,-10],[s*16,16,16,7,-10],[s*19,14,14,7,-10],[s*21,10,10,7,-10]
    ]);
    group(id,l.lower);
    shell(1,[mint,jade,jade,mint],[[-20,5,5],[-2,8,8],[15,7,6],[36,6,6,0,-3],[56,6,8,0,-3]],bevel);
    group(id,l.foot);
    shell(1,[steel,lemon,lemon],[[0,5,5],[14,4,4,0,2],[32,4,4,0,3],[52,4,4]]);
    group(id,l.tip);
    shell(1,[coral,peach,coral],[[-8,4,4],[-4,8,8],[4,8,8],[8,4,4]]);
  }
  return groups;
}

// A depth-tested, flat-shaded quad mesh. UV edge distances leave the
// triangulation diagonals invisible, including across narrow moving links.
function makeViewport(canvas, model) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true});
  if (!gl) return null;
  const groups=topology(model);
  const vertices=new Float32Array(groups.reduce((n,g)=>n+g.faces.length,0)*6*8);
  const program=gl.createProgram();
  function shader(type,source) {
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 tint;
    layout(location=2) in vec2 uv;
    out vec3 shade;
    out vec2 grid;
    void main(){
      gl_Position=vec4(pos,1.);
      shade=tint;
      grid=uv;
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 shade;
    in vec2 grid;
    out vec4 color;
    uniform float lineWidth;
    void main(){
      vec2 edge=min(grid,1.-grid)/max(fwidth(grid),vec2(.0001));
      float wire=1.-smoothstep(.0,lineWidth,min(edge.x,edge.y));
      color=vec4(mix(shade,vec3(.06,.065,.085),wire*.74),1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
  for(const [i,n,offset] of [[0,3,0],[1,3,12],[2,2,24]]) {
    gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,offset);
    gl.enableVertexAttribArray(i);
  }
  gl.enable(gl.DEPTH_TEST);
  const lineWidth=gl.getUniformLocation(program,'lineWidth');
  const corners = [0,1,2,2,3,0];
  let width=0,height=0,azimuth=.52,elevation=.31,scale=1;
  function resize(){
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    const pixelRatio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*pixelRatio);
    canvas.height=Math.round(height*pixelRatio);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(lineWidth,pixelRatio*clamp(height*.0032,.51,.87));
    scale=Math.min(width/331,height/316);
  }
  function draw(active,hover) {
    if(!width||!height)return;
    const ca=Math.cos(azimuth),sa=Math.sin(azimuth);
    const ce=Math.cos(elevation),se=Math.sin(elevation);
    let cursor=0,fit=1;
    for (const {bone,points,projected} of groups) {
      const m=bone.matrixWorld.elements;
      for(let i=0;i<points.length;i++) {
        const [a,b,c]=points[i],v=projected[i];
        const x=a*m[0]+b*m[4]+c*m[8]+m[12]*1000-11;
        const y=a*m[1]+b*m[5]+c*m[9]+m[13]*1000-125;
        const z=a*m[2]+b*m[6]+c*m[10]+m[14]*1000;
        const d=x*sa+z*ca;
        v[0]=(x*ca-z*sa)*scale;
        v[1]=(y*ce-d*se)*scale;
        v[2]=(y*se+d*ce)*scale;
        fit=Math.max(fit,Math.abs(v[0])/(width*.465),Math.abs(v[1])/(height*.465));
      }
    }
    for (const {id,projected,faces} of groups) {
      if(fit>1)for(const v of projected){v[0]/=fit;v[1]/=fit;v[2]/=fit}
      const gain=(id===active?1.08:.95)*(id===hover?1.16:1);
      for(const face of faces) {
        const {corners:idx,color}=face;
        const a=projected[idx[0]],b=projected[idx[1]],d=projected[idx[3]];
        const ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2];
        const vx=d[0]-a[0], vy=d[1]-a[1], vz=d[2]-a[2];
        const x=uy*vz-uz*vy, y=uz*vx-ux*vz, z=ux*vy-uy*vx;
        const lit=Math.max(0,(-.4*x+.76*y+.52*z)*Math.sign(z)/(Math.hypot(x,y,z)||1));
        const f=(.65+.49*lit)*gain/255;
        for(const k of corners) {
          const v=projected[idx[k]];
          vertices[cursor++]=v[0]*2/width;
          vertices[cursor++]=v[1]*2/height;
          vertices[cursor++]=-v[2]/height;
          vertices[cursor++]=color[0]*f;
          vertices[cursor++]=color[1]*f;
          vertices[cursor++]=color[2]*f;
          vertices[cursor++]=k===1||k===2?1:0;
          vertices[cursor++]=k>1?1:0;
        }
      }
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
    gl.drawArrays(gl.TRIANGLES,0,cursor/8);
  }
  // Test only on pointer activity. Small moving links have extra picking
  // distance for touch, and depth resolves overlap between the four legs.
  function pick(event) {
    const rect=canvas.getBoundingClientRect();
    const x=(event.clientX-rect.left)*width/rect.width-width/2;
    const y=height/2-(event.clientY-rect.top)*height/rect.height;
    let score=event.pointerType==='touch'?21:11, winner=null;
    for (const {id,faces,projected} of groups) for(const {corners} of faces) {
      let positive=false, negative=false, dist=Infinity, depth=0;
      for(let i=0;i<4;i++){
        const a=projected[corners[i]], b=projected[corners[(i+1)%4]];
        const dx=b[0]-a[0],dy=b[1]-a[1],px=x-a[0],py=y-a[1];
        const det=dx*py-dy*px;
        if(det>0)positive=true;
        if(det<0)negative=true;
        const t=clamp((dx*px+dy*py)/(dx*dx+dy*dy||1),0,1);
        const h=px-t*dx,v=py-t*dy;
        dist=Math.min(dist,h*h+v*v);
        depth+=a[2];
      }
      const rank=(positive&&negative?Math.sqrt(dist):0)-depth/(height*2);
      if(rank<score){score=rank;winner=id}
    }
    return winner;
  }
  return {draw, pick, resize, orbit(dx,dy){
    azimuth+=dx*.012;
    elevation=clamp(elevation+dy*.008,-.2,.9);
  }, reset(){azimuth=.52;elevation=.31}};
}

export function mountPoseMesh(context) {
  const section=document.querySelector('#joints');
  if(!section)return;
  // Defer allocating a second WebGL context until the editor is nearby.
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    connect(section,context);
  },{rootMargin:'100% 0px'});
  observer.observe(section);
}

function connect(section,{model,stage,story,motion}) {
  const panel=section?.querySelector('.joints');
  const rig=motion.hbPose;
  if(!panel || !rig || panel.classList.contains('hb-mesh'))return;
  const find=sel=>panel.querySelector(sel);
  const inputs=Object.fromEntries([...panel.querySelectorAll('[data-joint]')].map(el=>[el.dataset.joint,el]));
  const track=find('[data-key-track]'),add=find('[data-key="add"]'),play=find('[data-key="play"]');
  const remove=find('[data-key="clear"]'),reset=find('[data-joint-reset]'),help=find('.annotation-timeline-help');
  const {state,frames}=rig;
  const holder=document.createElement('div');
  holder.className='pose-view';
  holder.innerHTML=`<canvas role="img" aria-label="Sirius 3D pose. Drag the head, body or a leg. Drag the background to rotate the view. You can also use the sliders below."></canvas>
    <span class="pose-name"></span>
    <button class="pose-view-home" type="button" aria-label="Reset view" title="Reset view">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">
        <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5zM3.5 7.5 12 12l8.5-4.5M12 12v9"/>
      </svg>
    </button>
    <span class="pose-tip">Drag a part to pose</span>`;
  const canvas=holder.querySelector('canvas');
  const label=holder.querySelector('.pose-name');
  const viewport=makeViewport(canvas,model);
  if(!viewport)return; // The original controls remain available without a second context.
  panel.prepend(holder);
  panel.classList.add('hb-mesh');
  panel.lang='en';
  const legChoice=panel.querySelector('.legs');
  const legPicker=document.createElement('select');
  legPicker.className='pose-leg';
  legPicker.setAttribute('aria-label','Choose a leg');
  for(const [code,name] of Object.entries(legNames)){
    const option=new Option(name,code);
    legPicker.add(option);
    legChoice.querySelector('[data-joint-leg="'+code+'"]').setAttribute('aria-label',name);
  }
  holder.append(legPicker);
  for(const button of [add,play,remove,reset])button.title=button.textContent.trim();
  const clearTitle='Delete last keyframe';
  remove.title=clearTitle;
  remove.querySelector('span').textContent=clearTitle;
  let edit=-1,drag=null,hover=null,dirty=true,visible=false,lastTime=0;
  const part=()=>document.body.dataset.selectedPart||'Head';
  const active=()=>part()==='Leg'?state.leg:part();
  const name=id=>legNames[id]||id;
  const tip=holder.querySelector('.pose-tip');
  const frameKeys=Object.keys(inputs).concat('leg');
  const copyPose=(from,to)=>{for(const key of frameKeys)to[key]=from[key]};
  const legButton=id=>find('[data-joint-leg="'+id+'"]');
  function describe() {
    const onLeg=part()==='Leg';
    label.hidden=onLeg;
    if(!onLeg)label.textContent=part();
    legPicker.hidden=!onLeg;
    legPicker.value=state.leg;
    legPicker.disabled=rig.playing;
    dirty=true;
  }
  function viewFrames(){
    remove.title=edit<0?clearTitle:'Delete keyframe '+(edit+1);
    remove.querySelector('span').textContent=remove.title;
    help.textContent=frames.length===0?'Add a keyframe to start.':edit<0?'Select a frame to edit.':'Editing frame '+(edit+1);
    track.hidden=frames.length===0;
    const playing=rig.playing;
    if(playing)highlight(null);
    play.title=playing?'Stop':'Play';
    play.classList.toggle('pose-stop',playing);
    reset.disabled=playing;
    for(const input of Object.values(inputs))input.disabled=playing;
    [...track.children].forEach((li,i)=>{
      if(!frames[i])return;
      let button=li.firstElementChild;
      if(button?.tagName!=='BUTTON'){
        button=document.createElement('button');
        button.type='button';
        button.textContent='K'+(i+1);
        button.setAttribute('aria-label','Edit keyframe '+(i+1));
        button.addEventListener('click',()=>{
          if(rig.playing)return;
          if(edit===i){edit=-1;viewFrames();return}
          edit=i;
          rig.stopTween();
          const previous=state.leg;
          copyPose(frames[i],state);
          if(previous!==state.leg)legButton(state.leg)?.click();
          rig.refresh();
          describe();
          queueMicrotask(()=>track.children[i]?.firstElementChild?.focus({preventScroll:true}));
        });
        li.replaceChildren(button);
      }
      button.disabled=playing;
      button.setAttribute('aria-pressed',String(i===edit));
    });
    describe();
  }
  new MutationObserver(viewFrames).observe(track,{childList:true});
  function saveEdit(){
    if(edit>=0 && frames[edit] && !rig.playing)copyPose(state,frames[edit]);
  }
  // Preserve the same four controls. Addition appends a snapshot; choosing a
  // numbered snapshot edits it in place. A second click exits edit mode.
  add.addEventListener('click',()=>{edit=-1});
  play.addEventListener('click',()=>{edit=-1;drag=null});
  remove.addEventListener('click',e=>{
    e.stopImmediatePropagation();
    if(!frames.length||rig.playing)return;
    frames.splice(edit<0?frames.length-1:edit,1);
    edit=-1;
    rig.refresh();
  },true);
  reset.addEventListener('click',()=>{
    if(edit>=0)for(const key of Object.keys(inputs))frames[edit][key]=0;
    viewport.reset();dirty=true;
  });
  for(const input of Object.values(inputs)){
    input.addEventListener('input',()=>{if(!rig.playing){rig.stopTween();saveEdit()}});
  }
  const select=(id)=>{
    const nextPart=legNames[id]?'Leg':id;
    if(part()!==nextPart)section.querySelector('[data-part="'+nextPart+'"]').click();
    if(nextPart==='Leg' && id!==state.leg){
      rig.stopTween();
      Object.assign(state,{leg:id,abd:0,hip:0,knee:0});
      legButton(id).click();
      rig.refresh();
      saveEdit();
    }
    describe();
  };
  for (const button of section.querySelectorAll('[data-part]'))button.addEventListener('click',describe);
  legPicker.addEventListener('change',()=>select(legPicker.value));
  holder.querySelector('.pose-view-home').addEventListener('click',()=>{viewport.reset();dirty=true});
  function change(key,value) {
    const el=inputs[key];
    const next=clamp(Math.round(value),+el.min,+el.max);
    if(+el.value===next)return;
    el.value=String(next);
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function highlight(id){
    if(hover===id)return;
    hover=id;
    canvas.style.cursor=hover?'move':'grab';
    tip.textContent=hover?name(hover)+' · Drag to pose':'Drag a part to pose';
    dirty=true;
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||drag||rig.playing)return;
    event.preventDefault();
    const id=viewport.pick(event);
    if(id){rig.stopTween();select(id)}
    highlight(id);
    canvas.setPointerCapture(event.pointerId);
    drag={id,x:event.clientX,y:event.clientY,pointer:event.pointerId,
      initial:Object.fromEntries(Object.entries(inputs).map(([k,el])=>[k,+el.value]))};
  });
  canvas.addEventListener('pointermove',event=>{
    if(!drag&&!rig.playing){
      if(event.pointerType==='mouse')highlight(viewport.pick(event));
      return;
    }
    if(!drag||drag.pointer!==event.pointerId||rig.playing)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.id){
      viewport.orbit(dx,dy);dirty=true;
      drag.x=event.clientX;drag.y=event.clientY;
      return;
    }
    const [x,y]=axes[part()];
    const size=clamp(canvas.clientHeight*.38,54,98);
    const horizontal=part()==='Leg'?-1:1;
    const vertical=part()==='Head'?1:-1;
    change(x,drag.initial[x]+horizontal*dx*(+inputs[x].max-inputs[x].min)/(2*size));
    change(y,drag.initial[y]+vertical*dy*(+inputs[y].max-inputs[y].min)/(2*size));
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;highlight(null)});
  canvas.addEventListener('pointerleave',()=>{if(!drag)highlight(null)});
  const resize=()=>{viewport.resize();dirty=true};
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    panel.classList.add('pose-unavailable');
  });
  resize();
  viewFrames();
  stage.onFrame(()=>{
    if(story.active?.id!=='dev-joints'){
      if(visible){visible=false;edit=-1;drag=null;highlight(null)}
      return;
    }
    if(!visible){visible=true;viewFrames()}
    if(state.leg!==legPicker.value){legButton(state.leg)?.click();describe()}
    const now=performance.now();
    if(!dirty&&now-lastTime<1000/30)return;
    dirty=false;lastTime=now;
    viewport.draw(active(),hover);
  });
}
