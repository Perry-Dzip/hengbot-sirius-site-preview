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
  // uses the confirmed order unless a review URL explicitly previews another set.
  const confirmedLines = '5225';
  const catalog={
    "body": [
      [
        "A dog’s silhouette, even at rest.",
        "A full chest, a tucked waist and a gentle curve from shoulders to hips give Sirius the familiar profile of a dog.",
        "站着不动，也像只小狗。",
        "饱满的胸廓向腰间收紧，肩到胯之间的背线微微起伏，勾出小狗熟悉的侧影。"
      ],
      [
        "That ready-to-run look.",
        "The chest sits forward between the shoulders. The belly tucks up toward the back legs, like a dog poised to sprint.",
        "像小狗一样，随时要起跑。",
        "胸部向前挺，腹线向后腿收起，像小狗把身体微微前倾、准备起跑的样子。"
      ],
      [
        "Room for a longer stride.",
        "The shell curves in behind the shoulders, leaving space for each front leg to swing back under the body.",
        "迈开步子，前腿有余地。",
        "肩部后方的外壳向内收，给前腿留出空间。迈步时，前爪能自然地摆回身体下方。"
      ],
      [
        "A familiar shape from above.",
        "Look down as Sirius walks past. The body tapers behind the shoulders and widens again at the hips, just like a dog’s.",
        "从脚边走过，一眼就认得。",
        "低头看，机身从两肩向腰部收窄，到后胯又舒展开来。小狗走过你脚边时，也是这样的轮廓。"
      ],
      [
        "A little dog for a small space.",
        "A curved back, a narrow waist and a tail that curls up give Sirius a dog’s proportions in a body you can lift with one hand.",
        "一手能抱起的小狗。",
        "弧形的背、收紧的腰、向上翘的尾巴。小到一只手能托起，机身依然保留了狗狗的比例。"
      ]
    ],
    "leg": [
      [
        "An invitation to play.",
        "Sirius bends both front legs to lower its chest while its hind legs keep its hips high, just like a dog inviting you to play.",
        "一俯身，就知道它想玩。",
        "前后腿能分别屈伸。前腿一弯，胸口就低下去，后腿仍撑着胯部，正是小狗邀你玩的姿势。"
      ],
      [
        "A spring in every step.",
        "The links pivot like a dog’s shoulder and elbow. The front leg folds to lift the paw, then reaches forward for the next step.",
        "抬爪、迈步，都像小狗。",
        "前腿连杆模仿狗狗肩关节和肘关节的配合。抬爪时屈肘收腿，迈步时肩部向前摆，前爪再伸出去。"
      ],
      [
        "A paw held out to you.",
        "Three powered joints let each front leg lift, bend and reach toward your hand for a shake.",
        "伸出手，它也能递来一只爪。",
        "前腿的三个关节一起配合，前爪就能抬起来，弯一弯，再伸到你的手边。"
      ],
      [
        "A trot you’ll recognize.",
        "A front paw lifts with the opposite back paw. Sirius alternates these diagonal pairs in the same rhythm as a trotting dog.",
        "小跑起来，步点也像狗狗。",
        "一只前爪和对侧后爪同时抬起，再换另一对。四条腿交替配合，跑出小狗熟悉的节奏。"
      ],
      [
        "Steady on all fours.",
        "Each leg can bend by a different amount. As the floor tilts, Sirius lowers one side and extends the other to stay level.",
        "脚下有起伏，身体也能稳。",
        "四条腿可以各自调整弯曲的幅度。脚下的平台倾斜时，一侧收腿，另一侧伸展，尽量保持机身平稳。"
      ]
    ],
    "head": [
      [
        "Show Sirius what you mean.",
        "The camera sees the toy in your hand. Two microphones pick up your words. The AI chip helps Sirius connect the two.",
        "举起玩具，它就有了话题。",
        "摄像头拍到你手里的玩具，双麦克风拾取你的声音。AI 芯片帮 Sirius 把你的话和眼前的玩具联系起来。"
      ],
      [
        "A face you can talk to.",
        "An AI chip helps process what the camera sees and the microphones hear. The eyes on the screen give Sirius a way to respond.",
        "面对面，聊聊眼前的事。",
        "AI 芯片协助处理摄像头拍到的画面和麦克风收到的声音。你说话时，还能看到面屏上的眼神变化。"
      ],
      [
        "A view from a dog’s height.",
        "The camera below the eyes puts a ball on the floor in view. Twin microphones and the AI chip help Sirius follow your words.",
        "蹲下来，和它看同一个世界。",
        "把球放在地上，双眼下方的镜头正好能看见。麦克风收下你的话，AI 芯片协助处理语音。"
      ],
      [
        "Show off your latest print.",
        "Hold up a 3D print. The camera captures its shape, the microphones pick up your words and the AI chip helps link the two.",
        "刚打印好，就能拿给它看。",
        "把刚做好的模型举到镜头前，边展示边说。AI 芯片帮助处理摄像头拍到的画面和双麦克风收录的语音。"
      ],
      [
        "A closer look at small things.",
        "An 8 MP camera captures what you show Sirius. Twin microphones pick up your voice, and the AI chip helps interpret both.",
        "看得见你手里的小细节。",
        "800 万像素摄像头拍下你展示的物件，双麦克风拾取声音，AI 芯片帮助处理画面和语音。"
      ]
    ],
    "battery": [
      [
        "Back to play in one swap.",
        "Switch Sirius off and slide the battery out from underneath. Put in a charged spare and you’re ready for another round.",
        "换块电池，接着玩。",
        "关机后，从机腹滑出电池，换上充好电的备用电池，再开机就能继续玩。"
      ],
      [
        "Play while the spare charges.",
        "The Essentials kit comes with a spare battery and a dock. Charge one battery while Sirius runs on the other.",
        "一块在充，一块在玩。",
        "Essentials 套装配有备用电池和充电座。一块放在座上充电，另一块装在 Sirius 身上继续用。"
      ],
      [
        "Steadier steps.",
        "The battery fits under the belly, between all four legs. Keeping that weight low helps Sirius balance as it lifts a paw.",
        "重心低一点，换步稳一点。",
        "电池装在四腿之间，贴近机腹。把这份重量放低，Sirius 抬起一只爪子时就更容易保持平衡。"
      ],
      [
        "Time for one more take.",
        "When a practice run drains the battery, switch Sirius off and swap in a charged pack before you film the next move.",
        "再拍一条，不用等充电。",
        "排练耗完电后，关机取出机腹的电池，换上充好电的那块，开机就能拍下一个动作。"
      ],
      [
        "A battery within easy reach.",
        "The pack slides out of a compartment under the belly. The shell stays in place while you change batteries.",
        "换电池，不用拆机身。",
        "电池仓的开口在机腹。沿着滑槽取出电池，机身外壳可以留在原位。"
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
      lens:[126,224,0,62,18,139],size:229,turn:-32,duration:1.48,
      guides:[
        [[100,215,23],[0,0,64]], [[100,215,-23],[0,0,-64]],
        [[100,185,0],[0,-22,0]]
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
    if(target==='head'){lens[1]+=13*open;lens[2]+=6*open;lens[4]-=2*coast}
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
      [85887,100017,13,46,0,.18],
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
    'screen-face':[[0,3881,28,97,0,.11],[3882,4089,55,9.7,0,.13]],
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
  // The original product GLB contains the camera window but no PCB.
  // This insert follows the engineering reference. Like the Inside chapter,
  // the engraved package illustrates the function, not a production PCB.
  function makeInsert(api, group) {
    const board=group.getObjectByName('Mainboard');
    const chip=group.getObjectByName('Processor');
    const camera=group.getObjectByName('Optics');
    const traces=group.getObjectByName('Mainboard_Trace').material;
    const cover=group.getObjectByName('Processor_ChipCap').material;
    group.scale.setScalar(.001);
    group.visible=false;
    group.userData.schematic=true;
    // Use the same graphite finish and engraving as the SIRIUS chip study.
    const mark=document.createElement('canvas');
    mark.width=512;mark.height=576;
    const ctx=mark.getContext('2d');
    const metal=ctx.createLinearGradient(60,0,422,576);
    metal.addColorStop(0,'#465260');metal.addColorStop(.53,'#111824');metal.addColorStop(1,'#2e3d50');
    ctx.fillStyle=metal;ctx.fillRect(0,0,512,576);
    ctx.lineWidth=4;ctx.strokeStyle='#8794a4';ctx.strokeRect(2,2,508,572);
    ctx.textAlign='center';
    ctx.fillStyle='#dbe5f4';ctx.font='500 34px "IBM Plex Sans",sans-serif';
    ctx.fillText('H E N G B O T',256,112);
    ctx.fillStyle='#f7faff';ctx.font='500 220px "IBM Plex Sans",sans-serif';
    ctx.fillText('AI',256,383);
    const texture=new api.CanvasTexture(mark);
    texture.colorSpace=api.SRGBColorSpace;
    texture.anisotropy=4;
    const lid=new api.Mesh(new api.PlaneGeometry(19.6,23),
      new api.MeshBasicMaterial({map:texture,toneMapped:false}));
    lid.position.z=2.78;
    chip.add(lid);
    board.add(chip);
    const spot=new api.Vector3();
    const lensPoint=new api.Vector3();
    const dispose=()=>{
      group.removeFromParent();
      group.traverse(child=>{
        child.geometry?.dispose();
        child.material?.dispose();
      });
      texture.dispose();
    };
    function position(pose) {
      const {separation,retain,hover}=pose;
      const move=delay=>burst(clamp((separation-delay)/(1-delay)))*retain*(1+hover);
      const rise=move(.12);
      group.visible=pose.key==='head'&&separation*retain>.001;
      if(!group.visible)return;
      // Start inside the lower shell. The card tips towards the viewer only
      // after the screen has cleared it. The package then lifts off its pads.
      board.position.set(125+14*rise,212+37*rise,45*rise);
      board.rotation.set((-59+21*rise)*rad,(90-8*rise)*rad,0,'YXZ');
      chip.position.z=1.15+21*move(.31);
      const pulse=Math.sin(Math.PI*step(separation,.24,.92))*retain;
      traces.emissive.setHex(0x39daca);traces.emissiveIntensity=.06+.68*pulse;
      cover.emissive.setHex(0x5abccf);cover.emissiveIntensity=.16*pulse;

      // Centre and inclination measured on screen-face vertices 3882–4089.
      // Apply exactly the same delayed travel as the camera glass in the shader.
      const out=move(.13*.52);
      camera.position.set(160.83+55*out,200.22+9.7*out,0);
      camera.rotation.set(-10*rad,90*rad,0,'YXZ');
      chip.localToWorld(spot.set(-9,10,2.9));
      camera.localToWorld(lensPoint.set(4,-3,1.3));
    }
    return {group,position,spot,lensPoint,dispose};
  }

  function configureAssets(engine){
    // The selection desk has its own map. Shopify's section editor can mount
    // a section independently, before the page's shared asset map exists.
    // The bundled showcase resolves original GLB and face paths through this hook.
    if(globalThis.HBSiriusDraft)return;
    const paths=typeof detailFiles!=='undefined'?detailFiles:Object.fromEntries(Object.entries({
      '/models/sirius.glb':'hb-sirius-display-a4ad2003c6.glb',
      '/models/battery-case.json':'hb-6c1cda317-battery-case.json',
      '/behaviours/motion.glb':'hb-0b3ceb2e9-motion.glb',
      '/behaviours/faces/face_generic_idle_idle__v0000.gif':'hb-3a765e3fe-face_generic_idle_idle__v0000.gif',
      '/behaviours/faces/face_focused_curiouslookaround2_brief__v0000.gif':'hb-a223dafb0-face_focused_curiouslookaround2_brief__v0000.gif',
      '/behaviours/faces/face_calm_wink_brief__v0001.gif':'hb-49e86c917-face_calm_wink_brief__v0001.gif'
    }).map(([name,file])=>[name,new URL(file,engine).href]));
    function asset(input){
      const url=new URL(input instanceof Request?input.url:input,document.baseURI);
      return url.origin===location.origin && Object.hasOwn(paths,url.pathname)
        ? new URL(paths[url.pathname],document.baseURI).href : input;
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
      delete this.dataset.ready;
      delete this.dataset.fallback;
      delete this.dataset.pending;
      this.move=null;
      this.width=this.height=0;
      this.starting=false;
      this.stopper=new AbortController();
      const events={signal:this.stopper.signal};
      const get=s=>this.querySelector(s);
      const bench=this.hasAttribute('data-bench');
      const args=new URLSearchParams(location.search);
      const lines=args.get('lines')||'';
      const order = /^[1-5]{4}$/.test(lines) ? lines : confirmedLines;
      this.copies = Object.fromEntries(parts.map((key,i) => [key, Number(order[i])-1]));
      this.posterSrc=this.dataset.poster;
      // Keep the design stories readable without WebGL or JavaScript.
      // Once mounted the scene presents a single story at a time.
      const panels=parts.map(k=>{
        const panel=get('[data-part-info="'+k+'"] > div')||document.createElement('div');
        if(!panel.firstElementChild)panel.append(document.createElement('h3'),document.createElement('p'));
        panel.id=(bench?'review':'sirius')+'-story-'+k;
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
          <div class="hb-x-tags" aria-hidden="true">
            <svg><g><path/><circle r="2.1"/></g><g><path/><circle r="2.1"/></g></svg>
            <span></span><span></span>
          </div>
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
      this.tags=get('.hb-x-tags');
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
        else if(this.bound)this.setAlt();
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
        if(this.fallback)this.previewPart(this.selected);
        else if(this.reduced.matches&&this.move){this.halt();this.seek(1)}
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
      if(bench||this.selected)this.init();
      else {
        this.startup=new IntersectionObserver(([entry])=>{
          if(!entry.isIntersecting)return;
          this.startup.disconnect();this.init();
        },{rootMargin:navigator.connection?.saveData?'80px 0px':'135% 0px'});
        this.startup.observe(this.stage);
      }
    }
    setLabels(){
      const zh=this.zh;
      this.tags.children[1].textContent=zh?'AI 芯片':'AI chip';
      this.tags.children[2].textContent=zh?'摄像头':'Camera';
      this.copy.lang=zh?'zh-CN':'en';
      this.buttons.forEach(el=>{el.textContent=label[el.dataset.part][zh?1:0]});
      this.querySelector('.hb-x-controls').setAttribute('aria-label',zh?'选择拆解部位':'Explore a component');
      this.reset.title=zh?'回到整机':'Show the whole robot';
      this.reset.setAttribute('aria-label',this.reset.title);
      if(this.rig)this.setAlt();
    }
    setAlt(){
      const part=this.bound?label[this.bound][this.zh?1:0]:'';
      let alt=this.zh?(part?'Sirius '+part+'拆解视图':'Sirius 整机'):(part?'Sirius — '+part+' assembly':'Sirius robot dog');
      if(this.bound==='head'&&this.insert)alt+=this.zh?'，AI 芯片和摄像头结构示意':', with illustrated AI chip and camera';
      if(this.rig)this.rig.canvas.setAttribute('aria-label',alt);
      if(!this.rig)this.poster.alt=alt;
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
      if(this.starting||this.rig||this.stopper.signal.aborted)return;
      this.starting=true;
      this.startup?.disconnect();
      const signal=this.stopper.signal;
      try{
        if(location.protocol==='file:')throw Error('Local image review');
        // Check the same canvas the renderer will use. Avoid fetching the rig or
        // opening extra graphics contexts when this browser cannot draw it.
        const canvas=document.createElement('canvas');
        const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
        if(!gl || gl.isContextLost()){this.useFallback();return}
        const engine=new URL(this.dataset.engine,document.baseURI);
        configureAssets(engine);
        // No request until this section approaches the viewport and WebGL works.
        // Overlap the largest transfer with module download and compilation.
        const modelBytes=globalThis.HBSiriusDraft.fetch('/models/sirius.glb',{signal})
          .then(response=>{
            if(!response.ok)throw Error('Sirius model '+response.status);
            return response.arrayBuffer();
          });
        modelBytes.catch(()=>{}); // consumed by the rig after import, even for a fast error
        const [api,{normalField,polishDisplay}]=await Promise.all([
          import(new URL(this.dataset.engine,document.baseURI).href),
          import(new URL(this.dataset.surface,document.baseURI).href)
        ]);
        if(signal.aborted)return;
        const [rig,insert]=await Promise.all([
          api.mountReserveDetailShowcase(this.querySelector('.hb-x-host'),{
            canvas,modelBytes,autoplay:false,reducedMotion:false,preset:'body',
            standUrl:this.dataset.stand||new URL('hb-detail-stand.glb',engine).href
          }),
          this.dataset.electronics ? new api.GLTFLoader().loadAsync(this.dataset.electronics)
            .then(file=>makeInsert(api,file.scene))
            .catch(error=>{console.warn('Sirius head detail:',error.message);return null}) : null
        ]);
        if(signal.aborted){rig.dispose();insert?.dispose();return}
        this.rig=rig;
        rig.canvas.addEventListener('webglcontextlost',event=>{
          event.preventDefault();
          if(signal.aborted||this.rig!==rig)return;
          this.useFallback();
        },{signal});
        this.insert=insert;
        if(insert)rig.scene.add(insert.group);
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
        for(const tag of this.tags.querySelectorAll('span'))this.resize.observe(tag);
        this.interactions();
        this.bound=undefined;
        this.bind(null);
        this.fit();
        this.poster.alt='';
        delete this.dataset.pending;
        this.dataset.ready='true';
        if(this.badge)this.badge.textContent='整机';
        if(this.range)this.range.disabled=this.play.disabled=false;
        if(this.selected){
          // A tap during loading already showed the selected part. Keep the
          // framing and the copy in place when the live renderer takes over.
          this.select(this.selected,false);
          this.seek(1);
          if(!this.reduced.matches)this.resume();
        }
      }catch(error){
        if(signal.aborted)return;
        if(location.protocol!=='file:')console.warn('Sirius model preview:',error.message);
        this.useFallback();
      }
    }
    useFallback(){
      this.halt();
      delete this.dataset.ready;
      delete this.dataset.pending;
      this.dataset.fallback='true';
      this.fallback=true;
      this.disposeRig();
      this.querySelector('.hb-x-host').replaceChildren();
      this.guide.replaceChildren();
      this.tags.style.opacity=this.shade.style.opacity='0';
      this.previewPart(this.selected);
      const scrub=this.querySelector('.hb-x-scrub');
      if(scrub)scrub.hidden=true;
    }
    previewPart(key){
      this.copy.style.opacity=key?'1':'0';
      this.copy.style.translate='none';
      this.bound=key;
      this.setAlt();
      this.setWords(key);
      this.poster.loading='eager';
      const single=key?this.dataset[key]:this.posterSrc;
      const motion=key&&this.dataset['clip'+key[0].toUpperCase()+key.slice(1)];
      const animate=this.fallback && motion && !this.reduced.matches && !navigator.connection?.saveData;
      // Keep the same camera and the same part labels when WebGL is disabled.
      // Only the selected clip is fetched, and a failed clip falls back to its last frame.
      this.poster.onerror=animate?()=>{this.poster.onerror=null;this.poster.src=single}:null;
      this.poster.src=animate?motion:single;
      if(!this.fallback){
        this.toggleAttribute('data-pending',!!key);
        this.init();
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
      const lens=this.tags.children[2];
      const caption=this.zh?(mw>=515?'800 万像素摄像头':'摄像头'):(mw>=350?'8 MP camera':'Camera');
      if(lens.textContent!==caption)lens.textContent=caption;
      // Read text metrics on resize / font change, never on an animation frame.
      this.tagWidths=[this.tags.children[1].offsetWidth,lens.offsetWidth];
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
        this.previewPart(key);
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
    markHead(active){
      const layer=this.tags, {separation,retain}=this.pose;
      const opacity=active&&this.insert ?
        step(separation,.36,.68)*step(retain,.56,1)*(1-step(Math.abs(near(this.yaw,0)),25,46)):0;
      layer.style.opacity=String(opacity);
      if(!opacity)return;
      const [w,h,x,y]=this.partFrame;
      const marks=[this.insert.spot,this.insert.lensPoint];
      marks.forEach((point,i)=>{
        const [tx,ty]=this.project(point);
        const label=layer.children[i+1];
        const side=i?1:-1;
        const margin=Math.max(w*.025,(w-h*(i?1.19:1.07))/2);
        const toX=x+(i?w-margin:margin);
        const toY=y+h*(i?.85:.205);
        label.style.transform='translate('+toX+'px,'+toY+'px) translate('+(i?'-100%':'0')+',-100%)';
        const elbow=toX-side*this.tagWidths[i];
        const path=layer.firstElementChild.children[i];
        path.firstElementChild.setAttribute('d','M'+toX+' '+toY+' H'+elbow+' L'+tx+' '+ty);
        path.lastElementChild.setAttribute('cx',tx);
        path.lastElementChild.setAttribute('cy',ty);
      });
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
      this.insert?.position(this.pose);
      renderer.render(scene,camera);
      this.markHead(this.bound==='head');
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
      this.insert?.dispose();
      this.insert=null;
      this.rig?.dispose();
      this.backdrop?.map.dispose();this.backdrop=null;
      this.rig=null;
    }
    disconnectedCallback(){
      this.halt();
      this.stopper.abort();
      this.viewport?.disconnect();
      this.startup?.disconnect();
      this.prefsObserver.disconnect();
      this.disposeRig();
    }
  }
  if(!customElements.get('sirius-exploded'))customElements.define('sirius-exploded',SiriusExploded);
})();
