import {say} from "./hb-010c5e72c-copy-v610.js";

// These are prepared product examples. No microphone, model, weather or memory
// service is called by this browser demonstration.
const exchanges = {
  understand: {
    en: ['How do you understand me?', 'A connected DeepSeek language model helps me understand your words and form a reply.'],
    zh: ['你是怎么理解我说话的？', '联网的 DeepSeek 大模型帮助我理解你的话，再组织成回答。'],
    ko: ['내 말을 어떻게 이해해?', '연결된 DeepSeek 언어 모델이 말을 이해하고 답변을 만드는 데 도움을 줘요.'],
    ja: ['どうやって私の言葉を理解するの？', '接続した DeepSeek 言語モデルが、言葉の理解と返事づくりを助けてくれるよ。']
  },
  weather: {
    en: ['Can you check today’s weather?', 'Weather example: cloudy today—bring a light layer. A city lookup needs a connected role and supported weather tool.'],
    zh: ['今天天气怎么样？', '天气示例：今天多云，出门带件薄外套吧。实机查询需要联网角色与相应天气工具。'],
    ko: ['오늘 날씨는 어때?', '날씨 예시: 오늘은 흐려요. 가벼운 겉옷을 챙기세요. 연결되면 도시의 예보를 찾아볼 수 있어요.'],
    ja: ['今日の天気は？', '天気の例：今日は曇り。薄い上着を持っていこう。接続していれば、街の予報を調べられるよ。']
  },
  vitals: {
    en: ['Do you get tired?', 'My virtual energy changes as I move. When it runs low, I can rest. Hunger and thirst are simulated states, too.'],
    zh: ['你会累吗？', '会呀，活动会改变我的虚拟活力值，低了就休息。饥饿和口渴也是模拟的生命状态。'],
    ko: ['너도 피곤해져?', '움직이면 가상 에너지가 변하고, 낮아지면 쉬어요. 배고픔과 갈증도 가상 상태예요.'],
    ja: ['疲れることはある？', '動くと仮想の元気値が変わって、低くなったら休むよ。空腹や喉の渇きも仮想の状態なんだ。']
  },
  memory: {
    en: ['Will you remember my favourite colour?', 'With memory enabled, a preference you share can help shape a later reply. A little familiarity, one chat at a time.'],
    zh: ['你会记得我喜欢的颜色吗？', '开启记忆后，你说过的偏好可以用在后来的回应里。多聊一点，就多了解一点。'],
    ko: ['내가 좋아하는 색을 기억해 줄래?', '기억 기능을 켜면 알려 준 취향을 다음 답변에 활용할 수 있어요. 대화하며 조금씩 가까워져요.'],
    ja: ['好きな色を覚えてくれる？', '記憶を有効にすると、教えてくれた好みを次の返事に生かせるよ。話すたび、少しずつ親しくなろう。']
  },
  personality: {
    en: ['Can you be a little more playful?', 'Try a different personality in the App. Give the same Sirius a different way to greet you.'],
    zh: ['你能再活泼一点吗？', '在 App 里换种性格吧。同一只 Sirius，也能换一种方式和你打招呼。'],
    ko: ['조금 더 활발해질 수 있어?', '앱에서 다른 성격을 골라 보세요. 같은 Sirius도 다른 느낌으로 인사할 수 있어요.'],
    ja: ['もう少し元気な性格になれる？', 'アプリで性格を変えてみて。同じ Sirius でも、違った雰囲気で挨拶できるよ。']
  },
  compose: {
    en: ['Can I make my own greeting?', 'Try the composer below: choose moves, change their order, then add a face and voice. Make that hello your own.'],
    zh: ['我能设计一个专属招呼吗？', '试试下方的编排：选动作、换顺序，再加上表情和语调。让这个招呼有你的风格。'],
    ko: ['나만의 인사를 만들 수 있어?', '아래 편집기에서 동작을 고르고 순서를 바꾼 뒤, 표정과 목소리를 더해 보세요. 나만의 인사가 돼요.'],
    ja: ['自分だけの挨拶を作れる？', '下の編集で動きを選び、順番を変えて、表情と声を添えてみて。あなたらしい挨拶にしよう。']
  },
  touch: {
    en: ['How can I get your attention?', 'Slowly stroke the centre of my face glass, on the eye home screen with autonomous behavior and face-touch response enabled.'],
    zh: ['怎么让你注意到我？', '回到眼睛主页，开启自主行为和脸部触摸回应，再慢慢划过脸屏玻璃中央。'],
    ko: ['어떻게 하면 나를 봐 줄래?', '눈 홈 화면에서 자율 행동과 얼굴 터치 반응을 켜고 얼굴 화면 유리 중앙을 천천히 쓰다듬어 주세요.'],
    ja: ['どうすれば気づいてくれる？', '目のホーム画面で自律行動と顔のタッチ反応を有効にし、顔画面のガラス中央をゆっくりなでてね。']
  }
};

