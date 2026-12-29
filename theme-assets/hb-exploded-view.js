/*
 * Sirius component study. This script is private to workbench.html.
 * Keep the page's WebGL renderer, camera, original geometry and rig. The
 * production showcase is not patched or mounted anywhere outside this panel.
 */
(() => {
  'use strict';
  const clamp = t => Math.max(0,Math.min(1,t));
  const ease = t => clamp(t)**2 * (3-2*clamp(t));
  const mix = (a,b,t) => a+(b-a)*t;
  const step = (t,a,b) => ease((t-a)/(b-a));
  const rad = Math.PI / 180;
  // Lens target and dimensions are millimetres. Azimuth and elevation are degrees.
  const wide = [18,119,0,54,16,368];
  const views = {
    body: {
      title:'机身',caption:'上盖向两侧展开，尾部和背脊饰板抬起，电池从下方分离。',
      pin:[-31,185,4],lens:[-10,158,0,109,34,239],size:258,turn:21,duration:1.46,
      guides:[
        [[-67,176,24],[0,37,39]], [[-67,176,-24],[0,37,-39]],
        [[-28,183,0],[0,56,0]], [[-105,153,0],[-49,0,0]], [[-10,120,0],[0,-66,0]]
      ]
    },
    leg:{
      title:'腿部',caption:'驱动单元与连杆沿关节轴线错开，足端向下移出。可横向拖动模型查看内外两侧。',
      pin:[77,111,57],lens:[68,86,54,50,9,247],size:292,turn:-17,duration:1.36,
      guides:[
        [[61,167,66],[0,0,80]], [[52,163,47],[0,0,-81]],
        [[52,55,65],[0,0,65]], [[80,7,69],[0,-43,20]]
      ]
    },
    head:{
      title:'头部',caption:'两侧耳件分开，面屏与上盖依次抬起，露出下壳和颈部连接件。',
      pin:[134,223,17],lens:[122,224,0,62,18,132],size:212,turn:-38,duration:1.48,
      guides:[
        [[100,215,23],[0,0,64]], [[100,215,-23],[0,0,-64]],
        [[138,219,0],[24,66,0]], [[100,185,0],[0,-22,0]]
      ]
    },
    battery:{
      title:'电源',caption:'镜头转向机身底部。电池沿下方移出，展示电池外壳与底部仓位的相对位置。',
      pin:[-22,123,19],lens:[-10,113,0,93,-28,157],size:158,turn:24,duration:1.2,
      guides:[ [[-42,120,17],[0,-90,0]], [[22,120,17],[0,-90,0]], [[-42,120,-17],[0,-90,0]], [[22,120,-17],[0,-90,0]] ]
    }
  };
  const neutral='点击标记查看部件。横向拖动模型可调整角度，拖动进度条可查看展开和复原过程。';

  // A single lens in rig space. The camera lives independently of the active mesh
  // mask. All timings are seconds, so the same move can be run or scrubbed.
  const burst=u=>1-(1-u)**4*(1+4*u);
  const flight=t=>{ const u=clamp(t);return u*u*(6+u*(-8+3*u)) };
  const near=(angle,origin)=>origin+((angle-origin+180)%360+360)%360-180;
  const overview=()=>({key:null,lens:wide.slice(),separation:0,retain:1,hover:0,context:1,guides:0,action:'整机'});
  function planMove(from, target, velocity){
    const old=from.key && views[from.key];
    const amount=burst(from.separation)*from.retain;
    const close=old ? .294*Math.sqrt(Math.max(0,amount))+.15*(1-from.context) : 0;
    const dest=target?views[target].lens.slice():wide.slice();
    dest[3]=near(dest[3],from.lens[3]);
    const angle=Math.hypot(dest[3]-from.lens[3],dest[4]-from.lens[4]);
    const cross=old&&target&&from.key!==target;
    const travel=(cross?.53:.445)+Math.min(.24,angle*.00185);
    const depart=close*.72;
    const release=depart+travel*.92;
    const duration=target?release+views[target].duration:depart+travel;
    return {from,target,dest,close,depart,travel,release,duration,cross,velocity};
  }

  function sample(move,elapsed){
    const {from,target,dest,close,depart,travel,release,duration,cross}=move;
    const t=clamp((elapsed-depart)/travel);
    const k=cross?ease(t):flight(t);
    const lens=dest.map((v,i)=>mix(from.lens[i],v,k));
    // Logarithmic framing gives equal perceived speed at either end. Truck back
    // only enough to clear the next joint, never return to a preset wide shot.
    const bridge=cross?Math.sin(Math.PI*k):0;
    lens[5]=Math.exp(mix(Math.log(from.lens[5]),Math.log(dest[5]),k))*(1+.27*bridge);
    lens[4]+=4.2*bridge;
    // Preserve the live lens velocity through a retarget, then ease into
    // the new spline. Never replay clicks from an obsolete camera pose.
    if(move.velocity && elapsed<.19){
      const carry=elapsed*(1-elapsed/.19)**3;
      for(let i=0;i<6;i++)lens[i]+=move.velocity[i]*carry;
    }
    if(close && elapsed<close){
      const r=elapsed/close;
      const keep=1-ease(r);
      return {...from,lens,context:mix(from.context,1,step(r,.31,1)),
        retain:from.retain*keep,guides:from.guides*(1-step(r,0,.56)),action:'合拢'};
    }
    if(!target)return {...overview(),lens,action:t<1?'回到整机':'整机'};
    const view=views[target];
    const u=clamp((elapsed-release)/view.duration);
    const open=burst(u);
    const coast=1-(1-u)**3*(1+3*u);

    lens[3]+=view.turn*coast;
    lens[5]=mix(lens[5],view.size,open);
    if(target==='body'){lens[0]-=26*open;lens[2]-=13*open}
    if(target==='leg')lens[1]-=9*open;
    if(target==='head'){lens[2]+=10*open;lens[4]-=6*coast}
    if(target==='battery')lens[1]-=57*open;
    const seconds=Math.max(0,elapsed-duration);
    const drift=ease(seconds/.58);
    const orbit=seconds*Math.PI*2/8.4;
    lens[3]+=drift*(2.85*Math.sin(orbit)+.55*Math.sin(orbit*1.74));
    lens[4]+=drift*1.16*Math.sin(orbit*1.27);
    lens[1]+=drift*1.25*Math.sin(orbit*1.61);
    lens[5]*=1+drift*.009*Math.sin(orbit*.83);
    const context=mix(1,target==='battery'?.022:0,step(t,.32,.99));
    return {key:target,lens,separation:u,retain:1,context,
      hover:drift*.014*Math.sin(orbit*1.57),guides:step(u,.09,.58),
      action:elapsed<release?(cross?'转场':'推进'):u<1?'展开':'特写'};
  }

  // Partition once while the poster is still covering the canvas. Switching
  // parts then only swaps index buffers and the battery boundary is unchanged.
  function cacheParts(r){
    const parts=r.parts.primitives;
    for(const {mesh,indices} of parts) {
      const g=mesh.geometry;
      g.clearGroups();g.addGroup(0,indices.length,0);
    }
    const table=new Map();
    function store(key){
      table.set(key,parts.map(({mesh})=>{
        const g=mesh.geometry;
        return {indices:g.index.array.slice(),groups:g.groups.slice()};
      }));
    }
    store(null);
    for(const key of Object.keys(views)){r.parts.set(key);store(key)}
    return key=>{
      const rows=table.get(key);
      for(const [i,{mesh}] of parts.entries()){
        const g=mesh.geometry;
        g.index.array.set(rows[i].indices);g.index.needsUpdate=true;
        g.groups=rows[i].groups;
      }
    };
  }

  // These intervals are complete, welded components of hb-bf327b266-sirius.glb.
  // [first, last, delta x/y/z in mm, start phase]. They do not cut faces.
  const offsets = {
    '机身材质':[
      [23121,42127,0,-66,0,.04],                         // battery
      [128678,135820,0,37,-39,.18], [135821,143206,0,37,39,.18],
      [114443,117227,-12,-28,0,.12], [143207,143922,0,-27,0,.11],
      [143923,144792,29,0,0,.15], [214463,214593,0,58,0,.13],
      [42128,47434,0,-28,0,.13],[47435,59299,0,-21,0,.09], // neck
      [79665,81766,0,0,-21,.03], [81767,84122,0,0,21,.03],
      [84123,85088,0,0,45,.06], [85089,85886,0,0,64,0],
      [85887,100017,10,32,0,.22],                        // head upper
      [100018,101096,0,0,-45,.06], [101097,101786,0,0,-64,0],
      [239225,239227,0,0,45,.06], [239228,239230,0,0,-45,.06],
      [2255,5145,0,0,23,.09], [5146,7842,0,-9,15,.18], [7843,12664,0,-43,20,.01]
    ],
    '耳朵':[[0,10933,0,0,51,.08],[22043,26251,0,0,45,.06],[26252,30331,0,0,-45,.06]],
    '耳朵灰白':[[0,6,0,0,45,.06],[7,13,0,0,-45,.06],[14,37,0,0,45,.06],[38,57,0,0,-45,.06]],
    '全身灯光':[
      [218,2363,0,0,64,0], [2364,4412,0,0,-64,0],
      [4861,5224,0,0,-77,.08], [5225,6492,0,56,0,.12],[6493,7766,-49,0,0,.06]
    ],
    '电机材质':[[83881,113033,0,0,-77,.08]],
    '腿部金属灰':[
      [0,4238,0,0,-50,.16], [4239,8294,0,0,-26,.18],
      [8295,10467,0,-9,-16,.18], [10468,12506,0,-22,15,.08],
      [12507,14069,0,0,78,.01], [42048,47125,-49,0,0,.06]
    ],
    'screen-face':[[0,3881,24,66,0,.11],[3882,4089,19,5,0,.13]],
    '按钮橡胶':[[0,4863,0,56,0,.12],[4864,16948,-39,25,0,.04],[16949,19132,0,56,0,.12]],
    '红色塑胶':[[0,468,0,0,78,.01],[1445,1496,0,0,27,.08],[1497,1592,0,0,-27,.08]],
    '铆钉':[[4404,8807,0,-9,53,.02],[19776,20135,0,-10,-30,.13],[20136,20495,0,0,-30,.13]],
    '黑色六角螺钉':[[4352,4607,0,57,0,0],[4608,4863,0,37,-60,0],[4864,5119,0,37,60,0],
      [5120,5375,0,57,0,0],[5376,5631,0,0,-45,0],[5632,5887,0,0,45,0],[5888,6143,0,-43,46,0]]
  };

  function prepareParts(r,progress,normalField,Vector3){
    for(const part of r.parts.primitives){
      const {mesh,solid,ghost,weights,battery}=part;
      const geo=mesh.geometry, count=geo.attributes.position.count;
      const attr=new geo.attributes.detailFocus.constructor(new Float32Array(count*4),4);
      // These meshes use a uniform positive world scale, with no axis rotation.
      const unit=.001/mesh.matrixWorld.elements[0];
      for(const [first,last,x,y,z,delay] of offsets[solid.name]||[]){
        for(let i=first;i<=last;i++) attr.setXYZW(i,x*unit,y*unit,z*unit,delay);
      }
      // The fastener indices have interleaved seams. Select by rigid bone.
      if(solid.name==='黑色六角螺钉'){
        for(let i=0;i<4352;i++) if(weights.leg[i]>.5) attr.setXYZW(i,0,0,83*unit,0);
      }
      // Show the lower shell in both the body and dedicated power study.
      if(solid.name==='机身材质') for(let i=0;i<count;i++)if(battery[i])weights.body[i]=1;
      // The original geometry has already been drawn and cached without travel.
      // A fresh geometry guarantees the new attribute is bound before first draw.
      mesh.geometry=geo.clone();
      mesh.geometry.setAttribute('travel',attr);
      // Never subdivide the workbench: separation relies on the original vertex IDs.
      const {normal}=normalField(mesh,Vector3);
      mesh.geometry.setAttribute('normal',new attr.constructor(normal,3));
      geo.dispose();
      mesh.frustumCulled=false;
      ghost.color.copy(solid.color);
      ghost.emissive.copy(solid.emissive);
      ghost.emissiveIntensity=solid.emissiveIntensity;
      ghost.depthWrite=true;
      ghost.transparent=true;
      solid.onBeforeCompile=shader=>{
        shader.uniforms.spread=progress;
        shader.vertexShader='attribute vec4 travel; uniform vec3 spread;\n'+shader.vertexShader.replace(
          '#include <skinning_vertex>',
          '#include <skinning_vertex>\nfloat delay = travel.w * 0.52;\n          float p = clamp((spread.x-delay)/(1.-delay),0.,1.);\n          float m = 1.-p;\n          float openPart = 1.-m*m*m*m*(1.+4.*p);\n          transformed += travel.xyz * openPart * spread.y * (1.+spread.z);'
        );
      };
      solid.customProgramCacheKey=()=>'hb-component-splay-v2';
      solid.needsUpdate=true;
    }
  }

  function configureAssets(){
    // The bundled showcase resolves original GLB and face paths through this hook.
    if(globalThis.HBSiriusDraft)return;
    function asset(input){
      const url=new URL(input instanceof Request?input.url:input,document.baseURI);
      return url.origin===location.origin && Object.hasOwn(detailFiles,url.pathname)
        ? new URL(detailFiles[url.pathname],document.baseURI).href : input;
    }
    globalThis.HBSiriusDraft={
      asset,media:asset,
      fetch(input,init){
        const mapped=asset(input);
        return fetch(input instanceof Request&&mapped!==input?new Request(mapped,input):mapped,init);
      }
    };
  }

  class SiriusExploded extends HTMLElement{
    connectedCallback(){
      this.stopper=new AbortController();
      const events={signal:this.stopper.signal};
      const get=s=>this.querySelector(s);
      this.stage=get('.hb-x-stage');
      this.range=get('input');
      this.out=get('output');
      this.play=get('.hb-x-play');
      this.reset=get('.hb-x-reset');
      this.badge=get('.hb-x-badge');
      this.marks=get('.hb-x-marks');
      this.plate=document.querySelector('#detail-reference img');
      this.guide=get('.hb-x-guides');
      this.plateInitial=this.plate.getAttribute('src');
      this.buttons=[...get('.hb-x-parts').children];
      this.phase=0;
      this.pose=overview();
      this.inView=true;
      this.yaw=0;
      this.selected=null;
      this.reduced=matchMedia('(prefers-reduced-motion:reduce)');
      this.progress={value:null};
      this.marks.setAttribute('aria-hidden','true');
      this.marks.inert=true;
      this.buttons.forEach(button=>{
        const key=button.dataset.part;
        const pin=document.createElement('button');
        pin.type='button';
        pin.className='hb-x-pin';
        pin.dataset.part=key;
        pin.setAttribute('aria-label','拆解'+views[key].title);
        pin.innerHTML='<span>'+views[key].title+'</span>';
        this.marks.append(pin);
        button.setAttribute('aria-pressed','false');
      });
      this.addEventListener('click',e=>{
        const key=e.target.closest('[data-part]')?.dataset.part;
        if(key)this.select(key);
      },events);
      this.reset.onclick=()=>this.select(null);
      this.play.onclick=()=>{
        if(this.running){this.halt();return}
        if(this.reduced.matches&&this.phase===1&&this.selected){this.select(null);return}
        if(!this.move||(!this.selected&&this.phase===1)){this.select('body');return}
        this.resume();
      };
      this.range.oninput=()=>{
        const value=Number(this.range.value)/1000;
        this.halt();
        if(!this.move||(!this.selected&&this.phase===1)){
          this.selected='body';
          this.describe('body');
          this.move=planMove(overview(),'body');
        }
        this.seek(this.selected?value:1-value);
      };
      this.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&this.selected)this.select(null);
      },events);
      this.reduced.addEventListener('change',()=>{
        if(this.reduced.matches&&this.move){this.halt();this.seek(1)}
        this.setControls();
      },events);
      const park=()=>{
        cancelAnimationFrame(this.anim);
        this.anim=0;this.previousTime=null;
        this.schedule();
      };
      document.addEventListener('visibilitychange',park,events);
      this.viewport=new IntersectionObserver(([e])=>{this.inView=e.isIntersecting;park()});
      this.viewport.observe(this.stage);
      this.init();
    }
    async init(){
      try{
        if(location.protocol==='file:')throw Error('Local image review');
        configureAssets();
        const [api,{normalField}]=await Promise.all([
          import(new URL(this.dataset.engine,document.baseURI).href),
          import(new URL(this.dataset.surface,document.baseURI).href)
        ]);
        if(!this.isConnected)return;
        const rig=await api.mountReserveDetailShowcase(this.querySelector('.hb-x-host'),{
          autoplay:false,reducedMotion:false,preset:'body'
        });
        if(!this.isConnected){rig.dispose();return}
        this.rig=rig;
        this.vector=new api.Vector3();
        rig.resizeObserver.disconnect();
        rig.mobileQuery.removeEventListener('change',rig.onMobile);
        rig.floor.visible=false;
        rig.renderer.shadowMap.enabled=false;
        rig.renderer.toneMappingExposure=1.26;
        rig.scene.background.set(0x101319);
        const rim=new api.DirectionalLight(0xffc0bc,2.2);
        rim.position.set(-.38,.24,-.7);
        const bounce=new api.DirectionalLight(0xc0d8ff,2.05);
        bounce.position.set(-.45,-.88,.38);
        rig.scene.add(rim,bounce);
        this.progress.value=new api.Vector3();
        prepareParts(rig,this.progress,normalField,api.Vector3);
        this.usePart=cacheParts(rig);
        this.resize=new ResizeObserver(()=>this.fit());
        this.resize.observe(this.stage);
        this.interactions();
        this.bind(null);
        this.badge.textContent='整机';
        this.marks.inert=false;
        this.marks.setAttribute('aria-hidden','false');
        this.fit();
        this.dataset.ready='true';
        this.range.disabled=this.play.disabled=false;
        if(this.selected)this.select(this.selected);
      }catch(error){
        if(!this.isConnected)return;
        if(location.protocol!=='file:') console.warn('Sirius model preview:',error.message);
        this.disposeRig();
        this.fallback=true;
        this.select(this.selected);
        this.querySelector('.hb-x-scrub').hidden=true;
      }
    }
    fit(){
      if(!this.rig)return;
      const {renderer,camera}=this.rig;
      const w=this.stage.clientWidth,h=this.stage.clientHeight;
      if(!w||!h)return;
      const dpr=Math.min(2,Math.max(1.5,devicePixelRatio||1),1920/w);
      renderer.setSize(Math.floor(w*dpr),Math.floor(h*dpr),false);
      camera.aspect=w/h;
      this.draw();
    }
    interactions(){
      const canvas=this.rig.canvas;
      canvas.style.cursor='grab';
      let grab=null;
      canvas.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        grab={x:e.clientX,y:e.clientY,yaw:this.yaw};
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor='grabbing';
      };
      canvas.onpointermove=e=>{
        if(!grab||!e.isPrimary)return;
        const dx=e.clientX-grab.x;
        if(Math.abs(dx)>4){
          this.yaw=grab.yaw+dx*165/this.stage.clientWidth;
          this.draw();
        }
      };
      canvas.onpointerup=e=>{
        if(!grab||!e.isPrimary)return;
        if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<6 && !this.marks.inert){
          const bounds=this.stage.getBoundingClientRect();
          const x=e.clientX-bounds.x,y=e.clientY-bounds.y;
          const distances=Object.entries(views).map(([id,view])=>{
            const p=this.project(view.pin);
            return [id,Math.hypot(x-p[0],y-p[1])];
          }).sort((a,b)=>a[1]-b[1]);
          if(distances[0][1]<this.stage.clientHeight*.18)this.select(distances[0][0]);
        }
        grab=null;
        canvas.style.cursor='grab';
      };
      canvas.onpointercancel=()=>{grab=null;canvas.style.cursor='grab'};
    }
    describe(key){
      const group=views[key];
      const button=this.buttons.find(el=>el.dataset.part===key);
      this.buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      this.plate.src=button?button.dataset.plate:this.plateInitial;
      this.plate.alt=group?'Sirius · '+group.title+'结构参考':'Sirius · 机身内部结构';
      document.querySelector('#detail-name').textContent=group?group.title:'选择一个部位';
      document.querySelector('#detail-copy').textContent=group?group.caption:neutral;
      this.reset.disabled=!key;
      if(this.fallback){
        this.querySelector('.hb-x-poster img').src=this.plate.src;
        this.querySelector('.hb-x-poster').style.background='#fff';
        this.badge.style.color='#1a1d24';
        this.reset.style.cssText='background:#202329';
        this.badge.textContent='静态参考 · 需 WebGL';
        document.querySelector('#detail-copy').textContent='选择下面的部位可查看参考图。在线或本地服务器打开工作台，并启用 WebGL 后可查看三维拆解。';
      }
    }
    bind(key){
      if(this.bound===key)return;
      this.bound=key;
      this.usePart(key);
      this.rig.canvas.setAttribute('aria-label',key?'Sirius '+views[key].title+'三维分解图':'Sirius 整机三维模型');
      this.guide.innerHTML=key?views[key].guides.map(()=>'<line/>').join(''):'';
    }
    select(key){
      this.selected=key;
      this.describe(key);
      if(!this.rig)return;
      let velocity;
      if(this.running&&this.elapsed>.008){
        const before=sample(this.move,this.elapsed-.008).lens;
        velocity=this.pose.lens.map((v,i)=>(v-before[i])/.008);
      }
      this.halt();
      const from={...this.pose,lens:this.pose.lens.slice()};
      from.lens[3]+=this.yaw;
      this.yaw=0;
      this.move=planMove(from,key,velocity);
      this.elapsed=0;
      if(this.reduced.matches){this.seek(1);return}
      this.showFrame(0);
      this.resume();
    }
    setControls(){
      const label=this.running?'暂停':this.phase<1?(this.phase>0?'继续':'播放'):
        this.selected?(this.reduced.matches?'复原':'继续'):'播放';
      if(this.play.textContent!==label)this.play.textContent=label;
    }
    halt(){
      cancelAnimationFrame(this.anim);
      this.anim=0;this.running=false;this.previousTime=null;
      this.setControls();
    }
    schedule(){
      if(!this.running||document.hidden||!this.inView||this.anim)return;
      this.anim=requestAnimationFrame(this.frame);
    }
    resume(){
      if(this.reduced.matches){this.seek(1);return}
      this.running=true;this.previousTime=null;
      this.setControls();
      this.schedule();
    }
    frame=now=>{
      this.anim=0;
      if(!this.running||!this.rig)return;
      const floating=this.elapsed>=this.move.duration;
      if(this.previousTime!=null){
        const delta=(now-this.previousTime)*.001;
        if(floating&&delta<.032){this.schedule();return}
        this.elapsed+=Math.min(.085,delta);
      }
      this.previousTime=now;
      this.showFrame(this.elapsed);
      if(this.phase===1&&!this.selected)this.halt();
      else this.schedule();
    };
    seek(phase){
      if(!this.move)return;
      this.elapsed=clamp(phase)*this.move.duration;
      this.showFrame(this.elapsed);
      this.setControls();
    }
    showFrame(elapsed){
      const phase=this.phase=clamp(elapsed/this.move.duration);
      this.pose=sample(this.move,elapsed);
      if(phase===1&&!this.selected)this.pose=overview();
      this.bind(this.pose.key);
      const completed=this.selected?phase:1-phase;
      const value=Math.round(completed*1000);
      if(this.lastValue!==value){
        this.range.value=value;
        this.out.value=Math.round(completed*100)+'%';
        this.range.setAttribute('aria-valuetext',this.out.value);
        this.lastValue=value;
      }
      const hide=!!this.selected||phase<1;
      if(this.marks.inert!==hide){
        this.marks.setAttribute('aria-hidden',String(hide));
        this.marks.inert=hide;
      }
      const label=(this.bound?views[this.bound].title+' · ':'')+this.pose.action;
      if(this.badge.textContent!==label)this.badge.textContent=label;
      this.draw();
    }
    project(coords){
      const p=this.vector.fromArray(coords).multiplyScalar(.001).project(this.rig.camera);
      return [(1+p.x)*.5*this.stage.clientWidth,(1-p.y)*.5*this.stage.clientHeight];
    }
    draw(){
      const rig=this.rig;
      if(!rig)return;
      const {camera,renderer,scene}=rig;
      const {lens,separation,retain,hover,context,guides}=this.pose;
      const power=this.bound==='battery';
      const spread=burst(separation)*retain*(1+hover);
      this.progress.value.set(power?0:separation,retain,hover);
      rig.battery.out.k=power?spread:0;
      rig.battery.apply();
      for(const {ghost} of rig.parts.primitives){
        ghost.opacity=context;ghost.visible=context>.001;
      }
      let [x,y,z,az,el,height]=lens;
      az=(az+this.yaw)*rad;el*=rad;
      const framing=Math.max(1,1.255/camera.aspect);
      const distance=height*.001*framing*.5/Math.tan(camera.fov*.5*rad);
      const target=this.vector.set(x*.001,y*.001,z*.001);
      camera.position.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)).multiplyScalar(distance).add(target);
      camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      renderer.render(scene,camera);
      if(!this.marks.inert)for(const pin of this.marks.children){
        const [left,top]=this.project(views[pin.dataset.part].pin);
        pin.style.left=left+'px';pin.style.top=top+'px';
      }
      this.guide.style.opacity=guides*.51;
      if(this.bound&&guides>0)views[this.bound].guides.forEach(([a,delta],i)=>{
        const [x1,y1]=this.project(a);
        const [x2,y2]=this.project(a.map((d,n)=>d+delta[n]*spread));
        for(const [key,val] of Object.entries({x1,y1,x2,y2}))this.guide.children[i].setAttribute(key,val.toFixed(2));
      });
    }
    disposeRig(){
      this.viewport?.disconnect();
      this.resize?.disconnect();
      this.usePart=null;
      this.rig?.dispose();
      this.rig=null;
    }
    disconnectedCallback(){
      this.halt();
      this.stopper.abort();
      this.disposeRig();
    }
  }
  customElements.define('sirius-exploded',SiriusExploded);
})();
