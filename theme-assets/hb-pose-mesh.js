// The pose window reuses the body, joint transforms, visor texture and hit
// volumes already loaded by the full-size player. It owns only its GL resources.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const legNames = { FL:'Front left', FR:'Front right', RL:'Rear left', RR:'Rear right' };
const axes = { Head:['headYaw','headPitch'], Body:['roll','height'], Leg:['hip','knee'] };

function makeViewport(canvas, model) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true});
  if(!gl)return null;
  const {screen}=model.meshes;
  const {bones,boneInverses}=screen.skeleton;
  const partOf=bone=>{
    if(bone===model.head||bone===model.neck)return 'Head';
    for (const [key,list] of Object.entries(model.legs))if(Object.values(list).includes(bone))return key;
    // The skin also has linkage and motor bones outside the control rig.
    const leg = /^(?:MotorArm|ParallelogramEnd|IK_Foot)0([01])([LR])$/.exec(bone.name);
    if(leg)return (leg[1]==='0'?'F':'R')+leg[2];
    return 'Body';
  };
  const ids=bones.map(partOf);
  const areas=model.hitAreas.map(({bone,box})=>({bone,box,id:partOf(bone)}));
  const material={shell:0,ears:0,lights:1,motors:2,legMetal:2,screen:3,earsLight:4,redPlastic:1,rubber:4,screws:4,rivets:2};
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 normal;
    layout(location=2) in float bone;
    layout(location=3) in vec2 uv;
    uniform mat4 skin[${bones.length}];
    uniform mat3 view;
    uniform vec3 scale;
    uniform vec3 center;
    out vec3 n;
    out float selected;
    out vec2 lcd;
    void main(){
      mat4 m=skin[int(bone)];
      vec3 p=(m*vec4(pos,1.)).xyz;
      gl_Position=vec4((view*(p-center))*scale,1.);
      n=normalize(view*mat3(m)*normal);
      selected=m[0].w;
      lcd=uv;
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 n;
    in vec2 lcd;
    in float selected;
    uniform int finish;
    uniform sampler2D face;
    out vec4 color;
    void main(){
      vec3 N=normalize(n);
      if(N.z<0.)N=-N;
      vec3 R=reflect(vec3(0.,0.,-1.),N);
      float rim=pow(1.-N.z,3.);
      float fill=clamp(.48+.52*dot(N,normalize(vec3(-.55,.86,.38))),0.,1.);
      float soft=pow(max(0.,dot(R,normalize(vec3(-.43,.8,.65)))),8.);
      float strip=smoothstep(.79,.94,abs(dot(R,normalize(vec3(.83,.74,.17)))));
      float edge=smoothstep(.86,1.,-R.z);
      vec3 base=mix(vec3(.105,.13,.165), vec3(.54,.62,.71),float(finish==2));
      if(finish==4)base=vec3(.105,.112,.122);
      vec3 c=base*(.6+fill*.62)+vec3(.27,.285,.3)*(soft+strip*.56);
      c+=vec3(.68,.77,.93)*(.22*rim+.19*edge);
      float focus=clamp(selected,0.,1.);
      c+=vec3(.08,.21,.29)*focus*(.43+fill*.45+rim);
      c+=vec3(.23,.83,1.)*(.65*rim+.16)*max(selected-1.,0.);
      if(finish==1)c=vec3(.98,.26,.25)*(.71+fill*.36);
      if(finish==3){
        vec3 display=texture(face,lcd).rgb;
        c=vec3(.009,.018,.036)+display*1.24+vec3(.12,.175,.21)*(soft+rim+.12*strip);
      }
      color=vec4(c,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    console.warn('Sirius pose viewport',gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const uniforms=Object.fromEntries(['skin[0]','view','scale','center','finish'].map(key=>[key,gl.getUniformLocation(program,key)]));
  gl.enable(gl.DEPTH_TEST);
  // Attach the native quantized buffers directly. Each rigid shell piece
  // belongs to one joint. Rivets use their dominant joint.
  const typeOf=a=>a instanceof Uint16Array ? gl.UNSIGNED_SHORT :
    a instanceof Uint8Array ? gl.UNSIGNED_BYTE : a instanceof Int8Array ? gl.BYTE :
    a instanceof Int16Array ? gl.SHORT : a instanceof Uint32Array ? gl.UNSIGNED_INT : gl.FLOAT;
  const buffers=[];
  function upload(target,data){
    const buffer=gl.createBuffer();
    buffers.push(buffer);
    gl.bindBuffer(target,buffer);
    gl.bufferData(target,data,gl.STATIC_DRAW);
  }
  const draws=Object.entries(model.meshes).map(([name,{geometry:g}])=>{
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    const attach=(location,a)=>{
      const array=a.isInterleavedBufferAttribute?a.data.array:a.array;
      const stride=a.isInterleavedBufferAttribute?a.data.stride:a.itemSize;
      const offset=a.isInterleavedBufferAttribute?a.offset:0;
      upload(gl.ARRAY_BUFFER,array);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location,location===2?1:a.itemSize,typeOf(array),
        a.normalized,stride*array.BYTES_PER_ELEMENT,offset*array.BYTES_PER_ELEMENT);
    };
    attach(0,g.attributes.position);
    attach(1,g.attributes.normal);
    const {skinIndex,skinWeight}=g.attributes;
    if(name==='rivets'){
      const rigid=new Uint8Array(skinIndex.count);
      const components=['getX','getY','getZ','getW'];
      for(let i=0;i<rigid.length;i++){
        let best='getX';
        for(const key of components)if(skinWeight[key](i)>skinWeight[best](i))best=key;
        rigid[i]=skinIndex[best](i);
      }
      attach(2,{array:rigid,itemSize:1,normalized:false});
    }else attach(2,skinIndex);
    if(name==='screen')attach(3,g.attributes.uv);
    upload(gl.ELEMENT_ARRAY_BUFFER,g.index.array);
    return {vao,count:g.index.count,type:typeOf(g.index.array),finish:material[name]??0};
  });
  gl.bindVertexArray(null);
  const display=gl.createTexture();
  const visor=document.createElement('canvas');
  visor.width=192;visor.height=306;
  const ctx=visor.getContext('2d');
  gl.bindTexture(gl.TEXTURE_2D,display);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,visor.width,visor.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const matrices=new Float32Array(bones.length*16);
  const world=screen.matrixWorld.clone();
  const center=model.body.position.clone().set(.012,.127,0);
  const view=new Float32Array(9);
  const [side,up,front,corner,point]=Array.from({length:5},()=>center.clone());
  const ray=model.hitRay.clone(),local=ray.clone();
  const home=.91;
  let width=0,height=0,azimuth=home,elevation=.25,scale=1,version=-1;
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    const pixelRatio=clamp(devicePixelRatio||1,1.6,2.25);
    canvas.width=Math.round(width*pixelRatio);canvas.height=Math.round(height*pixelRatio);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function draw(active,hover) {
    if(!width||!height||gl.isContextLost())return;
    const ca=Math.cos(azimuth),sa=Math.sin(azimuth);
    const ce=Math.cos(elevation),se=Math.sin(elevation);
    side.set(ca,0,-sa);up.set(-sa*se,ce,-ca*se);front.set(sa*ce,se,ca*ce);
    view.set([side.x,up.x,front.x,side.y,up.y,front.y,side.z,up.z,front.z]);
    // Fit transformed bounds, leaving breathing space at the paws and ears.
    scale=Math.min(width/.335,height/.311);
    for(const {bone,box:{min,max}} of areas){
      for(let i=0;i<8;i++){
        corner.set(i&1?min.x:max.x,i&2?min.y:max.y,i&4?min.z:max.z);
        corner.applyMatrix4(bone.matrixWorld).sub(center);
        scale=Math.min(scale,width*.47/Math.abs(side.dot(corner)),height*.473/Math.abs(up.dot(corner)));
      }
    }
    for(let i=0;i<bones.length;i++){
      world.multiplyMatrices(bones[i].matrixWorld,boneInverses[i]).multiply(screen.bindMatrix);
      world.toArray(matrices,16*i);
      // Use the unused bottom row for the active/hover tint in this view only.
      matrices[i*16+3]=ids[i]===hover?2:ids[i]===active?1:0;
    }
    const map=screen.material.emissiveMap;
    if(map?.image && map.version!==version){
      version=map.version;
      ctx.drawImage(map.image,0,0,visor.width,visor.height);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,visor);
    }
    gl.uniformMatrix4fv(uniforms['skin[0]'],false,matrices);
    gl.uniformMatrix3fv(uniforms.view,false,view);
    gl.uniform3f(uniforms.scale,2*scale/width,2*scale/height,-3);
    gl.uniform3f(uniforms.center,center.x,center.y,center.z);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const {vao,count,type,finish} of draws){
      gl.uniform1i(uniforms.finish,finish);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES,count,type,0);
    }
    gl.bindVertexArray(null);
  }
  // Reuse the real model's joint-local hit volumes in the inset's orthographic
  // camera. A near miss is allowed for fingertips only after testing direct hits.
  const bounds=areas[0].box.clone();
  function pick(event) {
    const rect=canvas.getBoundingClientRect();
    const x=((event.clientX-rect.left)/rect.width-.5)*width/scale;
    const y=(.5-(event.clientY-rect.top)/rect.height)*height/scale;
    ray.origin.copy(center).addScaledVector(side,x).addScaledVector(up,y).addScaledVector(front,.45);
    ray.direction.copy(front).negate();
    for(const pad of [0,(event.pointerType==='touch'?14:6)/scale]){
      let nearest=Infinity,winner=null;
      for(const {bone,box,id} of areas){
        local.copy(ray).applyMatrix4(world.copy(bone.matrixWorld).invert());
        if(!local.intersectBox(bounds.copy(box).expandByScalar(pad),point))continue;
        const depth=point.applyMatrix4(bone.matrixWorld).distanceToSquared(ray.origin);
        if(depth<nearest){nearest=depth;winner=id}
      }
      if(winner)return winner;
    }
    return null;
  }
  function dispose(){
    for(const b of buffers)gl.deleteBuffer(b);
    for(const {vao} of draws)gl.deleteVertexArray(vao);
    gl.deleteTexture(display);
    gl.deleteProgram(program);
  }
  return {draw,pick,resize,dispose,orbit(dx,dy){
    azimuth+=dx*.012;
    elevation=clamp(elevation+dy*.008,-.2,.9);
  },reset(){azimuth=home;elevation=.25}};
}

