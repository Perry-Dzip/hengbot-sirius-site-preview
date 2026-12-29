/*
 * Single scene shared by the reservation page and the selection workbench.
 * All motion is on the supplied rig. Only the four buttons can open a part.
 */
(() => {
  'use strict';
  const clamp = t => Math.max(0,Math.min(1,t));
  const ease = t => clamp(t)**2 * (3-2*clamp(t));
  const mix = (a,b,t) => a+(b-a)*t;
  const step = (t,a,b) => ease((t-a)/(b-a));
  const rad = Math.PI / 180;
  // EN heading, EN benefit, Chinese heading, Chinese benefit. The storefront
  // reads only the preview indices. Ballots never change its published copy.
  const catalog={
    "body": [
      [
        "Why does Sirius look like a dog?",
        "A gently curved back and a narrow waist give Sirius a dog’s silhouette.",
        "为什么 Sirius 看起来像小狗？",
        "背部微微拱起，腰身向内收。从侧面看，一眼就能认出小狗的轮廓。"
      ],
      [
        "Why does the shell curve here?",
        "It curves around the shoulders so the front legs can swing freely.",
        "肩膀这里为什么要收进去？",
        "外壳沿着肩关节向内收，给前腿留出前后摆动的空间。"
      ],
      [
        "Ready to run?",
        "A raised chest and tucked waist make Sirius look ready to run.",
        "站着，也像要起跑。",
        "Sirius 挺着胸，腰身收紧。隔着客厅看过去，就像小狗正准备往前跑。"
      ],
      [
        "Is Sirius easy to carry?",
        "Sirius weighs about 1 kg (2.2 lb) without the battery.",
        "抱着它会很重吗？",
        "不含电池，Sirius 约重 1 千克。"
      ],
      [
        "How does it keep its balance?",
        "A sensor detects a tilt and helps Sirius adjust its stance.",
        "脚下晃了，它怎么站稳？",
        "机身里的传感器能察觉倾斜，Sirius 会随之调整站姿。"
      ]
    ],
    "leg": [
      [
        "Does Sirius move like a dog?",
        "Sirius bows with its front legs bent and hips high, inviting you to play.",
        "它的动作哪里像小狗？",
        "前腿弯下，胸口伏低，后腿还撑着。小狗邀你玩时，就是这个姿势。"
      ],
      [
        "Can Sirius crouch?",
        "Sirius bends all four legs together to lower its body and steady itself.",
        "它能蹲低一点吗？",
        "四条腿一起弯，整个身体就降了下来。脚下晃动时，它能站得更稳。"
      ],
      [
        "What makes each step look natural?",
        "The joints fold as each paw lifts and extend as it lands.",
        "为什么走起路来自然？",
        "抬爪时，腿上的连杆跟着折起。爪子往前落，腿也随之伸开。"
      ],
      [
        "Can it step sideways?",
        "Each leg can swing out to the side so Sirius can sidestep without turning.",
        "能横着走吗？",
        "能。腿部关节能向外摆，Sirius 不用先转身就能往旁边挪一步。"
      ],
      [
        "What can each leg do?",
        "Three degrees of freedom let each leg reach forward, step sideways and crouch.",
        "一条腿能往几个方向动？",
        "每条腿有三个自由度，能往前迈、往旁边挪，也能弯下来伏低身体。"
      ]
    ],
    "head": [
      [
        "Can a robot dog look curious?",
        "Sirius turns its head, and the eyes on its screen glance your way.",
        "机器狗也会好奇地看我吗？",
        "Sirius 转过头，面屏上的眼睛跟着朝你这边瞄了一眼。"
      ],
      [
        "Can it look up at me?",
        "The neck turns and tilts so Sirius can look up without taking a step.",
        "它能抬头看我吗？",
        "头部能上下摆动，也能左右转。Sirius 四只爪子站在原地，就能抬头看你。"
      ],
      [
        "What happens when I tap its face?",
        "Tap to change the expression. Press and hold to open the menu.",
        "摸摸它的脸，会怎样？",
        "轻点面屏就能换个表情。按住一会儿，还能打开菜单。"
      ],
      [
        "What does Sirius do at rest?",
        "Even when Sirius sits still, you can see it blink on the 1.83-inch screen.",
        "坐着不动，也有小表情。",
        "Sirius 安静地坐着，1.83 英寸面屏上的眼睛还会轻轻眨一下。"
      ],
      [
        "Can I see what Sirius sees?",
        "The app shows a dog’s-eye view from the camera below the screen.",
        "从它的视角看，家里什么样？",
        "摄像头就在眼睛下方。打开 App，看看小狗视角里的客厅。"
      ]
    ],
    "battery": [
      [
        "Can I swap the battery?",
        "Yes. The battery slides out from underneath. The Essentials kit includes a spare.",
        "电池能换吗？",
        "能。电池从机身底部抽出，换上充好的就能接着玩。Essentials 套装含备用电池。"
      ],
      [
        "Can I play while a spare charges?",
        "With Essentials, you can play while the spare charges in the dock.",
        "备用电池充电时还能玩吗？",
        "Essentials 有两块电池和一个充电座。一块装在 Sirius 身上，另一块放在座上充电。"
      ],
      [
        "Where is the battery?",
        "It slots underneath, keeping the back smooth from shoulders to tail.",
        "电池藏在哪儿？",
        "电池收在机身下方，从肩膀到尾巴，背部的弧线保持完整。"
      ],
      [
        "How long can we play?",
        "Expect about 40 to 60 minutes of active play, depending on the moves.",
        "充一次电能玩多久？",
        "持续活动约 40 至 60 分钟，具体时长取决于做哪些动作。"
      ],
      [
        "How long does charging take?",
        "About 50 to 60 minutes with a 30 W PD charger.",
        "充满电要多久？",
        "用 30 W PD 充电器，充满一块电池约需 50 至 60 分钟。"
      ]
    ]
  };
  const parts=Object.keys(catalog);
  const label={body:['Body','机身'],leg:['Legs','腿部'],head:['Head','头部'],battery:['Power','电源']};
  const wide = [18,123,0,55,16,362];
  // Lens target and dimensions are millimetres. Azimuth and elevation are degrees.
  const views = {
    body: {
      lens:[0,158,0,77,24,232],size:311,turn:-26,duration:1.48,
      guides:[
        [[44,185,0],[23,82,0]], [[-67,176,24],[0,47,32]], [[-67,176,-24],[0,47,-32]],
        [[22,153,33],[0,-21,62]], [[22,153,-33],[0,-21,-62]],
        [[-31,181,0],[0,75,0]], [[-97,158,0],[-56,0,0]]
      ]
    },
    leg:{
      lens:[68,86,54,50,9,247],size:292,turn:-17,duration:1.36,
      guides:[
        [[61,167,66],[0,0,80]], [[52,163,47],[0,0,-81]],
        [[52,55,65],[0,0,55]], [[80,7,69],[0,-43,20]]
      ]
    },
    head:{
      lens:[122,224,0,62,18,132],size:212,turn:-38,duration:1.48,
      guides:[
        [[100,215,23],[0,0,64]], [[100,215,-23],[0,0,-64]],
        [[138,219,0],[24,66,0]], [[100,185,0],[0,-22,0]]
      ]
    },
    battery:{
      lens:[-6,143,0,68,-21,207],size:232,turn:22,duration:1.2
    }
  };
  // A single lens in rig space. The camera lives independently of the active mesh
  // mask. All timings are seconds, so the same move can be run or scrubbed.
  const burst=u=>1-(1-u)**4*(1+4*u);
  const flight=t=>{ const u=clamp(t);return u*u*(6+u*(-8+3*u)) };
  const near=(angle,origin)=>origin+((angle-origin+180)%360+360)%360-180;
  const overview=()=>({key:null,focus:0,lens:wide.slice(),separation:0,retain:1,hover:0,context:1,guides:0,action:'整机'});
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
    const focus=mix(from.focus,target?1:0,k);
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
      return {...from,lens,focus,context:mix(from.context,1,step(r,.31,1)),
        retain:from.retain*keep,guides:from.guides*(1-step(r,0,.56)),action:'合拢'};
    }
    if(!target)return {...overview(),lens,focus,action:t<1?'回到整机':'整机'};
    const view=views[target];
    const u=clamp((elapsed-release)/view.duration);
    const open=burst(u);
    const coast=1-(1-u)**3*(1+3*u);

    lens[3]+=view.turn*coast;
    lens[5]=mix(lens[5],view.size,open);
    if(target==='body'){lens[0]-=12*open;lens[1]+=15*open;lens[4]+=10*coast}
    if(target==='leg')lens[1]-=9*open;
    if(target==='head'){lens[2]+=10*open;lens[4]-=6*coast}
    if(target==='battery'){lens[1]-=33*open;lens[4]+=7*coast}
    const seconds=Math.max(0,elapsed-duration);
    const drift=ease(seconds/.58);
    const orbit=seconds*Math.PI*2/8.4;
    lens[3]+=drift*(2.85*Math.sin(orbit)+.55*Math.sin(orbit*1.74));
    lens[4]+=drift*1.16*Math.sin(orbit*1.27);
    lens[1]+=drift*1.25*Math.sin(orbit*1.61);
    lens[5]*=1+drift*.009*Math.sin(orbit*.83);
    const context=1-step(t,.32,.99);
    return {key:target,lens,focus,separation:u,retain:1,context,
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

  // Complete, face-checked runs of the supplied GLB, including coincident
  // interface edges at the shoulder bridge and the centre of the two halves.
  // [first, last, delta X/Y/Z (mm), start phase]. No geometry is cut.
  const offsets = {
    '机身材质':[
      [59300,59689,46,0,0,.09],                         // front insert
      [117228,128677,10,63,0,.04],                      // front shoulder cowl
      [128678,135820,0,47,-32,.1],[135821,143206,0,47,32,.1],
      [144793,179722,0,-19,60,.21],[179723,214462,0,-19,-60,.21],
      [214594,228834,-35,0,0,.16],                      // rear bulkhead
      [114443,117227,-14,-46,0,.16],
      [143207,143564,0,-51,30,.09],[143565,143922,0,-51,-30,.09],
      [143923,144792,24,-41,0,.12],
      [214463,214574,0,84,0,.08],[214575,214593,0,75,0,.10],
      [42128,47434,0,-31,0,.13],[47435,59299,0,-14,0,.09],
      [79665,81766,0,0,-21,.03], [81767,84122,0,0,21,.03],
      [84123,85088,0,0,45,.06], [85089,85886,0,0,64,0],
      [85887,100017,10,32,0,.22],
      [100018,101096,0,0,-45,.06], [101097,101786,0,0,-64,0],
      [239225,239227,0,0,45,.06], [239228,239230,0,0,-45,.06],
      [2255,5145,0,0,23,.09], [5146,7842,0,-9,15,.18], [7843,12664,0,-43,20,.01]
    ],
    '耳朵':[[0,10933,0,0,51,.08],[22043,26251,0,0,45,.06],[26252,30331,0,0,-45,.06]],
    '耳朵灰白':[[0,6,0,0,45,.06],[7,13,0,0,-45,.06],[14,37,0,0,45,.06],[38,57,0,0,-45,.06]],
    '全身灯光':[
      [218,2363,0,0,64,0], [2364,4412,0,0,-64,0],
      [4861,5224,0,0,-77,.08], [5225,6492,0,88,0,.04],[6493,7766,-80,0,0,.03]
    ],
    '电机材质':[[83881,113033,0,0,-77,.08]],
    '腿部金属灰':[
      [0,4238,0,0,-50,.16], [4239,8294,0,0,-26,.18],
      [8295,10467,0,-9,-16,.18], [10468,12506,0,-22,15,.08],
      [12507,14069,0,0,78,.01], [42048,47125,-56,0,0,.06]
    ],
    'screen-face':[[0,3881,24,66,0,.11],[3882,4089,25,5,0,.13]],
    '按钮橡胶':[[0,4863,0,65,0,.1],[4864,16948,-48,46,0,.04],[16949,19132,0,78,0,.08]],
    '红色塑胶':[[0,468,0,0,78,.01],[1445,1496,12,0,84,.08],[1497,1592,12,0,-84,.08]],
    '铆钉':[[4404,8807,0,-9,53,.02],[19776,20135,0,-10,-30,.13],[20136,20495,0,0,-30,.13]],
    '黑色六角螺钉':[[4352,4607,0,83,14,0],[4608,4863,0,63,-62,0],[4864,5119,0,63,62,0],
      [5120,5375,0,83,-14,0],[5376,5631,16,65,-41,0],[5632,5887,16,65,41,0],[5888,6143,0,-43,46,0]]
  };

  // A hip motor belongs to both studies. In the body it leaves the mount
  // by a few mm. In the leg it travels the full length of the joint stack.
  const mounts = {
    '机身材质':[[0,2254,-14,18,22,.16],[112197,114442,-14,18,-22,.16]],
    '电机材质':[[0,27333,-5,-4,7,.27],[27334,54473,-5,-4,-7,.27],
      [54474,83880,8,-4,-7,.27],[83881,113033,8,-4,7,.27]],
    '全身灯光':[[0,217,-5,-4,16,.17],[4413,4600,-5,-4,-16,.17],
      [4601,4860,8,-4,-16,.17],[4861,5224,8,-4,16,.17]]
  };

  function prepareParts(r,progress,normalField,Vector3,polishDisplay){
    for(const {mesh,solid,ghost,weights,battery} of r.parts.primitives){
      const geo=mesh.geometry, count=geo.attributes.position.count;
      const Attribute=geo.attributes.detailFocus.constructor;
      const attr=new Attribute(new Float32Array(count*4),4);
      const unit=.001/mesh.matrixWorld.elements[0];
      function travel(stream,rows,include){
        for(const [first,last,x,y,z,delay] of rows){
          if(last>=count)throw Error('The component map does not match this model');
          for(let i=first;i<=last;i++){
            stream.setXYZW(i,x*unit,y*unit,z*unit,delay);
            if(include)weights.body[i]=1;
          }
        }
      }
      travel(attr,offsets[solid.name]||[],false);
      // Fasteners have interleaved seams; their rigid bone is the reliable ID.
      if(solid.name==='黑色六角螺钉'){
        for(let i=0;i<4352;i++){
          if(weights.leg[i]>.5)attr.setXYZW(i,0,0,83*unit,0);
          if(weights.body[i]>.5)attr.setXYZW(i,-12*unit,-45*unit,22*unit,0);
        }
      }
      mesh.geometry=geo.clone();
      const both=mounts[solid.name];
      if(both){
        const bodyTravel=attr.clone();
        travel(bodyTravel,both,true);
        mesh.geometry.setAttribute('bodyTravel',bodyTravel);
      }
      for(let i=0;i<count;i++){
        if(battery[i])weights.body[i]=0;
        // Keep the actual receiving shell over the pack. No head or legs.
        if(weights.body[i]>.5&&solid.name!=='按钮橡胶')weights.battery[i]=1;
      }
      mesh.geometry.setAttribute('travel',attr);
      const {normal}=normalField(mesh,Vector3);
      mesh.geometry.setAttribute('normal',new Attribute(normal,3));
      if(solid.name==='screen-face')polishDisplay(mesh.geometry);
      geo.dispose();
      mesh.frustumCulled=false;
      ghost.color.copy(solid.color);
      ghost.emissive.copy(solid.emissive);
      ghost.emissiveIntensity=solid.emissiveIntensity;
      ghost.depthWrite=true;
      ghost.transparent=true;
      solid.onBeforeCompile=shader=>{
        shader.uniforms.spread=progress;
        const decl=both?'attribute vec4 bodyTravel;\n':'';
        const route=both?'(spread.w>.5 ? bodyTravel : travel)':'travel';
        shader.vertexShader=decl+'attribute vec4 travel; uniform vec4 spread;\n'+shader.vertexShader.replace(
          '#include <skinning_vertex>',
          '#include <skinning_vertex>\nvec4 path='+route+';\n'+
          'float delay=path.w*.52;\n'+
          'float p=clamp((spread.x-delay)/(1.-delay),0.,1.);\n'+
          'float m=1.-p;\n'+
          'float openPart=1.-m*m*m*m*(1.+4.*p);\n'+
          'transformed+=path.xyz*openPart*spread.y*(1.+spread.z);'
        );
      };
      solid.customProgramCacheKey=()=>both?'hb-mount-v4':'hb-component-v4';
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

  function backdrop(api){
    // A single scene-sized, sRGB backdrop. The light pools sit behind the
    // model instead of tinting the screen, LEDs and machined highlights.
    const canvas=document.createElement('canvas');
    canvas.width=1152;canvas.height=864;
    const ctx=canvas.getContext('2d');
    const map=new api.CanvasTexture(canvas);
    map.colorSpace=api.SRGBColorSpace;
    return {map,paint(light,X,Y,rx,ry){
      ctx.setTransform(canvas.width,0,0,canvas.height,0,0);
      const field=ctx.createLinearGradient(0,0,.14,1);
      field.addColorStop(0,light?'#f9fbfe':'#101116');
      field.addColorStop(.61,light?'#e9edf3':'#191c23');
      field.addColorStop(1,light?'#f3f5f8':'#08090d');
      ctx.fillStyle=field;ctx.fillRect(0,0,1,1);
      const glow=(x,y,w,h,c)=>{
        ctx.save();ctx.translate(x,y);ctx.scale(w,h);
        const fill=ctx.createRadialGradient(0,0,0,0,0,1);
        fill.addColorStop(0,c);fill.addColorStop(.99,c.slice(0,7)+'00');
        ctx.fillStyle=fill;ctx.fillRect(-1,-1,2,2);ctx.restore();
      };
      glow(X,Y-.09,rx*.86,ry*.81,light?'#fffffffe':'#576379aa');
      glow(X+.19,Y-.32,.5,.59,light?'#e6edf8dc':'#3343566b');
      glow(X-.18,Y+.04,.40,.73,light?'#f7f7ff88':'#29324791');
      glow(X+.06,Y+ry*.42,rx*.69,.13,light?'#b0bbc974':'#55535f57');
      glow(.0,.93,.61,.85,light?'#eef0f380':'#010206bc');
      map.needsUpdate=true;
    }};
  }
  const rewind='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.4 10a8.5 8.5 0 1 0-.7 6M20.5 4.6V10H15"/></svg>';

  class SiriusExploded extends HTMLElement{
    static get catalog(){return catalog}
    static get labels(){return label}

    connectedCallback(){
      const root=document.documentElement;
      this.stopper=new AbortController();
      const events={signal:this.stopper.signal};
      const get=s=>this.querySelector(s);
      const bench=this.hasAttribute('data-bench');
      const args=new URLSearchParams(location.search);
      const lines=args.get('lines')||'';
      this.copies=Object.fromEntries(parts.map((key,i)=>[key,/^[1-5]{4}$/.test(lines)?Number(lines[i])-1:0]));
      this.posterSrc=this.dataset.poster;
      // Reuse the document's answers. They remain usable as native disclosures
      // without the player, and only the selected answer is exposed in the scene.
      const panels=parts.map(k=>{
        const panel=get('[data-part-info="'+k+'"] > div')||document.createElement('div');
        if(!panel.firstElementChild)panel.append(document.createElement('h3'),document.createElement('p'));
        panel.id=(bench?'review':'sirius')+'-answer-'+k;
        panel.hidden=true;
        return panel;
      });
      this.innerHTML=`
        <div class="hb-x-stage">
          <div class="hb-x-host"></div>
          <div class="hb-x-shade" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="hb-x-poster"><img alt="" decoding="async" loading="lazy"></div>
          <div class="hb-x-window" aria-hidden="true"></div>
          <svg aria-hidden="true" class="hb-x-guides"></svg>
          <div class="hb-x-copy" aria-live="polite" aria-atomic="true"></div>
          <div class="hb-x-controls" role="group">
            <div class="hb-x-parts">
              ${parts.map(k=>'<button type="button" data-part="'+k+'" aria-pressed="false"></button>').join('')}
            </div>
            <button type="button" class="hb-x-reset" disabled>${rewind}</button>
          </div>
        </div>
        ${bench?`<div class="hb-x-scrub">
          <button type="button" class="hb-x-play" disabled>播放</button>
          <input type="range" min="0" max="1000" step="1" value="0" aria-label="镜头与拆解进度" disabled>
          <output>0%</output>
          <span class="hb-x-badge" role="status">载入模型…</span>
        </div>`:''}`;
      this.stage=get('.hb-x-stage');
      this.frameBox=get('.hb-x-window');
      this.poster=get('.hb-x-poster img');
      this.poster.src=this.posterSrc;
      this.shade=get('.hb-x-shade');
      this.copy=get('.hb-x-copy');
      this.controls=get('.hb-x-controls');
      this.panels=Object.fromEntries(parts.map((k,i)=>[k,panels[i]]));
      this.copy.append(...panels);
      this.range=get('input');
      this.out=get('output');
      this.play=get('.hb-x-play');
      this.reset=get('.hb-x-reset');
      this.badge=get('.hb-x-badge');
      this.guide=get('.hb-x-guides');
      this.buttons=[...get('.hb-x-parts').children];
      this.buttons.forEach((button,i)=>button.setAttribute('aria-controls',panels[i].id));
      this.wordKey=null;
      this.phase=0;
      this.pose=overview();
      this.inView=false;
      this.yaw=0;
      this.selected=null;
      this.bound=undefined;
      this.fallback=false;
      this.progress={value:new Float32Array(4)};
      this.reduced=matchMedia('(prefers-reduced-motion:reduce)');
      this.prefs=()=>{
        this.zh=(bench?this.dataset.language:root.lang||'en')?.startsWith('zh');
        this.light=bench?this.dataset.tone==='light':root.dataset.theme!=='dev';
        this.dataset.light=String(this.light);
        this.setLabels();
        this.setWords(this.wordKey);
        if(this.rig){this.lightScene();this.fit()}
      };
      this.prefs();
      this.prefsObserver=new MutationObserver(this.prefs);
      this.prefsObserver.observe(bench?this:root,{attributes:true,attributeFilter:bench?['data-language','data-tone']:['lang','data-theme']});
      this.buttons.forEach(button=>button.onclick=()=>this.select(button.dataset.part));
      this.reset.onclick=()=>this.select(null);
      if(this.play)this.play.onclick=()=>{
        if(this.running){this.halt();return}
        if(this.reduced.matches&&this.phase===1&&this.selected){this.select(null);return}
        if(!this.move||(!this.selected&&this.phase===1)){this.select('body');return}
        this.resume();
      };
      if(this.range)this.range.oninput=()=>{
        const value=Number(this.range.value)/1000;
        this.halt();
        if(!this.move||(!this.selected&&this.phase===1))this.select('body',false);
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
      if(!bench&&parts.includes(args.get('detail')))this.select(args.get('detail'));
      if(bench)this.init();
      else {
        this.startup=new IntersectionObserver(([entry])=>{
          if(!entry.isIntersecting)return;
          this.startup.disconnect();this.init();
        },{rootMargin:'700px 0px'});
        this.startup.observe(this.stage);
      }
    }
    setLabels(){
      const zh=this.zh;
      this.copy.lang=zh?'zh-CN':'en';
      this.buttons.forEach(el=>{el.textContent=label[el.dataset.part][zh?1:0]});
      this.querySelector('.hb-x-controls').setAttribute('aria-label',zh?'选择拆解部位':'Explore a component');
      this.reset.title=zh?'回到整机':'Show the whole robot';
      this.reset.setAttribute('aria-label',this.reset.title);
      if(this.rig)this.setAlt();
    }
    setAlt(){
      const part=this.bound?label[this.bound][this.zh?1:0]:'';
      const alt=this.zh?(part?'Sirius '+part+'拆解视图':'Sirius 整机'):(part?'Sirius — '+part+' assembly':'Sirius robot dog');
      if(this.rig)this.rig.canvas.setAttribute('aria-label',alt);
      if(this.fallback)this.poster.alt=alt;
    }
    setWords(key){
      this.wordKey=key;
      this.toggleAttribute('data-overview',!key);
      for(const k of parts){
        const panel=this.panels[k];
        const a=catalog[k][this.copies[k]],i=this.zh?2:0;
        if(panel.firstElementChild.textContent!==a[i])panel.firstElementChild.textContent=a[i];
        if(panel.lastElementChild.textContent!==a[i+1])panel.lastElementChild.textContent=a[i+1];
        panel.hidden=k!==key;
      }
    }
    setOption(key,index){
      if(!parts.includes(key)||!Number.isInteger(index)||!catalog[key][index])return;
      this.copies[key]=index;
      if(key!==this.selected){this.select(key);return}
      if(key!==this.wordKey)return;
      this.setWords(key);
      if(!this.reduced.matches&&this.phase===1)this.copy.animate(
        [{opacity:.15,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:285,easing:'ease-out'});
    }
    updateWords(elapsed){
      const {target,release,from,copyStart}=this.move;
      const start=release+.04;
      const closing=elapsed<start;
      const exit=Math.min(.185,start);
      const key=elapsed<exit?from.display:closing?null:target;
      if(key!==this.wordKey)this.setWords(key);
      const f=!key?0:closing?copyStart*(1-step(elapsed,0,exit)):
        step(elapsed,start,Math.min(this.move.duration,start+.53));
      this.copy.style.opacity=String(f);
      this.copy.style.translate='0 '+((1-f)*(closing?-6:10)).toFixed(2)+'px';
    }
    async init(){
      const signal=this.stopper.signal;
      try{
        if(location.protocol==='file:')throw Error('Local image review');
        configureAssets();
        const [api,{normalField,polishDisplay}]=await Promise.all([
          import(new URL(this.dataset.engine,document.baseURI).href),
          import(new URL(this.dataset.surface,document.baseURI).href)
        ]);
        if(signal.aborted)return;
        const rig=await api.mountReserveDetailShowcase(this.querySelector('.hb-x-host'),{
          autoplay:false,reducedMotion:false,preset:'body'
        });
        if(signal.aborted){rig.dispose();return}
        this.rig=rig;
        this.vector=new api.Vector3();
        rig.resizeObserver.disconnect();
        rig.mobileQuery.removeEventListener('change',rig.onMobile);
        rig.floor.visible=false;
        rig.renderer.shadowMap.enabled=false;
        this.backdrop=backdrop(api);
        rig.scene.background=this.backdrop.map;
        this.rim=new api.DirectionalLight(0xffc6be,1.9);
        this.rim.position.set(-.38,.24,-.7);
        this.bounce=new api.DirectionalLight(0xc0d6ff,1.56);
        this.bounce.position.set(-.45,-.88,.38);
        rig.scene.add(this.rim,this.bounce);
        this.lightScene();
        // Measure the actual resting socket in world space before applying
        // any motion. Read the second endpoint off the travelling case.
        const pack=rig.pack,box=pack.geometry.boundingBox;
        pack.updateWorldMatrix(true,false);
        const middle=box.getCenter(new api.Vector3());
        this.socket=middle.clone();
        // At X = -10 mm, Z = 0 the cast floor is 159 mm high. The
        // battery's retaining lips extend 3 mm above that seated plane.
        this.socket.y=box.max.y-.003;
        this.socket.applyMatrix4(pack.matrixWorld);
        this.caseTop=middle.clone();
        this.caseTop.y=box.max.y;
        prepareParts(rig,this.progress,normalField,api.Vector3,polishDisplay);
        this.usePart=cacheParts(rig);
        this.resize=new ResizeObserver(()=>this.fit());
        this.resize.observe(this.stage);
        this.resize.observe(this.frameBox);
        this.interactions();
        this.bind(null);
        this.fit();
        this.dataset.ready='true';
        if(this.badge)this.badge.textContent='整机';
        if(this.range)this.range.disabled=this.play.disabled=false;
        if(this.selected)this.select(this.selected);
      }catch(error){
        if(signal.aborted)return;
        if(location.protocol!=='file:')console.warn('Sirius model preview:',error.message);
        this.disposeRig();
        this.fallback=true;
        this.dataset.fallback='true';
        this.select(this.selected);
        const scrub=this.querySelector('.hb-x-scrub');
        if(scrub)scrub.hidden=true;
      }
    }
    lightScene(){
      const {light,rig}=this;
      rig.renderer.toneMappingExposure=light?1.08:1.26;
      this.bounce.intensity=light?1.29:1.76;
      this.rim.intensity=light?1:1.91;
      this.rim.color.setHex(light?0xf9f9ff:0xffc6be);
    }
    fit(){
      if(!this.rig)return;
      const {renderer}=this.rig;
      const w=this.stage.clientWidth,h=this.stage.clientHeight;
      const area=this.frameBox,wx=area.offsetLeft,wy=area.offsetTop;
      const mw=area.offsetWidth,mh=area.offsetHeight;
      if(!w||!h||!mw||!mh)return;
      const dpr=Math.min(2.5,Math.max(1.6,devicePixelRatio||1),2360/w);
      renderer.setSize(Math.floor(w*dpr),Math.floor(h*dpr),false);
      // Interpolate the projection, not the layout. The title column (or
      // mobile caption row) is part of the image until a component opens.
      const top=Math.min(wy,h*.045);
      this.fullFrame=[w*.94,this.controls.offsetTop-top,w*.03,top];
      this.partFrame=[mw,mh,wx,wy];
      this.cameraFocus=null;
      this.backdrop.paint(this.light,.54,.46,.78,.84);
      this.width=w;this.height=h;
      this.draw();
    }
    interactions(){
      // No hotspots, hit testing or part changes on the picture. A horizontal
      // drag still orbits and a vertical gesture scrolls the page normally.
      const canvas=this.rig.canvas;
      let grab=null;
      canvas.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        grab={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:this.yaw};
      };
      canvas.onpointermove=e=>{
        if(!grab||e.pointerId!==grab.id)return;
        const dx=e.clientX-grab.x;
        if(!canvas.hasPointerCapture(e.pointerId)){
          if(Math.abs(dx)<5||Math.abs(dx)<Math.abs(e.clientY-grab.y))return;
          canvas.setPointerCapture(e.pointerId);
        }
        if(Math.abs(dx)>4){
          this.yaw=grab.yaw+dx*150/this.frameBox.clientWidth;
          this.draw();
        }
      };
      canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{grab=null};
      canvas.onpointerleave=e=>{if(!canvas.hasPointerCapture(e.pointerId))grab=null};
    }
    bind(key){
      if(this.bound===key)return;
      this.bound=key;
      this.usePart(key);
      this.setAlt();
      const n=key==='battery'?1:key?views[key].guides.length:0;
      this.guide.innerHTML='<line/>'.repeat(n);
    }
    select(key,autoplay=true){
      if(key!==null&&!parts.includes(key))return;
      this.selected=key;
      this.buttons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.part===key)));
      this.reset.disabled=!key;
      this.dispatchEvent(new CustomEvent('sirius-part',{detail:{key}}));
      if(!this.rig){
        if(this.fallback){
          this.copy.style.opacity=key?1:0;
          this.poster.src=key?this.dataset[key]:this.posterSrc;
          this.bound=key;this.setAlt();this.setWords(key);
        }else if(!key)this.setWords(null);
        return;
      }
      let velocity;
      if(this.running&&this.elapsed>.008){
        const before=sample(this.move,this.elapsed-.008).lens;
        velocity=this.pose.lens.map((v,i)=>(v-before[i])/.008);
      }
      this.halt();
      const from={...this.pose,display:this.wordKey,lens:this.pose.lens.slice()};
      from.lens[3]+=this.yaw;
      this.yaw=0;
      this.move=planMove(from,key,velocity);
      this.move.copyStart=Number(this.copy.style.opacity||1);
      this.elapsed=0;
      if(this.reduced.matches){this.seek(1);return}
      this.showFrame(0);
      if(autoplay)this.resume();
    }
    setControls(){
      if(!this.play)return;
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
      this.updateWords(elapsed);
      if(this.range){
        const completed=this.selected?phase:1-phase;
        const value=Math.round(completed*1000);
        if(this.lastValue!==value){
          this.range.value=value;
          this.out.value=Math.round(completed*100)+'%';
          this.range.setAttribute('aria-valuetext',this.out.value);
          this.lastValue=value;
        }
        const status=(this.bound?label[this.bound][1]+' · ':'')+this.pose.action;
        if(this.badge.textContent!==status)this.badge.textContent=status;
      }
      this.draw();
    }
    project(coords){
      const p=Array.isArray(coords)?this.vector.fromArray(coords).multiplyScalar(.001):this.vector.copy(coords);
      p.project(this.rig.camera);
      return [(1+p.x)*.5*this.width,(1-p.y)*.5*this.height];
    }
    line(i,a,b){
      const [x1,y1]=this.project(a);
      const [x2,y2]=this.project(b);
      for(const [key,val] of Object.entries({x1,y1,x2,y2}))this.guide.children[i].setAttribute(key,val.toFixed(2));
    }
    draw(){
      const rig=this.rig;
      if(!rig||!this.width)return;
      const {camera,renderer,scene}=rig;
      const {lens,separation,retain,hover,context,guides}=this.pose;
      const power=this.bound==='battery';
      const spread=burst(separation)*retain*(1+hover);
      this.progress.value.set([power?0:separation,retain,hover,this.bound==='body'?1:0]);
      rig.battery.out.k=power?spread:0;
      rig.battery.apply();
      for(const {ghost} of rig.parts.primitives){
        ghost.opacity=context;ghost.visible=context>.001;
      }
      let [x,y,z,az,el,height]=lens;
      az=(az+this.yaw)*rad;el*=rad;
      const {focus}=this.pose;
      if(this.cameraFocus!==focus){
        const [w,h,left,top]=this.fullFrame.map((v,i)=>mix(v,this.partFrame[i],focus));
        camera.setViewOffset(w,h,-left,-top,this.width,this.height);
        this.cameraFocus=focus;
      }
      const framing=Math.max(1,mix(1.03,1.255,focus)/camera.aspect);
      const distance=height*.001*framing*.5/Math.tan(camera.fov*.5*rad);
      const target=this.vector.set(x*.001,y*.001,z*.001);
      camera.position.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)).multiplyScalar(distance).add(target);
      camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      renderer.render(scene,camera);
      this.shade.style.opacity=String(context);
      if(context>.01){
        const feet=[[79,0,70],[79,0,-70],[-79,0,70],[-79,0,-70]];
        feet.forEach((pos,i)=>{
          const [x,y]=this.project(pos);
          this.shade.children[i].style.transform='translate('+x+'px,'+y+'px)';
        });
      }
      this.guide.style.opacity=guides*(power?.82:.49);
      if(!this.bound||guides<=0)return;
      if(power){
        const end=this.vector.copy(this.caseTop).applyMatrix4(rig.pack.matrixWorld);
        const gap=this.socket.y-end.y;
        this.guide.style.opacity=guides*.83*step(gap,.007,.032);
        // Copy before project() reuses the temporary vector.
        this.line(0,this.socket,end.toArray().map(n=>n*1000));
      }else{
        views[this.bound].guides.forEach(([a,delta],i)=>{
          this.line(i,a,a.map((d,n)=>d+delta[n]*spread));
        });
      }
    }
    disposeRig(){
      this.resize?.disconnect();
      this.usePart=null;
      this.rig?.dispose();
      this.backdrop?.map.dispose();
      this.rig=null;
    }
    disconnectedCallback(){
      this.halt();
      this.stopper.abort();
      this.viewport.disconnect();
      this.startup?.disconnect();
      this.prefsObserver.disconnect();
      this.disposeRig();
    }
  }
  if(!customElements.get('sirius-exploded'))customElements.define('sirius-exploded',SiriusExploded);
})();
