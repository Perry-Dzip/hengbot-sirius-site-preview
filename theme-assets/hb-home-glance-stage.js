import { polishDisplay } from './hb-sirius-surface.js?v=909ce8e66d0f';
import {
  PerspectiveCamera, WebGLRenderer, Scene, Vector3, HemisphereLight,
  DirectionalLight, PMREMGenerator, RoomEnvironment, Mesh, PlaneGeometry,
  ShadowMaterial, SRGBColorSpace, GLTFLoader, MeshoptDecoder, SiriusModel,
  Rig, FaceScreen, MotionController, BehaviourLibrary, FACES, CanvasTexture, MeshBasicMaterial,
} from './hb-d8f6484fe-showcase.js';

const moveClips = {
  dance: { en: 'Dance', zh: '跳舞', clip: 'stand_default_dance_02_brief', face: FACES.excited },
  moonwalk: { en: 'Moonwalk', zh: '太空步', clip: 'stand_default_dance_moonwalk_brief', face: FACES.happy },
  wave: { en: 'Wave', zh: '挥手', clip: 'stand_default_wave_hello_brief', face: FACES.wink },
  stretch: { en: 'Stretch', zh: '伸懒腰', clip: 'stand_default_stretch_brief', face: FACES.relaxed },
  bow: { en: 'Bow', zh: '鞠躬', clip: 'stand_default_curtain_call_brief', face: FACES.happy },
  handstand: { en: 'Handstand', zh: '倒立', clip: 'stand_default_hand_stand_brief', face: FACES.excited },
};
export const glanceMoves = Object.entries(moveClips).map(([key, { en, zh }]) => ({ key, en, zh }));

const feedback = {
  ...moveClips,
  think: { face: 'face_focused_curiousthink3_brief__v0005', still: .35, duration: 1.3 },
  memory: { clip: 'stand_default_short_curious_brief', face: FACES.curious, still: .35 },
  feed: { face: 'face_relaxed_expression2_brief__v0000', still: .5, pitch: -.19, duration: 1.75 },
  play: { clip: 'stand_excited_happy_tail_brief', face: FACES.happy, still: .6 },
  rest: { face: FACES.relaxed, still: .6 },
};
const quietSound = { play() {} };
const sniffClip = 'stand_default_sniff_ground_brief';
const tau = Math.PI * 2;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const ramp = value => {
  const amount = clamp(value, 0, 1);
  return amount * amount * (3 - 2 * amount);
};
const envelope = (time, start, end, fade = .6) =>
  ramp((time - start) / fade) * (1 - ramp((time - end + fade) / fade));

const assetBase = '/behaviours/';
const localModelUrl = new URL('./hb-sirius-studio-db7945c06b.glb', import.meta.url).href;
const localSofaUrl = new URL('./hb-glance-sofa.glb', import.meta.url).href;

function releaseTree(root) {
  const resources = new Set();
  root.traverse(node => {
    if (!node.isMesh) return;
    resources.add(node.geometry);
    node.skeleton?.dispose();
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      resources.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value);
      }
    }
  });
  resources.forEach(item => item.dispose());
}