// The visor is in front of the head pivot. Use a point just below the eyes
// on its glass and a point on the rotating leg cover. The canvas itself
// is translated and scaled responsively, so use its real viewport rectangle.
function attachLeader(section,{model,stage,story,motion}){
  const guide=section.querySelector('[data-part-guide]');
  const leader=document.querySelector('.part-leader');
  const canvas=stage.renderer.domElement;
  if(!leader||!guide||!canvas)return;
  const point=model.head.position.clone();
  leader.classList.add('pose-target');
  stage.onFrame(()=>{
    if(story.active?.id!=='dev-joints'||leader.hidden)return;
    const selected=document.body.dataset.selectedPart;
    if(selected==='Head'){
      // LCD center ≈ (0, 42.6, -30.3) mm, shifted 7 mm down the sloped glass.
      model.head.localToWorld(point.set(0,.0484,-.0263));
    }else if(selected==='Leg'){
      const leg=motion.hbPose?.state.leg||section.querySelector('[data-joint-leg][aria-checked=true]')?.dataset.jointLeg||'FR';
      const limb=model.legs[leg];
      limb.auxLower.localToWorld(point.set(leg.endsWith('R') ? .011 : -.011,.036,-.004));
    }else model.body.localToWorld(point.set(-.01,-.006,.005));
    point.project(stage.camera);
    const rect=canvas.getBoundingClientRect(),label=guide.getBoundingClientRect();
    const x=rect.left+(point.x+1)*rect.width*.5,y=rect.top+(1-point.y)*rect.height*.5;
    const dx=(label.left+label.width*.5<x?label.right:label.left)-x;
    const dy=label.top+label.height*.5-y;
    leader.style.left=x+'px';leader.style.top=y+'px';
    leader.style.width=Math.hypot(dx,dy)+'px';
    leader.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
  });
}

export function mountPoseMesh(context) {
  const section=document.querySelector('#joints');
  if(!section)return;
  attachLeader(section,context);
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
  let viewport=makeViewport(canvas,model);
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
  // The right foreleg is closest to the camera from the editor's opening angle.
  if(!frames.length && state.leg==='FL' && !rig.playing)legButton('FR').click();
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
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('pagehide',event=>{
    if(!event.persisted){observer.disconnect();viewport.dispose()}
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    panel.classList.add('pose-unavailable');
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    const restored=makeViewport(canvas,model);
    if(!restored)return;
    viewport=restored;
    panel.classList.remove('pose-unavailable');
    resize();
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