const introduction = {
  en: ['What shall we do today?', 'A little chat. Or a little spin, just for you.'],
  zh: ['今天一起做点什么？', '陪你聊聊，或转个圈给你看。'],
  ko: ['오늘 무엇을 할까요?', '함께 이야기하거나 한 바퀴 돌아 볼까요?'],
  ja: ['今日は何をしよう？', 'お話ししよう。それとも、くるっと回ろうか。']
};
const locales = {en:'en-US',zh:'zh-CN',ko:'ko-KR',ja:'ja-JP'};
const thinkingCopy = {en:'Thinking…',zh:'想一想…',ko:'생각 중…',ja:'考え中…'};
const topicIDs = Object.keys(exchanges);

export function voiceConversationMarkup(){
  return `<article id="voice-conversation" class="product-beat voice-conversation" data-beat="voice-conversation" data-layout="media" aria-describedby="dialog-description">
    <header class="detail-heading">${say('你一句，它一句。','A word from you.\nA word back.','h2')}${say('选一段预设对话，听听不同的语气。','Try a prepared conversation, in a different voice.','p')}</header>
    <div class="voice-language-dock" role="group" aria-label="Conversation language">${[['en','English'],['zh','中文'],['ko','한국어'],['ja','日本語']].map(([value,label],i)=>`<button type="button" data-dialog-language="${value}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>
    <div class="conversation-bubbles" role="log" aria-live="polite" aria-relevant="additions text" aria-label="Prepared conversation" aria-busy="false"><div class="conversation-track"></div></div>
    <div class="voice-options"><button class="voice-cycle" type="button" data-voice-cycle aria-label="Voice: Clear. Switch to Deep" title="Switch voice"><img src="${globalThis.HBSiriusDraft.asset("/icons/audio-lines.svg")}" alt=""/></button><button type="button" id="dialog-play" class="detail-primary">${say('发送消息','Send message')} <span aria-hidden="true">↗</span></button></div>
    <p id="dialog-description" class="refine-note">${say('预设对话，语音使用本机音色。实机实时语音侧重连续交流；视觉、记忆和动作工具需选择相应模式并配置联网服务。','Prepared conversations with browser voices. Real-time device voice focuses on conversation; vision, memory and motion tools require their supported mode and connected services.')}</p><p class="dialog-audio-status sr-only" role="status"></p>
  </article>`;
}

export function initDetailChat(){
  const root=document.getElementById('voice-conversation');
  if(!root)return;
  const viewport=root.querySelector('.conversation-bubbles'),track=root.querySelector('.conversation-track'),send=root.querySelector('#dialog-play'),audioStatus=root.querySelector('.dialog-audio-status');
  const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.reduce==='true';
  let language='en',voice='clear',bag=[],lastTopic='',run=0,pending=null,disposed=false;
  const timers=new Set(),animations=new Set();
  const schedule=(callback,delay)=>{const id=setTimeout(()=>{timers.delete(id);callback();},delay);timers.add(id);return id;};
  const stopSpeech=()=>window.speechSynthesis?.cancel();
  function animate(element,frames,options){
    if(reduced())return;
    const animation=element.animate(frames,options);animations.add(animation);
    animation.finished.catch(()=>{}).finally(()=>animations.delete(animation));
  }
  // New bubbles stay at the lower edge and gently push the existing exchange up.
  const placeTrack=()=>{track.style.bottom='0px';};
  function changeTrack(change){
    const before=new Map([...track.children].map(element=>[element,element.getBoundingClientRect().top]));
    for(const animation of animations)animation.cancel();animations.clear();
    change();placeTrack();
    if(reduced())return;
    for(const element of track.children){
      const prior=before.get(element),after=element.getBoundingClientRect().top;
      if(prior!==undefined&&Math.abs(prior-after)>.1)animate(element,[{transform:`translateY(${prior-after}px)`},{transform:'translateY(0)'}],{duration:440,easing:'cubic-bezier(.2,.8,.2,1)'});
      else if(prior===undefined)animate(element,[{opacity:0,transform:'translateY(24px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:460,easing:'cubic-bezier(.18,.85,.25,1)'});
    }
  }
  function bubble(kind,text,topic='welcome'){
    const item=document.createElement('p');item.className=kind==='human'?'voice-human':'voice-sirius';item.lang=locales[language];item.dataset.topic=topic;item.dataset.speaker=kind;item.textContent=text;return item;
  }
  function settle(){window.dispatchEvent(new CustomEvent('sirius:chat-phase',{detail:{phase:'ready'}}));send.disabled=false;viewport.setAttribute('aria-busy','false');root.dataset.dialogState='ready';pending=null;}
  function cancel(){
    ++run;for(const id of timers)clearTimeout(id);timers.clear();stopSpeech();
    for(const animation of animations)animation.cancel();animations.clear();
    if(pending){pending.question.remove();pending.thinking?.remove();placeTrack();}
    settle();
  }
  function renderWelcome(){
    track.replaceChildren(bubble('human',introduction[language][0]),bubble('sirius',introduction[language][1]));
    root.dataset.chatLanguage=language;placeTrack();
    viewport.setAttribute('aria-label',language==='zh'?'预设对话':'Prepared conversation');
  }
  function nextTopic(){
    if(!bag.length){bag=[...topicIDs];for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}if(bag[0]===lastTopic)[bag[0],bag[1]]=[bag[1],bag[0]];}
    lastTopic=bag.shift();return lastTopic;
  }
  function speak(text){
    stopSpeech();audioStatus.textContent='';
    if(document.documentElement.dataset.sound!=='on')return;
    if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){audioStatus.textContent=language==='zh'?'此设备无法试听，请阅读上方文字。':'Voice preview is unavailable. Read the reply above.';return;}
    const candidates=speechSynthesis.getVoices().filter(item=>item.lang.toLowerCase().startsWith(language));
    if(!candidates.length){audioStatus.textContent=language==='zh'?'未找到这种语言的本机声音，请阅读上方文字。':'No local voice is available for this language. Read the reply above.';return;}
    const utterance=new SpeechSynthesisUtterance(text);utterance.lang=locales[language];utterance.voice=candidates[voice==='deep'?candidates.length-1:0];utterance.pitch=voice==='deep'?.76:1.16;utterance.rate=voice==='deep'?.94:1.04;
    utterance.onerror=event=>{if(!disposed&&!['canceled','interrupted'].includes(event.error))audioStatus.textContent=language==='zh'?'语音试听未能完成，请阅读上方文字。':'Voice preview could not finish. Read the reply above.';};
    speechSynthesis.speak(utterance);
  }
  function sendMessage(){
    if(pending||disposed)return;
    stopSpeech();const token=++run,topic=nextTopic(),[question,answer]=exchanges[topic][language],questionNode=bubble('human',question,topic);
    pending={question:questionNode,thinking:null};send.disabled=true;viewport.setAttribute('aria-busy','true');root.dataset.dialogState='question';root.dataset.dialogTopic=topic;
    changeTrack(()=>track.append(questionNode));
    schedule(()=>{
      if(token!==run||!pending)return;
      const thinking=bubble('sirius','',topic);thinking.classList.add('voice-thinking');thinking.setAttribute('aria-label',thinkingCopy[language]);thinking.innerHTML='<span class="sr-only"></span><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>';thinking.querySelector('span').textContent=thinkingCopy[language];
      pending.thinking=thinking;changeTrack(()=>track.append(thinking));root.dataset.dialogState='thinking';
    window.dispatchEvent(new CustomEvent('sirius:chat-phase',{detail:{phase:'thinking'}}));
    },180);
    schedule(()=>{
      if(token!==run||!pending)return;
      const reply=bubble('sirius',answer,topic),thinking=pending.thinking;
      changeTrack(()=>{if(thinking)thinking.replaceWith(reply);else track.append(reply);while(track.children.length>10)track.firstElementChild.remove();});
      settle();speak(answer);window.dispatchEvent(new CustomEvent('sirius:chat-response',{detail:{topic}}));
    },2450);
  }
  root.querySelectorAll('[data-dialog-language]').forEach(button=>button.addEventListener('click',()=>{
    cancel();language=button.dataset.dialogLanguage;root.querySelectorAll('[data-dialog-language]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));bag=[];lastTopic='';renderWelcome();
  }));
  root.querySelectorAll('[data-dialog-voice]').forEach(button=>button.addEventListener('click',()=>{
    voice=button.dataset.dialogVoice;root.querySelectorAll('[data-dialog-voice]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    const reply=[...track.querySelectorAll('.voice-sirius:not(.voice-thinking)')].at(-1);if(reply)speak(reply.textContent);
  }));
  root.querySelector('[data-voice-cycle]')?.addEventListener('click',event=>{
    voice=voice==='clear'?'deep':'clear';const button=event.currentTarget;
    button.setAttribute('aria-label',`Voice: ${voice==='clear'?'Clear':'Deep'}. Switch voice`);button.title=voice==='clear'?'Clear voice':'Deep voice';
    button.dataset.voice=voice;
    const reply=[...track.querySelectorAll('.voice-sirius:not(.voice-thinking)')].at(-1);if(reply)speak(reply.textContent);
  });
  send.addEventListener('click',sendMessage);
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>!entry.isIntersecting))cancel();},{threshold:.02});observer.observe(root);
  const resizeObserver=new ResizeObserver(placeTrack);resizeObserver.observe(viewport);
  const onVisibility=()=>{if(document.hidden)cancel();};document.addEventListener('visibilitychange',onVisibility);
  const onPageHide=event=>{
    cancel();
    // A BFcache page is frozen and later resumes this exact module instance.
    // Keep its handlers/observers alive; only a final departure disposes them.
    if(event.persisted)return;
    disposed=true;observer.disconnect();resizeObserver.disconnect();document.removeEventListener('visibilitychange',onVisibility);removeEventListener('pagehide',onPageHide);removeEventListener('pageshow',onPageShow);
  };
  const onPageShow=event=>{if(event.persisted&&!disposed)placeTrack();};
  addEventListener('pagehide',onPageHide);addEventListener('pageshow',onPageShow);
  renderWelcome();settle();
  return {cancel};
}