export function mountHomeGlanceStage(host) {
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'hb-glance-model-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, .008, 9);
  const viewTarget = new Vector3(.016, .119, 0);
  const viewpoint = new Vector3(.77, .18, .64).normalize();
  const sofaOffset = new Vector3(.64, 0, -.77).normalize();
  const renderSize = { width: 0, height: 0 };
  const drawBuffer = { value: [1, 1] };
  const key = new DirectionalLight(0xfff4e8, 2.65);
  const floor = new Mesh(new PlaneGeometry(10, 10), new ShadowMaterial({ opacity: .13 }));
  const floorFill = new HemisphereLight(0xf4f7ff, 0xd3b8a4, 1.08);
  const edge = new DirectionalLight(0xeef3ff, 1.05);
  const softFront = new DirectionalLight(0xfff3e5, .52);
  const manual = { height: 0, pitch: 0, roll: 0, headYaw: 0, headPitch: 0, leg: null, legAngles: [0, 0, 0] };
  let renderer, environment, model, originalScreen, motion, face;
  let sofa, pendingSofa, sofaMaterials = [];
  let atHome = false, sofaOpacity = 0;
  let active = '', elapsed = 0, feedbackRun = 0, faceEnd = null;
  const availableMoves = new Set();
  let interacting = false, idleTime = 0, idleWeight = 0, breathingPhase = 0;
  let pawing = false, travelling = 0, heading = 0, settlingEyes = false, sniffing = false;
  let idleView = 0;
  let canSniff = false;
  let wideView = 0;
  let disposed = false, isReady = false, inView = true;
  let frame = 0, previousTime = 0;

  function chooseCamera() {
    const aspect = camera.aspect;
    // Keep the entire stance in frame as the viewport narrows.
    const distance = (.61 + .20 * wideView + .17 * idleView) / Math.min(1, aspect);
    camera.position.copy(viewpoint).multiplyScalar(distance).add(viewTarget);
    camera.lookAt(viewTarget);
    camera.updateProjectionMatrix();
  }

  function resize() {
    if (!renderer || disposed) return;
    const { width, height } = host.getBoundingClientRect();
    if (width < 1 || height < 1 || (width === renderSize.width && height === renderSize.height)) return;
    Object.assign(renderSize, { width, height });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.55, 1250 / width));
    renderer.setSize(width, height, false);
    drawBuffer.value[0] = canvas.width;
    drawBuffer.value[1] = canvas.height;
    camera.aspect = width / height;
    chooseCamera();
    if (isReady) draw(0);
  }

  function setSofaOpacity(opacity) {
    if (!sofa || opacity === sofaOpacity) return;
    sofaOpacity = opacity;
    sofa.visible = opacity > .002;
    for (const material of sofaMaterials) material.opacity = opacity;
    host.dataset.glanceSofaOpacity = opacity.toFixed(3);
  }

  function addFootContact(object) {
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 64;
    const ctx = shadowCanvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 3, 32, 32, 32);
    gradient.addColorStop(0, '#747474');
    gradient.addColorStop(.36, '#474747');
    gradient.addColorStop(.7, '#161616');
    gradient.addColorStop(1, '#000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    const alphaMap = new CanvasTexture(shadowCanvas);
    const geometry = new PlaneGeometry(.13, .10);
    const material = new MeshBasicMaterial({
      color: 0x393330, alphaMap, transparent: true, depthWrite: false, toneMapped: false,
    });
    const footCenters = [];
    object.traverse(node => {
      if (!node.isMesh || !/^Foot/.test(node.name)) return;
      node.geometry.computeBoundingBox();
      footCenters.push(node.geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(node.matrix));
    });
    if (!footCenters.length) {
      geometry.dispose();
      material.dispose();
      alphaMap.dispose();
      return;
    }
    for (const { x, z } of footCenters) {
      const contact = new Mesh(geometry, material);
      contact.rotation.x = -Math.PI / 2;
      contact.position.set(x, .0008, z);
      object.add(contact);
    }
  }

  function makeUpholstery() {
    const fabric = document.createElement('canvas');
    fabric.width = fabric.height = 128;
    const context = fabric.getContext('2d');
    const thread = context.createImageData(fabric.width, fabric.height);
    for (let y = 0; y < fabric.height; y++) {
      for (let x = 0; x < fabric.width; x++) {
        const index = (y * fabric.width + x) * 4;
        const cross = ((x >> 1) + (y >> 1)) & 1;
        const weave = cross ? (x & 1) * 16 : (y & 1) * 12;
        const fleck = (x * 13 + y * 17 + x * y * 11) % 11;
        thread.data[index] = 225 + weave + fleck;
        thread.data[index + 1] = 221 + weave + fleck;
        thread.data[index + 2] = 213 + weave + fleck;
        thread.data[index + 3] = 255;
      }
    }
    context.putImageData(thread, 0, 0);
    const texture = new CanvasTexture(fabric);
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = texture.wrapT = 1000; // RepeatWrapping.
    texture.repeat.set(3, 3);
    texture.anisotropy = 4;
    return texture;
  }

  function addSofa(object) {
    sofa = object;
    sofa.visible = false;
    // Same y=0 floor and metric scale as the robot. Only the near end enters frame.
    sofa.position.copy(sofaOffset).multiplyScalar(.91).addScaledVector(viewpoint, -.81);
    sofa.position.y = 0;
    sofa.rotation.y = -2.39;
    addFootContact(sofa);
    const materials = new Set();
    const fabric = makeUpholstery();
    sofa.traverse(node => {
      if (!node.isMesh) return;
      node.receiveShadow = true;
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
        if (materials.has(material)) continue;
        materials.add(material);
        material.transparent = true;
        material.depthWrite = false;
        if (material.isMeshStandardMaterial) {
          const foot = node.name.startsWith('Foot');
          material.color.setHex(foot ? 0xa67b59 : 0xc7b39b);
          material.roughness = foot ? .61 : .88;
          material.envMapIntensity = .5;
          if (!foot) {
            material.map = fabric;
            material.bumpMap = fabric;
            material.bumpScale = .00115;
          }
        }
        material.onBeforeCompile = shader => {
          shader.uniforms.glanceDrawBuffer = drawBuffer;
          shader.fragmentShader = 'uniform vec2 glanceDrawBuffer;\n' + shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `vec2 frame = gl_FragCoord.xy / glanceDrawBuffer;
             float softEdge = smoothstep(0.61, 0.79, frame.x)
               * (1.0 - smoothstep(0.91, 1.0, frame.x))
               * (1.0 - smoothstep(0.83, 1.0, frame.y));
             diffuseColor.a *= softEdge * 0.84;
             #include <opaque_fragment>`,
          );
        };
      }
    });
    sofaMaterials = [...materials];
    scene.add(sofa);
    host.dataset.glanceSofaReady = 'true';
    host.dataset.glanceSofaOpacity = '0.000';
  }

  function requestSofa() {
    if (pendingSofa || disposed) return;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    pendingSofa = loader.loadAsync(localSofaUrl).then(({ scene: sofaScene }) => {
      if (disposed) {
        releaseTree(sofaScene);
        return;
      }
      addSofa(sofaScene);
      if (motionPreference.matches && isReady) draw(0);
      schedule();
    }).catch(() => { pendingSofa = undefined; });
  }

  function advanceIdle(dt) {
    const canIdle = inView && !document.hidden && !active && !interacting && !motion.busy;
    idleWeight += (Number(canIdle) - idleWeight) * (1 - Math.exp(-dt * 6));
    const previousIdleTime = idleTime;
    if (canIdle) {
      idleTime = (idleTime + dt) % 32;
      breathingPhase = (breathingPhase + dt * tau / 3.7) % tau;
    }

    const leftGlance = envelope(idleTime, 2.6, 5.35, .87);
    const rightGlance = envelope(idleTime, 5.14, 8.15, .95);
    const leftTurn = envelope(idleTime, 8.7, 14.73, 1.85);
    const rightTurn = envelope(idleTime, 13.65, 21.8, 1.78);
    const settling = envelope(idleTime, 26.4, 30.75, 1.15);
    const leftStride = canIdle ? envelope(idleTime, 10.65, 13.34, .55) : 0;
    const rightStride = canIdle ? envelope(idleTime, 15.64, 19.9, .59) : 0;
    const turnSteps = canIdle ? Math.max(
      envelope(idleTime, 8.8, 10.6, .47),
      envelope(idleTime, 13.5, 15.65, .52),
      envelope(idleTime, 19.9, 21.8, .54),
    ) : 0;

    // Use the product's gait solver for small pivot steps and lateral strolls.
    // Integrate its actual speed along the stage, with gentler steps near each stop.
    const direction = rightStride > 0 ? 1 : -1;
    const stopAt = direction < 0 ? -.036 : .023;
    const distanceToStop = Math.abs(stopAt - travelling);
    const drive = Math.max(leftStride, rightStride) * clamp(distanceToStop / .023, 0, 1);
    const stepping = Math.max(turnSteps, drive) > .001 || (pawing && Math.abs(motion.walkVelocity) > .001);
    if (stepping !== pawing) {
      pawing = stepping;
      motion.setQuiet(!pawing);
    }
    motion.setWalk(.047 * drive + .022 * turnSteps);

    const desiredHeading = (-1.61 * leftTurn + .73 * rightTurn) * idleWeight;
    const turnRoom = envelope(idleTime, 8.1, 22.15, .92) * idleWeight;
    const cameraTarget = Math.max(turnRoom, Math.abs(travelling) / .065);
    const nextIdleView = idleView + (cameraTarget - idleView) * (1 - Math.exp(-dt * 5));
    if (Math.abs(nextIdleView - idleView) > .0005) {
      idleView = nextIdleView;
      chooseCamera();
    }

    const calmPause = canIdle && settling > .55;
    if (settlingEyes !== calmPause) {
      settlingEyes = calmPause;
      if (!active) void setFace(calmPause ? FACES.relaxed : FACES.calm, { loop: true });
    }

    const breathing = Math.sin(breathingPhase) * .0013;
    manual.height = (breathing - .0011 * settling) * idleWeight;
    manual.pitch = Math.sin(breathingPhase - .38) * .012 * idleWeight;
    const thinking = active === 'think' ? ramp(elapsed / .30) : 0;
    manual.headYaw = (.51 * rightGlance - .51 * leftGlance) * idleWeight + .14 * thinking;
    const feedPitch = active === 'feed' && elapsed < 1.75
      ? feedback.feed.pitch * Math.sin(Math.PI * elapsed / 1.75)
      : 0;
    manual.headPitch = feedPitch + (.055 * (leftGlance + rightGlance) - .045 * settling) * idleWeight;
    motion.manual = idleWeight > .002 || feedPitch || thinking ? manual : null;

    if (canIdle && canSniff && previousIdleTime < 23.3 && idleTime >= 23.3) {
      sniffing = true;
      void motion.playBehaviour(sniffClip).finally(() => { sniffing = false; });
    }

    motion.update(dt);
    heading += (desiredHeading - heading) * (1 - Math.exp(-dt * 7));
    travelling = clamp(travelling + direction * motion.walkVelocity * ramp(drive * 3) * dt, -.036, .023);
    model.object.position.x = sofaOffset.x * travelling;
    model.object.position.z = sofaOffset.z * travelling;
    model.object.rotation.y = heading;
  }

  function draw(dt) {
    if (!isReady || disposed) return;
    if (!motionPreference.matches) {
      elapsed += dt;
      advanceIdle(dt);
      const moveLead = Object.hasOwn(moveClips, active) ? 1 : 0;
      if (wideView !== moveLead) {
        wideView += (moveLead - wideView) * (1 - Math.exp(-dt * 9));
        if (Math.abs(moveLead - wideView) < .001) wideView = moveLead;
        chooseCamera();
      }
      if (faceEnd && elapsed >= faceEnd.duration) {
        faceEnd.resolve(true);
        faceEnd = null;
        active = '';
        idleTime = 0;
        void setFace(FACES.calm, { loop: true });
      }
    }
    const targetOpacity = atHome ? 1 : 0;
    if (motionPreference.matches) {
      setSofaOpacity(targetOpacity);
    } else if (sofa) {
      const progress = Math.min(1, dt / .55);
      const difference = targetOpacity - sofaOpacity;
      setSofaOpacity(sofaOpacity + Math.sign(difference) * Math.min(Math.abs(difference), progress));
    }
    if (inView) renderer.render(scene, camera);
  }

  function tick(time) {
    frame = 0;
    const delta = previousTime ? Math.min(.075, (time - previousTime) / 1000) : 1 / 60;
    if (delta >= 1 / 36 || !previousTime) {
      previousTime = time;
      draw(delta);
    }
    schedule();
  }

  function shouldAnimate() {
    return isReady && !disposed && !document.hidden && !motionPreference.matches && (inView || Boolean(active));
  }

  function schedule() {
    if (!frame && shouldAnimate()) frame = requestAnimationFrame(tick);
  }

  function stopLoop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function syncVisibility() {
    if (shouldAnimate()) schedule();
    else stopLoop();
    if (inView && isReady && motionPreference.matches) draw(0);
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibleObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncVisibility();
  }, { rootMargin: '60px' });

  function setFace(file, mode = {}) {
    const revision = feedbackRun;
    return face.play(file, mode).then(applied => {
      if (!applied || disposed || revision !== feedbackRun) return false;
      if (motionPreference.matches) {
        face.update(0);
        draw(0);
      }
      return true;
    });
  }

  function canReact(kind) {
    return isReady && !disposed && Object.hasOwn(feedback, kind)
      && (!Object.hasOwn(moveClips, kind) || availableMoves.has(kind));
  }

  function clearFaceReaction() {
    faceEnd?.resolve(false);
    faceEnd = null;
  }

  async function react(kind) {
    if (!Object.hasOwn(feedback, kind) || disposed) return false;
    if (!isReady && !await initialized) return false;
    if (!canReact(kind)) return false;

    clearFaceReaction();
    active = kind;
    elapsed = 0;
    idleTime = 0;
    const revision = ++feedbackRun;
    motion.setWalk(0);
    motion.stop();
    const { clip, face: expression, still = .6, duration = 1.1 } = feedback[kind];
    if (motionPreference.matches) return setFace(expression, { clipIn: still });

    schedule();
    if (clip) {
      const completed = await motion.playBehaviour(clip);
      if (!completed || disposed || revision !== feedbackRun) return false;
      active = '';
      idleTime = 0;
      return true;
    }

    void setFace(expression, { loop: kind === 'think' });
    return new Promise(resolve => {
      faceEnd = { resolve, duration };
    });
  }

  function reset() {
    active = '';
    elapsed = 0;
    idleTime = 0;
    feedbackRun++;
    clearFaceReaction();
    if (!isReady || disposed) return;
    motion.stop();
    motion.setWalk(0);
    motion.manual = null;
    void setFace(FACES.calm, { loop: true });
  }

  function setInteracting(value) {
    const next = Boolean(value);
    if (interacting === next) return;
    interacting = next;
    if (interacting && sniffing) motion.stop();
    if (!interacting) idleTime = 0;
  }

  function setAtHome(value) {
    atHome = Boolean(value);
    if (atHome && isReady) requestSofa();
    if (motionPreference.matches && isReady) draw(0);
    schedule();
  }

  function onMotionPreference() {
    stopLoop();
    if (!isReady) return;
    if (motionPreference.matches) {
      idleTime = 0;
      idleWeight = 0;
      wideView = idleView = 0;
      heading = travelling = 0;
      pawing = false;
      model.object.rotation.y = 0;
      model.object.position.x = model.object.position.z = 0;
      motion.setQuiet(true);
      chooseCamera();
      motion.manual = null;
      motion.snap('stand');
      motion.update(0);
      draw(0);
    }
    if (active) react(active);
    else reset();
    schedule();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stopLoop();
    clearFaceReaction();
    resizeObserver.disconnect();
    visibleObserver.disconnect();
    motionPreference.removeEventListener('change', onMotionPreference);
    document.removeEventListener('visibilitychange', syncVisibility);
    motion?.stop();
    face?.blank();
    if (model) {
      motion?.mixer.stopAllAction();
      releaseTree(model.object);
    }
    originalScreen?.dispose();
    if (sofa) releaseTree(sofa);
    floor.geometry.dispose();
    floor.material.dispose();
    key.shadow.map?.dispose();
    environment?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    canvas.remove();
    delete host.dataset.glanceReady;
    delete host.dataset.glanceSofaReady;
    delete host.dataset.glanceSofaOpacity;
  }

  async function initialize() {
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = SRGBColorSpace;
      renderer.toneMapping = 4; // ACES filmic, as on the product stage.
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = 1; // Filtered contact shadows.
      const pmrem = new PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      environment = pmrem.fromScene(room, .055);
      scene.environment = environment.texture;
      scene.environmentIntensity = .78;
      room.dispose();
      pmrem.dispose();

      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      key.position.set(.42, 1.2, .8);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.00014;
      key.shadow.radius = 2.5;
      key.shadow.normalBias = 0.0006;
      Object.assign(key.shadow.camera, { left: -.68, right: .68, top: .70, bottom: -.62, near: .12, far: 3.8 });
      key.shadow.camera.updateProjectionMatrix();
      edge.position.set(-.7, .55, -.45);
      softFront.position.set(.9, .4, -.2);
      scene.add(floor, floorFill, key, edge, softFront);

      host.append(canvas);
      resize();
      resizeObserver.observe(host);
      visibleObserver.observe(host);
      motionPreference.addEventListener('change', onMotionPreference);
      document.addEventListener('visibilitychange', syncVisibility);

      const [, behaviours] = await Promise.all([
        SiriusModel.load(localModelUrl).then(source => {
          if (disposed) releaseTree(source.object);
          else model = source;
        }),
        BehaviourLibrary.load(),
      ]);
      if (disposed) return false;
      originalScreen = model.meshes.screen.material;
      face = new FaceScreen(model, assetBase);
      polishDisplay(model.meshes.screen.geometry);
      motion = new MotionController(model, new Rig(model), behaviours, face, quietSound, FACES.calm);
      motion.setQuiet(true);
      const primaryExpressions = new Set([FACES.calm, ...Object.values(feedback).map(state => state.face)]);
      const moveExpressions = new Set();
      for (const [kind, state] of Object.entries(feedback)) {
        if (!state.clip) continue;
        const isMove = Object.hasOwn(moveClips, kind);
        try {
          const behaviour = behaviours.get(state.clip);
          const expressions = isMove ? moveExpressions : primaryExpressions;
          for (const cue of behaviour.faces) expressions.add(cue.file);
          if (isMove) availableMoves.add(kind);
        } catch (error) {
          if (!isMove) throw error;
        }
      }
      try {
        const sniff = behaviours.get(sniffClip);
        for (const cue of sniff.faces) moveExpressions.add(cue.file);
        canSniff = true;
      } catch {
        canSniff = false;
      }
      const expressions = [...primaryExpressions];
      await face.preload('faces', [...expressions].filter(Boolean));
      await face.play(FACES.calm, { loop: true });
      if (disposed) return false;

      for (let step = 0; step < 15; step++) motion.update(1 / 60);
      scene.add(model.object);
      isReady = true;
      draw(0);
      canvas.hidden = false;
      host.dataset.glanceReady = 'true';
      requestSofa();
      void face.preload('faces', [...moveExpressions]).catch(() => {});
      schedule();
      return true;
    } catch (error) {
      if (!disposed) console.warn('Sirius stage unavailable.', error);
      dispose();
      return false;
    }
  }

  const initialized = initialize();
  return { ready: initialized, canReact, react, reset, setAtHome, setInteracting, dispose };
}
