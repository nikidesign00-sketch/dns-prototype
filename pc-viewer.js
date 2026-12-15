function createPcViewer(options={}) {
  const embedded=Boolean(options.canvas);
  const coolerPreview=options.coolerPreview;
  const gpuPreview=options.gpuPreview;
  const casePreview=options.casePreview;
  const assemblyBuilder=Boolean(options.assemblyBuilder);
  const chassisDemo=casePreview||assemblyBuilder;
  const sceneMm=.0072375;
  const canvas = options.canvas || document.getElementById('three-canvas');
  const stageBox = options.stage || document.getElementById('stage-box');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .96;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

  function resize() {
    const w = stageBox.clientWidth || 512;
    const h = stageBox.clientHeight || 512;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();


  // Studio 3-point lighting
  const hemi = new THREE.HemisphereLight(0xf3f6ff, 0x675f59, .44);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.6);
  keyLight.position.set(-3.8, 6.8, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.normalBias=.003;
  keyLight.shadow.bias=-.00015;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd6e8ff, 1.18);
  rimLight.position.set(5.0, 2.4, -4.0);
  scene.add(rimLight);

  const interiorLight = new THREE.PointLight(0xcceaff, .72, 3.2);
  interiorLight.position.set(.9, .74, .31);
  scene.add(interiorLight);

  // Subtle floor shadow receiver
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.ShadowMaterial({ opacity: .012 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -1.62;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Orbit camera state
  const target = new THREE.Vector3(0, -0.05, 0);
  const camState = {
    yaw: 0.52, pitch: 0.30, radius: 7.25,
    tYaw: 0.52, tPitch: 0.30, tRadius: 7.25,
    tTarget: new THREE.Vector3(0, -0.05, 0)
  };
  const CAM_PRESETS = {
    iso: { yaw: 0.52, pitch: 0.30, radius: 7.25, target: [0, -0.05, 0] },
    side: { yaw: 0.03, pitch: 0.08, radius: 6.4, target: [0, 0, 0] },
    front: { yaw: 1.48, pitch: 0.14, radius: 6.6, target: [0, -0.05, 0] },
    cooler: { yaw: 0.78, pitch: 0.31, radius: 4.15, target: [-0.36, 0.59, 0.20] },
    compactCooler: { yaw: 0.83, pitch: 0.28, radius: 2.42, target: [-0.54, 0.68, -0.19] },
    radiator: { yaw: 0.44, pitch: -0.09, radius: 4.4, target: [0.00, 0.90, 0.19] },
    gpuLength: { yaw: 0.36, pitch: 0.34, radius: 4.92, target: [-0.05, -.21, .04] },
    gpuThickness: { yaw: 0.20, pitch: 0.04, radius: 4.70, target: [-0.20, -.32, .04] },
    caseLayout: { yaw: 0.73, pitch: 0.30, radius: 7.45, target: [0, -.04, 0] },
    bottomPsu: { yaw: .40, pitch: .13, radius: 6.10, target: [-.22, -.37, 0] },
    rearPsu: { yaw: -2.71, pitch: .20, radius: 6.95, target: [-.16, -.21, -.19] }
  };

  // Interactive part registry & state
  const state = {
    scenario: 'ok', // ok | conflict | warn
    whiteCase: false,
    glassRemoved: false,
    darkStudio: false,
    selected: 'gpu',
    focused: null
  };

  const PART_INFO = {
    ok: {
      case: { title: 'Корпус Mid-Tower', sub: 'Mid-Tower, GPU до 410 мм, кулер до 160 мм', pill: 'Совместимо', cls: 'pill-ok' },
      mb: { title: 'Материнская плата LGA 1700', sub: 'LGA 1700, 4x DDR5, усиленный PCIe 4.0 x16', pill: 'Совместимо', cls: 'pill-ok' },
      gpu: { title: 'Видеокарта, 242 мм', sub: 'Длина 242 мм — запас до передних вентиляторов 168 мм', pill: 'Совместимо', cls: 'pill-ok' },
      cooler: { title: 'Башенный кулер, 155 мм', sub: 'Алюминиевый радиатор и 4 медные тепловые трубки', pill: 'Совместимо', cls: 'pill-ok' },
      ram: { title: 'Оперативная память DDR5, 32 ГБ', sub: 'Высота 35 мм, свободно помещается рядом с башней', pill: 'Совместимо', cls: 'pill-ok' },
      psu: { title: 'Блок питания, 750 Вт', sub: 'Нагрузка системы ~415 Вт — хороший запас мощности', pill: 'Совместимо', cls: 'pill-ok' }
    },
    conflict: {
      case: { title: 'Корпус ограничен 315 мм по длине GPU', sub: 'Видеокарта упирается и выходит за переднюю стенку', pill: 'Конфликт', cls: 'pill-err' },
      mb: { title: 'Материнская плата LGA 1700', sub: 'Слот PCIe x16 совместим с выбранной видеокартой', pill: 'Совместимо', cls: 'pill-ok' },
      gpu: { title: 'Видеокарта, 360 мм', sub: 'Длиннее лимита корпуса на 45 мм и требует БП от 850 Вт', pill: 'Конфликт габаритов', cls: 'pill-err' },
      cooler: { title: 'Башенный кулер, 155 мм', sub: 'По высоте подходит к корпусу', pill: 'Совместимо', cls: 'pill-ok' },
      ram: { title: 'Оперативная память DDR5, 32 ГБ', sub: 'Высота планок в норме', pill: 'Совместимо', cls: 'pill-ok' },
      psu: { title: 'Блок питания 550 Вт — не хватает мощности', sub: 'Под нагрузкой система потребляет ~765 Вт (нужно от 850 Вт)', pill: 'Не хватает Вт', cls: 'pill-err' }
    },
    warn: {
      case: { title: 'Корпус Mid-Tower', sub: 'Лимит по высоте башенного кулера ровно 160 мм', pill: 'Зазор 5 мм', cls: 'pill-warn' },
      mb: { title: 'Материнская плата LGA 1700', sub: 'Сокет LGA 1700 полностью совместим', pill: 'Совместимо', cls: 'pill-ok' },
      gpu: { title: 'Видеокарта, 242 мм', sub: 'По длине и питанию запас полный', pill: 'Совместимо', cls: 'pill-ok' },
      cooler: { title: 'Башенный кулер, 155 мм', sub: 'Зазор до стекла 5 мм — стекло может не закрыться из-за погрешности замера', pill: 'Проверить зазор', cls: 'pill-warn' },
      ram: { title: 'Оперативная память DDR5, 32 ГБ', sub: 'Профиль 35 мм не мешает вентилятору башни', pill: 'Совместимо', cls: 'pill-ok' },
      psu: { title: 'Блок питания, 750 Вт', sub: 'Запас мощности достаточный', pill: 'Совместимо', cls: 'pill-ok' }
    }
  };

  for(const info of Object.values(PART_INFO)){
    info.cpu={title:'Процессор LGA 1700',sub:'Сокет процессора подходит к материнской плате',pill:'Совместимо',cls:'pill-ok'};
    info.ssd={title:'Твердотельный накопитель NVMe',sub:'Формат M.2 2280, интерфейс PCIe, крепление в разъёме платы',pill:'Совместимо',cls:'pill-ok'};
  }
  const pcRoot = new THREE.Group();
  scene.add(pcRoot);

  const pickables = [];
  const partMeshes = { case: [], mb: [], gpu: [], cooler: [], ram: [], psu: [], cpu: [], ssd: [] };
  const spinFans = [];

  function makeMat(hex, opts = {}) {
    return new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.48, metalness: 0.25 }, opts));
  }
  function addPartMesh(slot, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, parent = pcRoot) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = !mat.transparent;
    m.receiveShadow = !mat.transparent;
    m.userData.slot = slot;
    parent.add(m);
    pickables.push(m);
    if (partMeshes[slot]) partMeshes[slot].push(m);
    return m;
  }

  // Materials updated dynamically
  const matCaseOuter = makeMat(0x222730, { roughness: 0.42, metalness: 0.45 });
  const matCaseInner = makeMat(0x161a21, { roughness: 0.65, metalness: 0.2 });
  const matCaseMesh = makeMat(0x11151b, { roughness: 0.78, metalness: 0.35 });
  const matMbPcb = makeMat(0x1b2432, { roughness: 0.55, metalness: 0.15 });
  const matMetalVrm = makeMat(0x94a3b8, { roughness: 0.28, metalness: 0.85 });
  const matCopper = makeMat(0xd97742, { roughness: 0.26, metalness: 0.88 });
  const matAlumFin = makeMat(0xcbd5e1, { roughness: 0.34, metalness: 0.78 });
  const matGpuBody = makeMat(0x282f3a, { roughness: 0.38, metalness: 0.55 });
  const matGpuBack = makeMat(0x475569, { roughness: 0.3, metalness: 0.75 });
  const matPsu = makeMat(0x1f252e, { roughness: 0.5, metalness: 0.4 });
  const matRamBody = makeMat(0x334155, { roughness: 0.35, metalness: 0.65 });
  const matRgbRing = new THREE.MeshStandardMaterial({ color: 0x383b3d, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.25 });
  const matRgbRam = new THREE.MeshBasicMaterial({color:0xbaffff,toneMapped:false});
  const matFanBlade = makeMat(0x475569, { roughness: 0.4, metalness: 0.3 });

  [matCaseMesh,matMetalVrm,matMbPcb,matCopper,matAlumFin,matPsu,matRamBody,matFanBlade].forEach(m=>m.color.convertSRGBToLinear());
  // Outer Case structure (height ~2.96, length ~2.84, width ~1.46)
  // Feet
  [[-1.12, -1.52, -0.56], [1.12, -1.52, -0.56], [-1.12, -1.52, 0.56], [1.12, -1.52, 0.56]].forEach(p => {
    addPartMesh('case', new THREE.CylinderGeometry(0.11, 0.13, 0.14, 16), matCaseMesh, p[0], p[1], p[2]);
  });
  // Bottom panel & Top panel
  addPartMesh('case', new THREE.BoxGeometry(2.86, 0.09, 1.48), matCaseOuter, 0, -1.41, 0);

  // Backplate (-Z)
  addPartMesh('case', new THREE.BoxGeometry(2.74, 2.78, 0.07), matCaseInner, 0, 0.01, -0.705);
  // Vertical front frame pillars (+X)
  addPartMesh('case', new THREE.BoxGeometry(0.12, 2.78, 0.11), matCaseOuter, 1.37, 0.01, 0.685);
  addPartMesh('case', new THREE.BoxGeometry(0.12, 2.78, 0.11), matCaseOuter, 1.37, 0.01, -0.685);
  addPartMesh('case', new THREE.BoxGeometry(0.06, 2.76, 1.26), matCaseMesh, 1.40, 0.01, 0);
  // PSU shroud inside bottom
  addPartMesh('case', new THREE.BoxGeometry(1.61, 0.62, 1.32), matCaseOuter, .49, -1.06, -0.02);

  // Leave the PSU label and vents visible through a cut-out in the shroud.
  // Build spinning fan helper
  function buildFan(x, y, z, radius, rotAxisY, slotName = 'case', withRgb = true) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    grp.rotation.y = rotAxisY;
    pcRoot.add(grp);
    if (withRgb) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.026, 10, 28), matRgbRing);
      grp.add(ring);
    }
    const rotor = new THREE.Group();
    grp.add(rotor);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, 0.05, 16), matCaseOuter);
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);
    for (let i = 0; i < 7; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.78, radius * 0.2, 0.018), matFanBlade);
      const a = (i / 7) * Math.PI * 2;
      blade.position.set(Math.cos(a) * radius * 0.5, Math.sin(a) * radius * 0.5, 0);
      blade.rotation.z = a;
      blade.rotation.x = 0.42;
      rotor.add(blade);
    }
    spinFans.push(rotor);
    return grp;
  }

  // The cutaway used by the standalone component previews has a rear exhaust.
  buildFan(-1.33, 0.72, -0.1, 0.29, -Math.PI / 2, 'case', false);

  const bladeProfile=new THREE.Shape();
  bladeProfile.moveTo(.10,-.035);bladeProfile.bezierCurveTo(.40,-.17,.80,-.15,.965,.045);bladeProfile.quadraticCurveTo(.98,.15,.925,.28);bladeProfile.bezierCurveTo(.66,.07,.34,.14,.11,.075);bladeProfile.closePath();
  const commonBlade=new THREE.ExtrudeGeometry(bladeProfile,{depth:.028,bevelEnabled:false,curveSegments:9});
  spinFans.forEach(rotor=>{
    const hub=rotor.children[0];if(!hub)return;
    const r=hub.geometry.parameters.radiusTop/.24;
    rotor.children.slice(1).forEach((blade,index)=>{blade.geometry.dispose();blade.geometry=commonBlade;blade.position.set(0,0,.013);blade.rotation.set(0,0,index*Math.PI*2/7);blade.scale.setScalar(r);});
  });
  addPartMesh('case',new THREE.BoxGeometry(2.69,.045,1.32),matCaseOuter,-.04,-.75,-.02);
  const caseGroup = new THREE.Group();
  caseGroup.add(...pcRoot.children.slice());
  pcRoot.add(caseGroup);

  // Model space: the two fans face +Z. The same model rotates into its PCIe slot.
  const gpuGrp = new THREE.Group();
  pcRoot.add(gpuGrp);
  const productStand = new THREE.Group();
  scene.add(productStand);
  let gpuLength = 1.88;
  let gpuHeight = .88;
  let longCard;
  let measuredGpu=null;
  let gpuGeomKey = '';
  const gpuMaterials = {};
  const leads = new THREE.Group();
  pcRoot.add(leads);
  const rubber=makeMat(0x121419,{metalness:.08,roughness:.67});
  const cableComb=makeMat(0x36393f,{metalness:.45,roughness:.3});
  const loom=meshKit();
  for(let i=0;i<6;i++){
    const d=(i-2.5)*.021;
    const path=new THREE.CatmullRomCurve3([[.12+d,.135,.27],[.12+d,.245,.27],[.24+d,.31,.24],[.49+d,.235,.16],[.67+d,.09,-.10],[.73+d,.08,-.58]].map(p=>new THREE.Vector3(...p)));
    loom.piece(rubber,new THREE.TubeGeometry(path,20,.0099,7,false));
  }
  loom.box(cableComb,.139,.034,.036,.124,.21,.27,0,0,-.12);
  batch(loom.parts,leads,'gpu');
  // The harness belongs to the installed card. It stays in the chassis during inspection.
  partMeshes.gpu.length=0;

  function finish(name, color, metalness, roughness) {
    const material = makeMat(color, {metalness, roughness, envMapIntensity: 0.62});
    material.color.convertSRGBToLinear();
    gpuMaterials[name] = material;
    return material;
  }
  const graphite = finish('shell',0x323941,.55,.32);
  const nickel = finish('nickel',0xbcc0c2,.84,.29);
  const steel = finish('steel',0x737879,.86,.37);
  const satin = finish('satin',0x73767a,.78,.32);
  const black = finish('polymer',0x14171c,.15,.45);
  const bladeMat = finish('impeller',0x323a44,.32,.32);
  const pcb = finish('board',0x222824,.2,.6);
  const contact = finish('contact',0xc8a060,.72,.28);
  const accent = finish('indicator',0x73787a,.5,.3);
  bladeMat.side = THREE.DoubleSide;
  const brushing=document.createElement('canvas');
  brushing.width=256; brushing.height=256;
  const brush=brushing.getContext('2d');
  for(let i=0;i<256;i++){
    const value=Math.round(202+28*Math.sin(i*37.15)*Math.cos(i*2.42));
    brush.fillStyle='rgb('+[value,value,value].join(',')+')';
    brush.fillRect(0,i,256,1);
  }
  const grain=new THREE.CanvasTexture(brushing);
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(2,3);
  satin.roughnessMap=grain;steel.roughnessMap=grain;


  // Broad reflection cards produce soft streaks on bare metal and brushed edges.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x1b1c20);
  function softbox(x,y,z,w,h,brightness) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({color:new THREE.Color(brightness,brightness,brightness),side:THREE.DoubleSide}));
    panel.position.set(x,y,z);
    panel.lookAt(0,0,0);
    studio.add(panel);
  }
  softbox(-3,4,2,5,2,6);
  softbox(-4,.4,1,.65,6,3.8);
  softbox(4,1,3,1.3,5,3);
  softbox(0,4,-3,6,.45,4);
  softbox(3,2,-3,2,5,2);
  softbox(1,-1,4,4,.8,1.1);
  const generator = new THREE.PMREMGenerator(renderer);
  const reflections = generator.fromScene(studio);
  Object.values(gpuMaterials).forEach(material => { material.envMap = reflections.texture; });
  [matCaseOuter,matCaseInner,matMetalVrm,matAlumFin,matCaseMesh,matCopper,matPsu,matRamBody,matFanBlade].forEach(m=>{m.envMap=reflections.texture;m.envMapIntensity=.55;});
  generator.dispose();
  studio.traverse(obj=>{if(obj.isMesh){obj.geometry.dispose();obj.material.dispose();}});

  function plateOutline(points) {
    const shape = new THREE.Shape();
    points.forEach(([x,y],i)=>i ? shape.lineTo(x,y) : shape.moveTo(x,y));
    shape.closePath();
    return shape;
  }
  function chamferRect(x0,y0,x1,y1,c) {
    return plateOutline([[x0+c,y0],[x1-c,y0],[x1,y0+c],[x1,y1-c],[x1-c,y1],[x0+c,y1],[x0,y1-c],[x0,y0+c]]);
  }
  function hole(shape,x,y,r) {
    // Keep tiny screw holes independent of the high-resolution fan openings.
    if(r<.05||r>1&&r<5){
      const path=new THREE.Path();
      for(let i=0;i<14;i++){
        const angle=-i*Math.PI/7;
        path[i?'lineTo':'moveTo'](x+Math.cos(angle)*r,y+Math.sin(angle)*r);
      }
      path.closePath();
      shape.holes.push(path);
      return;
    }
    const path = new THREE.Path();
    path.absarc(x,y,r,0,Math.PI*2,true);
    shape.holes.push(path);
  }
  function slit(shape,x,y,w,h) {
    const path=new THREE.Path();
    path.moveTo(x,y); path.lineTo(x+w,y); path.lineTo(x+w,y+h); path.lineTo(x,y+h); path.closePath();
    shape.holes.push(path);
  }
  // Upload a single buffer per finish, including the fins, screws and contacts.
  function batch(parts,parent,slot='gpu') {
    for(const [material,items] of parts) {
      const arrays = {position:[],normal:[],uv:[]};
      for(const item of items) {
        const geo=item.index ? item.toNonIndexed() : item;
        for(const key of Object.keys(arrays)) {
          const attr=geo.getAttribute(key);
          if(attr) for(const value of attr.array) arrays[key].push(value);
          else for(let i=0;i<geo.attributes.position.count*2;i++) arrays[key].push(0);
        }
        if(geo!==item) geo.dispose();
        item.dispose();
      }
      const geometry=new THREE.BufferGeometry();
      for(const [key,values] of Object.entries(arrays)) geometry.setAttribute(key,new THREE.Float32BufferAttribute(values,key==='uv'?2:3));
      addPartMesh(slot,geometry,material,0,0,0,0,0,0,parent);
    }
  }
  const printCache = new Map();
  function ink(text,color,weight=700) {
    const key=[text,color,weight].join('|');
    if(printCache.has(key))return printCache.get(key);
    const label=document.createElement('canvas');
    label.width=1024;label.height=128;
    const ctx=label.getContext('2d');
    ctx.fillStyle=color;
    ctx.font=weight+' 87px Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.save();ctx.translate(512,66);
    ctx.scale(960/ctx.measureText(text).width,1);
    ctx.fillText(text,0,0);ctx.restore();
    const texture=new THREE.CanvasTexture(label);
    texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
    texture.encoding=THREE.sRGBEncoding;
    const m=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    printCache.set(key,m);return m;
  }

  function meshKit(){
    const parts=new Map();
    function piece(material,geometry,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
      geometry.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));
      geometry.translate(x,y,z);
      if(!parts.has(material))parts.set(material,[]);
      parts.get(material).push(geometry);
    }
    function box(m,w,h,d,x,y,z,rx=0,ry=0,rz=0) {piece(m,new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);}
    function plate(m,shape,depth,z,bevel=.007) {
      piece(m,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:28}),0,0,z);
    }
    function label(str,color,w,h,x,y,z,rx=0,ry=0) {
      piece(ink(str,color),new THREE.PlaneGeometry(w,h),x,y,z,rx,ry);
    }
    function line(m,a,b,r=.0023) {
      const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
      const delta=end.clone().sub(start);
      const geo=new THREE.CylinderGeometry(r,r,delta.length(),6);
      geo.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize())));
      start.lerp(end,.5);piece(m,geo,start.x,start.y,start.z);
    }
    function cylinder(m,r,d,x,y,z,segments=40) {
      piece(m,new THREE.CylinderGeometry(r,r,d,segments),x,y,z,Math.PI/2);
    }
    function ring(m,r,t,x,y,z) {
      // Small fasteners need far fewer facets than a fan rim.
      const mm=r<1?r/sceneMm:r;
      piece(m,new THREE.TorusGeometry(r,t,5,mm<5?14:mm<20?36:64),x,y,z);
    }
    function screw(x,y,z,rear=false) {
      cylinder(steel,.018,.009,x,y,z,16);
      const face=z+(rear?-.005:.005);
      box(black,.019,.003,.001,x,y,face,0,0,.6);
      box(black,.003,.019,.001,x,y,face,0,0,.6);
    }
    return {parts,piece,box,plate,label,line,cylinder,ring,screw};
  }
  const gpuShell=graphite.clone();
  gpuShell.envMap=reflections.texture;
  function clearGpuGeometry(){
    for(const mesh of partMeshes.gpu.slice()){
      if(mesh.parent!==gpuGrp&&mesh.parent?.parent!==gpuGrp)continue;
      pickables.splice(pickables.indexOf(mesh),1);
      partMeshes.gpu.splice(partMeshes.gpu.indexOf(mesh),1);
      mesh.geometry.dispose();
    }
    for(const child of gpuGrp.children.slice())gpuGrp.remove(child);
  }
  function rebuildGpuGeometry(isLong) {
    const L=isLong?3.05:1.88;
    const key=isLong?'legacy-triple':'legacy-dual';
    if(gpuGeomKey===key)return;
    gpuGeomKey=key;
    longCard=isLong;
    measuredGpu=null;
    gpuGrp.name='';
    clearGpuGeometry();
    gpuLength=L;
    const half=L/2, count=isLong?3:2;
    const rad=Math.min(.387,(L/count)*.411);
    const fs=rad/.387, sy=fs, H=.88*sy;
    gpuHeight=H;
    const {parts,piece,box,plate,label,line,cylinder,ring,screw}=meshKit();
    // PCB, plated PCIe edge with a keyed gap, nickel fin stacks and heat pipes.
    box(pcb,L*.75,H*.94,.022,-L*.105,-.015*sy,-.115);
    for(const [x,w] of [[-half+.24,.17],[-half+.66,.62]]) {
      box(pcb,w,.104*sy,.016,x,-.466*sy,-.115);
      for(let a=-w/2+.013;a<w/2-.008;a+=.018) box(contact,.013,.066*sy,.019,x+a,-.481*sy,-.115);
    }
    for(let x=-half+.055;x<half-.04;x+=.024) {
      box(nickel,.007,H-.14*sy,.15,x,0,-.017);
    }
    for(let i=0;i<3;i++){
      const y=(-.285+i*.071)*sy;
      const curve=new THREE.CatmullRomCurve3([[-half+.1,y,-.1],[-half+.28,y-.035*sy,-.03],[0,y,.055],[half-.135,y,.048],[half-.057,y+.055*sy,.025],[half-.08,y+.10*sy,-.045]].map(p=>new THREE.Vector3(...p)));
      piece(steel,new THREE.TubeGeometry(curve,42,.021*fs,9,false));
    }
    // Backplate reliefs and laser-etched traces use the same manufacturing datums.
    // The backplate vents go through the metal, revealing the fin stack behind it.
    const back=chamferRect(-half+.025,-H/2+.018*sy,half-.013,H/2-.026*sy,.055*sy);
    for(let i=0;i<8;i++)slit(back,half-.40+i*.044,-.26*sy,.024,.51*sy);
    plate(satin,back,.023,-.16,.005);
    label('GRAPHICS','#333638',.46*sy,.058*sy,-half+.40,.275*sy,-.171,0,Math.PI);

    for(let i=0;i<5;i++) {
      const dy=i*.021*sy;
      line(gpuShell,[-half+.09,-.29*sy+dy,-.167],[-half+.39,-.29*sy+dy,-.167]);
      line(gpuShell,[-half+.39,-.29*sy+dy,-.167],[-half+.52,-.16*sy+dy,-.167]);
    }
    label('PCI EXPRESS','#3c4042',.23*sy,.035*sy,-half+.28,-.35*sy,-.171,0,Math.PI);
    const socketX=-half+.57;
    for(const a of [-1,1]) for(const b of [-1,1]) screw(socketX+a*.17,b*.155*sy,-.165,true);
    for(const side of [-1,1]) for(const end of [-1,1]) screw(end*(half-.08),side*.352*sy,-.165,true);
    // Cast front shroud with separately machined bezels and exposed fan wells.
    const front=chamferRect(-half,-H/2,half,H/2,.078*sy);
    const centers=Array.from({length:count},(_,i)=>-half+(i+.5)*L/count);
    for(const x of centers)hole(front,x,0,rad+.005*fs);
    plate(gpuShell,front,.045,.073);
    function blade(cx,angle) {
      const vertices=[],indices=[],uv=[];
      const rows=9,cols=4;
      for(let j=0;j<=rows;j++) {
        const t=j/rows, r=.089*fs+t*(rad-.105*fs);
        const sweep=angle+.55*t*t-.085*Math.sin(Math.PI*t);
        const width=.61-.15*t-.06*Math.pow(t,5);
        for(let k=0;k<=cols;k++) {
          const u=k/cols, a=sweep+u*width;
          vertices.push(cx+r*Math.cos(a),r*Math.sin(a),.099+.014*Math.sin(Math.PI*u)*Math.sin(Math.PI*t*.8)+.031*(u-.5)*t);
          uv.push(t,u);
          if(j<rows&&k<cols){const n=j*(cols+1)+k;indices.push(n,n+cols+1,n+1,n+1,n+cols+1,n+cols+2);}
        }
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(indices);geo.computeVertexNormals(); piece(bladeMat,geo);
    }
    for(const x of centers) {
      ring(black,rad+.001*fs,.013*fs,x,0,.113);
      ring(steel,rad+.018*fs,.007*fs,x,0,.125);
      for(let k=0;k<11;k++)blade(x,k*2*Math.PI/11);
      cylinder(black,.117*fs,.047,x,0,.115);
      cylinder(gpuShell,.106*fs,.008,x,0,.142);
      for(let i=0;i<4;i++)ring(i%2?black:steel,(.095+i*.003)*fs,.00065*fs,x,0,.146);
      ring(steel,.105*fs,.0025*fs,x,0,.146);
      cylinder(steel,.074*fs,.002,x,0,.146);
      for(let j=0;j<3;j++) line(black,[x+(-.033+j*.02)*fs,-.015*fs,.148],[x+(-.007+j*.02)*fs,.016*fs,.148],.0035*fs);
      for(let i=0;i<4;i++){
        const a=.67+i*.05;
        for(const sign of [-1,1]){
          const px=x+sign*(.409*fs*Math.cos(a)), py=sign*.409*fs*Math.sin(a);
          line(black,[px,py,.127],[px+sign*.035*fs,py+sign*.035*fs,.127],.0023*fs);
        }
      }
      // Tapered cast-metal corner inserts follow the circular aperture.
      for(const sign of [-1,1]) {
        const pts=[[-.366,.408],[-.17,.408],[-.267,.333],[-.334,.25],[-.383,.151],[-.404,.205],[-.404,.356]];
        plate(satin,plateOutline(pts.map(([dx,dy])=>[x+sign*dx*fs,sign*dy*fs])),.011,.123,.003*fs);
      }
    }
    for(const side of [-1,1]) {
      // The visible long rail is cut away in the centre to expose the fin pack.
      box(gpuShell,L-.12,.036*sy,.126,0,side*.414*sy,.045);
      box(nickel,L-.16,.014*sy,.013,0,side*.43*sy,.106);
      for(const end of [-1,1])screw(end*(half-.064),side*.329*sy,.128);
    }
    // Power socket on the board edge, moulded cavities and retention tab.
    box(black,.214,.075*sy,.105,.12,.396*sy,-.059);
    for(let i=0;i<3;i++)box(black,.214,.025*sy,.009,.12,.445*sy,-.109+i*.049);
    for(let i=0;i<5;i++)box(black,.008,.025*sy,.104,.017+i*.051,.445*sy,-.06);
    for(let j=0;j<2;j++)for(let i=0;i<4;i++)
      box(contact,.009,.006*sy,.009,.043+i*.051,.434*sy,-.083+j*.048);
    box(black,.065,.018*sy,.025,.12,.446*sy,-.008);
    box(gpuShell,.65*sy,.036*sy,.14,-half+.46,.44*sy,.018);
    label('GRAPHICS','#e2e4e3',.56*sy,.084*sy,-half+.46,.46*sy,.017,-Math.PI/2);
    for(let i=0;i<3;i++)box(accent,.059*sy,.014*sy,.014,half-.145-i*.081,.405*sy,.134);
    // Two-slot I/O bracket, punched vents, shielded sockets and bent mounting lip.
    const io=chamferRect(-.166,-.46*sy,.166,.456*sy,.013);
    for(let i=0;i<4;i++)slit(io,-.105,(-.35+i*.177)*sy,.102,.127*sy);
    for(let i=0;i<10;i++)slit(io,.055,(-.372+i*.077)*sy,.068,.028*sy);
    const geo=new THREE.ExtrudeGeometry(io,{depth:.012,bevelEnabled:false});
    piece(steel,geo,-half-.02,0,-.005,0,-Math.PI/2);
    box(nickel,.077,.017*sy,.354,-half-.042,.461*sy,-.005);
    for(let i=0;i<4;i++) {
      box(black,.036,.145*sy,.112,-half+.005,(-.286+i*.177)*sy,-.056);
      box(black,.014,.098*sy,.045,-half-.013,(-.286+i*.177)*sy,-.056);
      box(steel,.005,.087*sy,.008,-half-.024,(-.286+i*.177)*sy,-.053);
      for(let j=0;j<8;j++)box(contact,.002,.004*sy,.006,-half-.027,(-.321+i*.177+j*.009)*sy,-.056);
    }
    batch(parts,gpuGrp);
  }

  const gpuSeat={rearX:-1.36,slotY:-.060,slotZ:-.520};
  const gpuMountAngle=Math.PI/2;
  const gpuFin=satin.clone();
  gpuFin.roughness=.46;
  gpuFin.color.setHex(0x505c68).convertSRGBToLinear();
  const gpuBack=graphite.clone();
  gpuBack.roughness=.47;
  const gpuTrim=steel.clone();
  gpuTrim.roughness=.41;
  const gpuRail=graphite.clone();
  gpuRail.color.setHex(0x75818c).convertSRGBToLinear();
  gpuRail.roughness=.45;
  const gpuHub=satin.clone();
  gpuHub.color.setHex(0x65727e).convertSRGBToLinear();

  // Outlines in the front plane, expressed as fractions of the card envelope.
  const gpuProfiles=[
    [[-.79,-1],[.78,-1],[.96,-.72],[1,.26],[.86,.82],[.60,1],[-.71,1],[-.94,.74],[-1,.25],[-1,-.60]],
    [[-.82,-1],[-.18,-1],[0,-.89],[.18,-1],[.81,-1],[1,-.68],[1,.64],[.82,1],[.16,1],[0,.89],[-.16,1],[-.79,1],[-1,.68],[-1,-.64]],
    [[-.86,-1],[-.50,-1],[-.40,-.91],[.42,-.91],[.53,-1],[.87,-1],[1,-.68],[1,.73],[.86,1],[.48,1],[.40,.92],[-.42,.92],[-.52,1],[-.86,1],[-1,.70],[-1,-.70]]
  ];

  function batchMillimetres(kit,group,slot) {
    for(const geometries of kit.parts.values()){
      for(const geometry of geometries)geometry.scale(sceneMm,sceneMm,sceneMm);
    }
    batch(kit.parts,group,slot);
  }

  function sweptGpuBlade(radius,handedness) {
    const positions=[],indices=[];
    const rows=8,columns=5;
    for(let row=0;row<=rows;row++){
      const t=row/rows;
      const r=radius*(.26+.725*t);
      const sweep=.45*t+.24*t*t;
      const width=.50-.16*t*t;
      for(let col=0;col<=columns;col++){
        const u=col/columns;
        const angle=handedness*(sweep+width*u);
        const z=radius*((.048-.122*u)*(.32+t*.68)+.064*Math.sin(Math.PI*u)*Math.sin(Math.PI*t*.84));
        positions.push(r*Math.cos(angle),r*Math.sin(angle),z);
        if(row<rows&&col<columns){
          const a=row*(columns+1)+col,b=a+columns+1;
          indices.push(a,b,a+1,a+1,b,b+1);
        }
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  function addMeasuredGpuFan(k,center,radius,face,index,count) {
    const cup=new THREE.Shape();
    cup.absarc(center,0,radius+4.2,0,Math.PI*2);
    hole(cup,center,0,radius+1.15);
    k.piece(count===1?gpuRail:gpuShell,panel(cup,5.3,.48),0,0,face-7.7);
    k.ring(black,radius+1.03,.60,center,0,face-3.4);
    k.ring(gpuTrim,radius+3.0,count===1?.67:.47,center,0,face-1.05);
    const bladeCount=count===1?9:count===2?11:9;
    const blade=sweptGpuBlade(radius,count===3&&index===1?-1:1);
    for(let i=0;i<bladeCount;i++){
      k.piece(bladeMat,blade.clone(),center,0,face-7.2,0,0,(i+.29*index)*Math.PI*2/bladeCount);
    }
    blade.dispose();
    k.cylinder(black,radius*.295,7.3,center,0,face-5.1);
    k.cylinder(gpuHub,radius*.253,1.5,center,0,face-1.3);
    k.ring(gpuTrim,radius*.223,.41,center,0,face-.44);
    k.cylinder(graphite,radius*.195,.46,center,0,face-.31);
    for(let i=-1;i<=1;i++)k.box(i===0?contact:gpuTrim,1.42,8-Math.abs(i)*2,.1,center+i*3,0,face-.05,0,0,-.48);
  }

  function rebuildMeasuredGpu(part){
    const count=Math.max(1,Math.min(3,part.fans||2));
    const length=part.lenMm;
    const height=part.heightMm??[111.2,126,142][count-1];
    const depth=part.thicknessMm??[36.4,41,62][count-1];
    const quad=part.fans===4;
    const key=`metric:${part.fans}:${length}:${height}:${depth}`;
    if(key===gpuGeomKey)return;
    gpuGeomKey=key;
    longCard=false;
    clearGpuGeometry();
    const half=length/2,halfHeight=height/2,face=depth/2;
    const powerX=length*(count===1?.29:count===2?.21:.065);
    measuredGpu={length,height,depth,powerX};
    gpuLength=length*sceneMm;
    gpuHeight=height*sceneMm;
    gpuGrp.name=part.archetypeName||window.graphicsArchetypeName(part.fans);
    const k=meshKit();
    const centers=Array.from({length:count},(_,i)=>-half+(i+.5)*length/count+(count===1?7:2));
    const fanRadius=Math.min([47,48,51][count-1],length/(2*count)-7.2,halfHeight-8.8);
    const corner=count===1?9:count===2?12:14;

    // The bracket, PCB and cooler are built on independent millimetre datums.
    const tail=quad?110:count===1?24:count===2?39:67;
    k.box(pcb,length-tail-5,height-13,1.8,-(tail-5)/2,-1,-face+4);
    const fingerX=-half+39;
    for(const [offset,width] of [[0,12],[17,Math.min(70,length-60)]]){
      k.box(pcb,width,9,1.8,fingerX+offset, -halfHeight+4.5,-face+4);
      for(let x=-width/2+1;x<width/2;x+=1.8){
        k.box(contact,1.0,6,.22,fingerX+offset+x,-halfHeight+3,-face+2.99);
      }
    }
    for(let x=-half+7;x<half-4;x+=2.45){
      const endFin=x>half-tail;
      if(count>1&&Math.abs(x+half*.11)<3.1)continue;
      // Leave space for the swept blade tips, including above the flow-through stack.
      const exhaust=quad&&endFin;
      k.box(gpuFin,endFin?.61:.49,height-(endFin?24:17),depth-(exhaust?25:endFin?14.5:16),x,0,exhaust?0:endFin?-5.2:-3.4);
    }
    for(const side of [-1,1]){
      for(let i=0;i<(count===3?3:2);i++){
        const y=side*(halfHeight-11-i*6.4);
        const z=-face+8+i*5;
        k.piece(i===0?nickel:steel,tube([[-half+13,y-side*15,z],[-half+36,y,z+1],
          [0,y,z+2],[half-30,y,z+1],[half-12,y-side*10,z]],2.05));
      }
    }
    const backplate=chamferRect(-half+2,-halfHeight+3,half-1,halfHeight-2,corner-2);
    if(quad){
      const rearKit=meshKit();
      hole(backplate,half-56,0,48);
      addMeasuredGpuFan(rearKit,0,43.5,face,0,1);
      for(const [material,items] of rearKit.parts)for(const geo of items)k.piece(material,geo,half-56,0,0,0,Math.PI);
    }else for(let x=half-tail+4;x<half-8;x+=5.3)slit(backplate,x,-height*.28,3.1,height*.55);
    k.piece(gpuBack,panel(backplate,1.8,.28),0,0,-face+1.1);
    for(const edge of [-1,1]){
      const y=edge*(halfHeight-9);
      const strip=plateOutline([[-half+15,y],[-half+27,y-edge*4.8],[half-20,y-edge*4.8],[half-11,y]]);
      k.piece(gpuRail,panel(strip,.36,.11),0,0,-face+.4);
      const ridge=plateOutline([[-half+26,y-edge*7],[-half+45,y-edge*14],[half-tail-13,y-edge*14],
        [half-tail-1,y-edge*8],[half-tail-19,y-edge*10],[-half+45,y-edge*10]]);
      k.piece(gpuBack,panel(ridge,.38,.16),0,0,-face+.37);
    }
    // Machined relief and a short inlay on the edge visible through the window.
    const ribEnd=powerX-16;
    const ribStart=-half+15;
    k.box(gpuRail,ribEnd-ribStart,3.7,depth*.34,(ribEnd+ribStart)/2,halfHeight-2,-face+5+depth*.17);
    k.box(black,ribEnd-ribStart-4,.18,depth*.29,(ribEnd+ribStart)/2,halfHeight-.1,-face+5+depth*.17);
    for(let i=0;i<4;i++)k.box(i===0?contact:gpuTrim,2.4,.15,depth*.20,ribStart+10+i*5,halfHeight-.076,-face+5+depth*.17,0,.4);
    for(const sign of [-1,1]){
      const x=-half+length*.39+sign*24;
      k.box(gpuTrim,3.8,47,.44,x,0,-face+.59);
      k.box(gpuTrim,24,3.8,.44,x-sign*13.9,sign*21.6,-face+.59);
    }
    const crossX=-half+length*.39;
    for(const x of [-half+10,crossX-16,crossX+16,half-13]){
      for(const y of [-halfHeight+11,halfHeight-11]){
        k.cylinder(steel,2.1,.7,x,y,-face+.46,18);
        k.box(black,2.8,.60,.10,x,y,-face+.065,0,0,.54);
      }
    }
    const profile=gpuProfiles[count-1];
    const fascia=plateOutline(profile.map(([x,y])=>[x*(half-1.9),y*(halfHeight-1.3)]));
    for(const x of centers)hole(fascia,x,0,fanRadius+3.6);
    if(count===1){
      for(let i=0;i<5;i++)slit(fascia,-half+19,-20+i*9,11,3.7);
    }
    k.piece(gpuShell,panel(fascia,4.2,.7),0,0,face-7.4);

    for(const edge of [-1,1]){
      const y=edge*(halfHeight-2.6);
      if(count===3){
        for(const x of centers)k.box(gpuBack,length/count-10,5.2,4.3,x,y,face-2.15);
      }else{
        k.box(count===1?gpuRail:gpuTrim,length-16,5.2,4.3,0,y,face-2.15);
      }
      k.box(gpuBack,length-20,4.5,3.4,0,y,-face+2.2);
      for(const x of [-half+9,half-11]){
        k.box(gpuShell,10,8.8,depth-6,x,edge*(halfHeight-6),0);
      }
      for(const x of centers){
        const railLength=Math.min(length/count*.69,72);
        const rib=plateOutline([[x-railLength/2,y-edge*2],[x+railLength/2,y-edge*2],
          [x+railLength*.34,y-edge*7.5],[x-railLength*.37,y-edge*7.5]]);
        k.piece(count===1?gpuTrim:gpuRail,panel(rib,1.3,.3),0,0,face-1.68);
      }
      for(const x of [-half+12,half-14]){
        k.cylinder(black,2.55,1.6,x,y-edge*4.2,face-1.08,16);
        k.box(gpuTrim,2.6,.56,.16,x,y-edge*4.2,face-.19,0,0,edge*.58);
      }
    }
    // Open end of the heatsink and folded ribs that stiffen the housing.
    const outlet=chamferRect(-face+2,-halfHeight+8,face-1,halfHeight-8,5);
    for(let i=-3;i<=3;i++)slit(outlet,-face+6,i*(height-24)/8,depth-13,3.8);
    k.piece(gpuRail,panel(outlet,3,0),half-3,0,0,0,Math.PI/2);
    for(let i=-3;i<=3;i++){
      k.box(black,2.8,2.1,depth*.45,half-5,i*(height-24)/8+1.9,0);
    }
    if(count>1){
      for(let i=1;i<count;i++){
        const x=(centers[i-1]+centers[i])/2;
        const brace=plateOutline([[x-6,-halfHeight+8],[x+4,-halfHeight+8],[x+6,halfHeight-10],[x-3,halfHeight-10]]);
        k.piece(gpuBack,panel(brace,1.7,.35),0,0,face-2.65);
        // The narrow bridge between fans flares into a pair of metal shoulders.
        for(const sign of [-1,1]){
          const y=sign*(halfHeight-10);
          const shoulder=plateOutline([[-17,0],[17,0],[6,12],[2,31],[-3,31],[-6,12]]
            .map(([dx,dy])=>[x+sign*dx,y-sign*dy]));
          k.piece(gpuRail,panel(shoulder,.72,.18),0,0,face-1.11);
          k.cylinder(black,2.7,.28,x,y-sign*6,face-.2,16);
          k.box(gpuTrim,3.2,.7,.08,x,y-sign*6,face-.051,0,0,-.55);
        }
      }
    }
    // The exposed metal bracket sits flush with the rear length datum.
    const bracket=chamferRect(-face,-halfHeight+2,face,halfHeight-2,3.8);
    for(let i=0;i<4;i++)slit(bracket,-face+4,-halfHeight+13+i*height*.20,11,8);
    for(let i=0;i<9;i++)slit(bracket,face-10,-halfHeight+10+i*height*.085,5,5);
    k.piece(steel,panel(bracket,2,0),-half+2,0,0,0,-Math.PI/2);
    const flangeWidth=Math.min(depth,45);
    k.box(gpuTrim,5.5,2.5,flangeWidth,-half+3,-halfHeight+3,-face+flangeWidth/2+.1);
    for(let i=0;i<4;i++){
      const y=-halfHeight+17+i*height*.20;
      const connector=i===0?
        plateOutline([[-3.5,-2.45],[3.5,-2.45],[5,-.90],[5,2.45],[-5,2.45],[-5,-.90]]):
        chamferRect(-5,-2.45,5,2.45,.65);
      k.box(black,3,7.7,10.6,-half+2.50,y,-face+9.5);
      k.piece(gpuTrim,panel(connector,.35,0),-half+.57,y,-face+9.5,0,-Math.PI/2);
      k.box(black,.16,3.65,7.65,-half+.18,y,-face+9.5);
      for(let pin=0;pin<8;pin++)k.box(contact,.12,.40,.28,-half+.12,y+.95,-face+6.3+pin*.91);
    }
    k.box(black,count===3?26:19,7,10,powerX,halfHeight-3.5,-face+11);
    for(let i=0;i<(count===3?6:4);i++){
      k.box(nickel,1.5,.6,1.5,powerX+(i-(count===3?2.5:1.5))*3.4,halfHeight-.32,-face+10);
    }
    if(count>1){
      // A folded edge, flush badge and diffuser on the visible spine of the card.
      const railStart=-half+12,railEnd=powerX-18;
      const span=railEnd-railStart,mid=(railStart+railEnd)/2;
      k.box(graphite,span,2.4,Math.min(18,depth-10),mid,halfHeight-1.3,0);
      k.label('GRAPHICS','#eaf5fc',Math.min(68,span*.74),8.9,mid,halfHeight+.09,0,-quarter);
      k.box(black,span,1,3,mid,halfHeight-.47,-10);
      k.box(pearl,span-3,1,1.9,mid,halfHeight-.37,-10);
      for(let i=0;i<3;i++)k.box(satin,3,1,10,half-16-i*6,halfHeight-.44,0,0,-.52);
    }
    for(const [i,x] of centers.entries())addMeasuredGpuFan(k,x,fanRadius,face,i,count);
    batchMillimetres(k,gpuGrp,'gpu');
  }

  function positionGpu(){
    if(!measuredGpu){
      gpuGrp.position.set(-1.26+gpuLength/2,-.28,.33);
      gpuGrp.quaternion.identity();
      leads.position.set(gpuGrp.position.x,0,0);
      return;
    }
    const {height,depth,powerX}=measuredGpu;
    gpuGrp.position.set(activeGpuSeat.rearX+gpuLength/2,activeGpuSeat.slotY+(5-depth/2)*sceneMm,activeGpuSeat.slotZ+gpuHeight/2);
    if(configured?.gpu?.vertical&&activeChassis){
      const {sideGlass,bottom,psuCoverY,dual,upperPsu}=activeChassis.layout;
      gpuGrp.position.y=((dual||upperPsu?bottom+34:psuCoverY+9)+height/2)*sceneMm;
      gpuGrp.position.z=(sideGlass-9-depth/2)*sceneMm;
      gpuGrp.rotation.set(0,0,0);
    }else gpuGrp.rotation.set(gpuMountAngle,0,0);
    leads.position.set(gpuGrp.position.x+powerX*sceneMm-.12,
      activeGpuSeat.slotY-6*sceneMm-.135,activeGpuSeat.slotZ+height*sceneMm-.27);
  }
  // One transparent draw per pane. The softboxes stay in the studio as the
  // eye moves. No scene capture, transmission buffer or coplanar highlight.
  const glassMaterial=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    extensions:{derivatives:true},
    uniforms:{darkStudio:{value:0}},
    vertexShader:`
      attribute vec3 pane;
      varying vec3 eyeRay;
      varying vec3 faceNormal;
      varying vec3 extent;
      varying vec2 offset;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.0);
        eyeRay=world.xyz-cameraPosition;
        faceNormal=normalize(mat3(modelMatrix)*normal);
        extent=pane;
        offset=(uv-0.5)*pane.xy;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:`
      uniform float darkStudio;
      varying vec3 eyeRay;
      varying vec3 faceNormal;
      varying vec3 extent;
      varying vec2 offset;
      void main(){
        vec3 ray=normalize(eyeRay);
        vec3 r=reflect(ray,faceNormal);
        float grazing=1.0-clamp(dot(-ray,faceNormal),0.0,1.0);
        float fresnel=0.04+0.96*pow(grazing,5.0);

        // Two tall strip lights and a broad ceiling card. Work in reflection
        // directions so the lid and the side windows catch different lights.
        float key=r.x-0.30*r.y;
        float fill=r.z+0.24*r.y;
        float softbox=smoothstep(-0.88,-0.70,key)*(1.0-smoothstep(-0.674,-0.667,key));
        float strip=1.0-smoothstep(0.001,0.008,abs(key+0.651));
        float bounce=smoothstep(-0.92,-0.905,fill)*(1.0-smoothstep(-0.90,-0.75,fill));
        float upright=smoothstep(-0.23,-0.18,key)*(1.0-smoothstep(-0.17,-0.16,key));
        float top=r.x-0.85*r.z;
        float ceiling=smoothstep(-0.40,-0.245,top)*(1.0-smoothstep(-0.235,-0.225,top));
        float rail=1.0-smoothstep(0.002,0.010,abs(top+0.207));
        float light=mix(softbox+0.34*strip+0.66*bounce+0.56*upright,
                        0.10+1.12*ceiling+0.42*rail,smoothstep(0.03,0.33,r.y));
        float spec=min(0.68,(0.018+0.186*light+0.45*fresnel)*(1.0-darkStudio*0.23));
        float smoke=extent.z+0.17*grazing*grazing;
        vec3 tint=vec3(0.035,0.086,0.115);
        vec3 reflection=mix(vec3(0.74,0.87,1.0),vec3(0.99,1.0,1.0),softbox);

        // Blend in display space over the existing sRGB canvas, including
        // transparent areas where the CSS studio backdrop shows through.
        float alpha=spec+(1.0-spec)*smoke;
        vec3 rgb=mix(tint,reflection,spec/alpha);
        vec2 distances=extent.xy*0.5-abs(offset);
        float edge=min(distances.x,distances.y);
        #if defined(GL_OES_standard_derivatives) || __VERSION__ >= 300
          float aa=max(0.18,0.56*fwidth(edge));
        #else
          float aa=0.85;
        #endif
        float border=1.0-smoothstep(3.8-aa,3.8+aa,edge);
        float bevel=1.0-smoothstep(1.05-aa,1.05+aa,edge);
        vec3 polish=mix(vec3(0.12,0.23,0.25),vec3(0.83,0.98,1.0),
                        clamp(0.13+0.70*light+0.34*grazing,0.0,1.0));
        rgb=mix(rgb,vec3(0.028,0.058,0.080),border);
        rgb=mix(rgb,polish,bevel);
        alpha=mix(alpha,0.81,border);
        gl_FragColor=vec4(rgb,alpha);
      }
    `
  });
  function chassisPane(group,size,position,smoke=.155) {
    const surface=new THREE.BoxGeometry(...size.map(value=>value*sceneMm));
    const thin=size.indexOf(Math.min(...size));
    const [u,v]=thin===0?[2,1]:thin===1?[0,2]:[0,1];
    const normals=surface.attributes.normal;
    const pane=new THREE.BufferAttribute(new Float32Array(normals.count*3),3);
    for(let i=0;i<normals.count;i++){
      // Narrow faces are exposed polished glass all the way across.
      if(normals.array[i*3+thin])pane.setXYZ(i,size[u],size[v],smoke);
    }
    surface.setAttribute('pane',pane);
    const glass=new THREE.Mesh(surface,glassMaterial);
    glass.position.fromArray(position.map(value=>value*sceneMm));
    glass.renderOrder=2;
    group.add(glass);
    return glass;
  }
  const glassPanel=chassisPane(caseGroup,[2.74/sceneMm,2.74/sceneMm,.03/sceneMm],[0,.01/sceneMm,.72/sceneMm]);

  // Glass dark border trim + 4 chrome thumbscrews
  const borderMat = makeMat(0x0f172a, { roughness: 0.5 });
  borderMat.color.setHex(0x222220).convertSRGBToLinear();
  const glassFrameGroup = new THREE.Group();
  caseGroup.add(glassFrameGroup);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.06, 0.035), borderMat);
  topTrim.position.set(0, 1.35, 0.72); glassFrameGroup.add(topTrim);
  const botTrim = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.06, 0.035), borderMat);
  botTrim.position.set(0, -1.33, 0.72); glassFrameGroup.add(botTrim);
  const screwMat = makeMat(0xe2e8f0, { roughness: 0.2, metalness: 0.9 });
  [[-1.24, 1.24], [1.24, 1.24], [-1.24, -1.22], [1.24, -1.22]].forEach(([sx, sy]) => {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.06, 12), screwMat);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(sx, sy, 0.725);
    glassFrameGroup.add(sc);
  });

  const hardware={case:caseGroup,gpu:gpuGrp};
  const installs={};
  const quarter=Math.PI/2;
  const toBoard=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,1,1).normalize(),Math.PI*2/3);
  const boardMask=matMbPcb;
  boardMask.color.setHex(0x303531).convertSRGBToLinear();
  const ceramic=black.clone();ceramic.color.setHex(0x25282b).convertSRGBToLinear();
  const silkscreen=ink('PCIe x16','#c5c6bd');

  function buildPart(slot,position,draw,rotation) {
    const group=new THREE.Group();
    group.position.fromArray(position);
    if(rotation)group.quaternion.copy(rotation);
    hardware[slot]=group;pcRoot.add(group);
    const kit=meshKit();
    draw(kit);
    batch(kit.parts,group,slot);
    return group;
  }
  function panel(shape,d,b=.004){
    return new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:24});
  }
  function bevel(w,h,d,b=.02){
    return panel(chamferRect(-w/2,-h/2,w/2,h/2,b),d,Math.min(b/4,.006)).translate(0,0,-d/2);
  }
  function tube(points,r){
    const spline=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(spline,30,r,8,false);
  }
  function contacts(k,x1,x2,y,z,step,height) {
    for(let x=x1;x<=x2;x+=step)k.box(contact,step*.72,height,.003,x,y,z);
  }
  function fan(k,r,z,material=graphite){
    const shape=chamferRect(-r*1.1,-r*1.1,r*1.1,r*1.1,r*.12);
    hole(shape,0,0,r*.995);
    for(const i of [-1,1])for(const j of [-1,1])hole(shape,i*.91*r,j*.91*r,r*.048);
    k.piece(material,panel(shape,r*.18,.003),0,0,z-r*.17);
    k.ring(steel,r,.008,0,0,z+.001);
    for(let i=0;i<9;i++){
      const geo=commonBlade.clone();
      geo.scale(r*.98,r*.98,r);
      geo.rotateX(.14);
      k.piece(bladeMat,geo,0,0,z,0,0,i*Math.PI*2/9);
    }
    k.cylinder(black,r*.255,.032,0,0,z+.014);
    k.cylinder(satin,r*.206,.008,0,0,z+.033);
    k.ring(nickel,r*.195,.002,0,0,z+.037);
  }
  // Resin-coated PCBs, folded heat spreaders and split gold DIMM fingers.
  function drawRam(k,part={},board={}){
    const sockets=board.ramSlots||4;
    const offsets=sockets===2?[-.086,0]:[0,.172,-.086,.086];
    const count=Math.min(sockets,part.sticks||2);
    for(const z of offsets.slice(0,count)){
      k.piece(pcb,bevel(.92,.285,.018,.013),0,0,z);
      for(const d of [-1,1]){
        contacts(k,-.437,-.094,-.132,z+d*.01,.013,.046);
        contacts(k,-.063,.435,-.132,z+d*.01,.013,.046);
        const shell=plateOutline([[-.455,-.095],[-.455,.075],[-.396,.135],[-.21,.135],[-.157,.10],[.155,.10],[.203,.135],[.395,.135],[.455,.08],[.455,-.095]]);
        k.piece(matRamBody,panel(shell,.012),0,0,z+d*.020,0,d<0?Math.PI:0);
        for(const x of [-.36,-.31,-.26,.25,.30,.35]){
          k.box(satin,.015,.125,.008,x,-.005,z+d*.037,0,0,-.40);
        }
      }
      k.piece(part.rgb?pearl:graphite,bevel(.84,.027,.045,.011),0,.139,z);
      k.label(part.ramType||'DDR5','#d8dadb',.175,.045,.017,.016,z+.038);
      k.label('MEMORY','#aaacae',.138,.021,.015,-.047,z+.038);
    }
  }
  buildPart('ram',[-.005,.71,-.405],k=>{if(!embedded&&!chassisDemo)drawRam(k);},toBoard);

  // CPU package with a nickel-plated spreader, edge passives and an LGA pad field.
  const cpuLid=nickel.clone();
  cpuLid.roughnessMap=grain;
  const green=pcb.clone();green.color.setHex(0x24584b).convertSRGBToLinear();
  function drawCpu(k,part={}){
    const intel=part.socket?.startsWith('LGA');
    k.piece(green,bevel(.386,intel?.455:.389,.023,.018),0,0,0);
    if(part.socket==='AM5'){
      k.piece(cpuLid,bevel(.296,.296,.035,.022),0,0,.027);
      for(const sign of [-1,1])for(const offset of [-.115,0,.115]){
        k.box(cpuLid,.042,.052,.034,sign*.166,offset,.027);
        if(offset)k.box(cpuLid,.052,.042,.034,offset,sign*.166,.027);
      }
    }else k.piece(cpuLid,bevel(.308,intel?.365:.308,.035,.026),0,.005,.027);
    k.piece(satin,bevel(.335,.236,.018,.013),0,0,.018);
    k.label(part.socket||'CPU','#464946',.15,.054,0,.055,.0515);
    for(let row=0;row<8;row++)for(let col=0;col<8;col++){
      if(row===0||col===0||(row*col+row+col)%3===0)k.box(steel,.0034,.0034,.0008,.068+col*.005,-.101+row*.005,.0512);
    }
    k.piece(contact,panel(plateOutline([[0,0],[.026,0],[0,.026]]),.001,0),-.18,-.198,.017);
    for(let i=0;i<10;i++) for(const side of [-1,1])k.box(steel,.009,.009,.007,side*.178,-.15+i*.031,.014);
    for(let i=0;i<24;i++)for(let j=0;j<26;j++){
      if(i>7&&i<16&&j>8&&j<17)continue;
      k.box(contact,.009,.010,part.socket==='AM4'?.022:.002,-.168+i*.0146,-.184+j*.0146,part.socket==='AM4'?-.026:-.017);
    }
    for(let i=0;i<3;i++)for(let j=0;j<6;j++)k.box(ceramic,.017,.009,.009,-.033+i*.033,-.048+j*.02,-.015);
  }
  buildPart('cpu',[-.54,.69,-.505],k=>{if(!embedded&&!chassisDemo)drawCpu(k);});

  const ssdArmor=graphite.clone();
  function drawDrive(k,part={}){
    if(part.iface==='SATA'){
      const disk=part.driveType==='hdd';
      const w=(disk?147:100)*sceneMm,h=(disk?102:70)*sceneMm,d=(disk?26:7)*sceneMm;
      k.piece(graphite,bevel(w,h,d,.025));
      const z=d/2;
      if(disk){
        k.piece(satin,bevel(w-.025,h-.025,.014,.025),0,0,z);
        k.cylinder(steel,h*.441,.014,-w*.132,0,z+.009);
        k.ring(nickel,h*.403,.007,-w*.132,0,z+.018);
        k.cylinder(black,.048,.012,-w*.132,0,z+.024);
        k.piece(black,bevel(.25,.49,.013,.014),w*.32,0,z+.014);
      }else{
        k.piece(black,bevel(w-.063,h-.063,.008,.035),0,0,z);
        for(let i=0;i<5;i++)k.box(steel,.012,.27,.005,-.218+i*.03,0,z+.008,0,0,-.39);
      }
      k.label(disk?'HDD':'SSD','#ecedef',.159,.064,w*(disk?.32:.21),.045,z+.026);
      k.label('SATA','#98a3b2',.126,.034,w*(disk?.32:.21),-.03,z+.026);
      for(const a of [-1,1])for(const b of [-1,1])k.screw(a*(w/2-.038),b*(h/2-.038),z+.009);
      for(let i=0;i<2;i++){
        k.box(black,.036,.14,.030,-w/2,-.10+i*.18,0);
        for(let j=0;j<7;j++)k.box(contact,.012,.008,.003,-w/2-.01,-.155+i*.18+j*.017,.016);
      }
      return;
    }
    const card=plateOutline([[-.32,-.084],[-.31,-.092],[.31,-.092],[.32,-.082],[.32,.082],[.31,.092],[-.31,.092],[-.32,.084],[-.32,-.029],[-.27,-.029],[-.27,-.039],[-.32,-.039]]);
    hole(card,.295,0,.016);
    k.piece(pcb,panel(card,.012,.001),0,0,0);
    for(let i=0;i<19;i++)if(i!==5)k.box(contact,.063,.005,.002,-.293,-.080+i*.0086,.014);
    for(let i=0;i<3;i++)k.piece(ceramic,bevel(.139,.125,.016,.006),-.158+i*.152,-.003,.020);
    if(part.hasHeatsink!==false){
    k.piece(ssdArmor,bevel(.498,.154,.028,.015),.009,0,.041);
    for(let i=0;i<11;i++)k.box(steel,.009,.105,.009,-.20+i*.017,0,.058,0,0,-.28);
    k.label('NVMe','#d2d6d3',.155,.042,.123,.012,.060);
    k.label('M.2 2280','#aaaead',.127,.021,.123,-.038,.060);
    }else{
      k.piece(black,bevel(.272,.121,.005,.006),-.096,0,.031);
      k.label('NVMe','#e5ecee',.117,.035,-.158,.02,.034);
      for(let i=0;i<12;i++)k.box(satin,i%3?.004:.008,.067,.002,-.063+i*.008,0,.035);
      for(let i=0;i<4;i++)k.box(contact,.012,.025,.004,.106+i*.025,.044,.031);
    }
    k.ring(contact,.019,.0024,.295,0,.014);
    for(let i=0;i<10;i++)k.box(ceramic,.022,.011,.005,-.232+i*.045,.048,-.002);
  }
  buildPart('ssd',[-.52,.155,-.525],k=>{if(!embedded&&!chassisDemo)drawDrive(k);});

  // A silkscreen and etched trace field sit on the solder mask between real components.
  function boardArtwork(reverse=false) {
    const sheet=document.createElement('canvas');sheet.width=768;sheet.height=1024;
    const g=sheet.getContext('2d');g.fillStyle=reverse?'#2c302d':'#303431';g.fillRect(0,0,768,1024);
    let seed=281;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
    for(let n=0;n<68;n++){
      const x=random()*768,y=random()*1024,v=random()>.5?1:-1;
      const length=13+random()*100,turn=12+random()*50;
      for(let lane=0;lane<5;lane++){
        g.beginPath();g.moveTo(x+lane*3,y);g.lineTo(x+lane*3,y+v*length);
        g.lineTo(x+lane*3+turn,y+v*(length+turn));g.lineTo(x+lane*3+turn,y+v*(length+turn+35));
        g.strokeStyle=n%4?'#454c44':'#54574b';g.lineWidth=1;g.stroke();
        g.fillStyle='#a4a18b';g.fillRect(x+lane*3-1,y-1,2,2);
      }
    }
    for(let i=0;i<370;i++){const x=random()*768,y=random()*1024;g.fillStyle='#9c9d91';g.fillRect(x,y,2.1,3.8);}
    const texture=new THREE.CanvasTexture(sheet);
    texture.encoding=THREE.sRGBEncoding;texture.anisotropy=4;
    const surface=boardMask.clone();surface.color.setHex(0xffffff);surface.map=texture;
    return surface;
  }
  const mbTop=boardArtwork(),mbBottom=boardArtwork(true);
  const m2Seats=[[-.08,-.165],[-.13,-.535],[.505,-.131],[.465,-.349]];
  function drawBoard(k,part={}){
    k.piece(boardMask,bevel(1.81,1.94,.033,.028));
    k.piece(mbTop,new THREE.PlaneGeometry(1.78,1.91),0,0,.0245);
    k.piece(mbBottom,new THREE.PlaneGeometry(1.78,1.91),0,0,-.0245,0,Math.PI);
    // Populate only the connectors available on this board.
    const short=part.form==='Mini-ITX';
    for(let i=0;i<(part.ramSlots||4);i++){
      const x=.263+i*.086;
      k.box(ceramic,.053,.94,.041,x,.39,.043);
      k.box(steel,.010,.875,.004,x,.39,.066);
      for(const sign of [-1,1])k.piece(i%2?steel:black,bevel(.059,.064,.058,.008),x,.39+sign*.472,.055);
    }
    for(const y of short?[-.38]:part.form==='Standard-ATX'||part.form==='E-ATX'?[-.38,-.61,-.81]:[-.38,-.69]){
      k.box(y===-.38?satin:black,.88,.068,.077,-.199,y,.06);
      k.box(black,.79,.027,.006,-.22,y,.102);
      k.box(ceramic,.045,.085,.06,.267,y,.066);
    }
    k.piece(silkscreen,new THREE.PlaneGeometry(.23,.036),-.49,-.445,.026);
    k.piece(steel,bevel(.396,.466,.029,.018),-.10,.37,.047);
    k.piece(black,bevel(.325,.375,.021,.014),-.10,.37,.072);
    for(let j=0;j<16;j++)for(let i=0;i<14;i++)k.box(steel,.007,.008,.001,-.221+i*.0185,.237+j*.0174,.089);
    for(let i=0;i<6;i++)k.box(satin,.078,.042,.04,-.63+i*.116,-.04,.046);
    k.box(ceramic,.15,.079,.041,-.789,-.71,.046);
    k.piece(nickel,tube([[.113,.564,.075],[.12,.51,.10],[.12,.183,.105],[.12,.13,.087],[.15,.136,.086]],.008));
    for(const x of [-.39,.182])for(const y of [.065,.68])k.ring(steel,.027,.006,x,y,.025);
    for(const x of [-.77,-.57]) {
      k.piece(matMetalVrm,bevel(.18,.67,.13,.033),x,.475,.115);
      for(let i=0;i<8;i++)k.box(graphite,.011,.57,.012,x-.061+i*.017,.47,.186);
    }
    k.piece(satin,bevel(.54,.136,.084,.027),-.14,.814,.07);
    for(let i=0;i<14;i++)k.box(graphite,.013,.099,.013,-.374+i*.036,.815,.117);
    for(let j=0;j<8;j++){
      const y=.133+j*.085;
      k.cylinder(steel,.029,.061,-.41,y,.058,16);
      k.cylinder(ceramic,.020,.002,-.41,y,.09,16);
    }
    // Rear audio, network and USB shells. Connector inserts are visible at the I/O edge.
    for(let j=0;j<5;j++){
      const y=-.16+j*.161;
      k.box(steel,.17,.137,.15,-.83,y,.096);
      k.box(black,.005,.106,.09,-.918,y,.097);
      for(const side of [-1,1])k.box(ceramic,.007,.078,.017,-.923,y,.096+side*.024);
    }
    k.piece(graphite,bevel(.37,.268,.065,.035),.58,-.54,.063);
    for(let i=0;i<7;i++)k.box(steel,.013,.181,.009,.447+i*.042,-.54,.101,0,0,-.28);
    for(const [x,y] of [[-.84,.90],[.838,.90],[-.84,-.89],[.838,-.89],[.84,.04],[-.82,.034]]){
      k.ring(contact,.030,.005,x,y,.022);k.screw(x,y,.029);
    }
    for(let i=0;i<18;i++){
      const x=-.68+(i%9)*.158,y=-.83+Math.floor(i/9)*.57;
      k.box(ceramic,.057,.049,.012,x,y,.028);
      for(let j=0;j<3;j++)k.box(steel,.006,.065,.004,x-.018+j*.018,y,.024);
    }
    const powerX=.785; k.box(black,.115,.54,.099,powerX,.40,.076);
    for(let i=0;i<12;i++)for(const side of [-1,1])k.box(steel,.019,.02,.003,powerX+side*.027,.162+i*.044,.128);
    k.label(part.ramType||'DDR5','#d6d7ce',.136,.031,.616,.82,.026);
    for(const [index,[x,y]] of m2Seats.slice(0,part.m2Slots||2).entries()){
      const z=short&&index===1?-.039:.039;
      k.box(ceramic,.046,.202,.036,x-.327,y,z);
      k.ring(contact,.022,.004,x+.294,y,z);
      if(!index&&part.hasM2Heatsink){
        k.piece(graphite,bevel(.672,.194,.028,.02),x,y,.155);
        for(let i=0;i<9;i++)k.box(satin,.011,.133,.008,x+.091+i*.021,y,.174,0,0,-.26);
      }
      if(z>0)k.label('M.2','#aeb2a6',.083,.029,x-.168,y,index===0&&part.hasM2Heatsink?.172:.027);
    }
    k.piece(steel,bevel(.398,.428,.019,.05),-.10,.37,-.029);
    for(const x of [-.255,.055])for(const y of [.20,.54])k.screw(x,y,-.042,true);
  }
  buildPart('mb',[-.44,.32,-.62],k=>{if(!embedded&&!chassisDemo)drawBoard(k);});
  const coolerCap=graphite.clone();
  const coolerSeat=[-.54,.69,-.453];
  const defaultCooler=buildPart('cooler',coolerSeat,k=>{
    k.piece(matCopper,bevel(.32,.042,.265,.02),0,.018,0);
    k.piece(nickel,bevel(.39,.046,.259,.023),0,.059,0);
    for(let j=0;j<4;j++){
      const z=-.139+j*.092;
      k.piece(matCopper,tube([[-.233,1.067,z],[-.233,.353,z],[-.212,.202,z],[-.081,.072,z],[.077,.072,z],[.205,.192,z],[.233,.34,z],[.233,1.067,z]],.022));
    }
    const fin=plateOutline([[-.317,-.213],[-.27,-.251],[-.09,-.251],[-.056,-.222],[.052,-.222],[.084,-.251],[.27,-.251],[.317,-.209],[.317,.196],[.269,.240],[.077,.240],[.045,.21],[-.051,.21],[-.082,.240],[-.267,.240],[-.317,.19]]);
    const finGeo=panel(fin,.009,0);
    for(let i=0;i<31;i++)k.piece(matAlumFin,finGeo.clone(),0,.282+i*.024,0,-quarter);
    finGeo.dispose();
    k.piece(coolerCap,bevel(.661,.512,.031,.042),0,1.031,0,-quarter);
    k.piece(satin,bevel(.557,.401,.011,.035),0,1.053,0,-quarter);
    for(const x of [-.233,.233])for(let i=0;i<4;i++){
      const z=-.139+i*.092;
      k.piece(matCopper,new THREE.SphereGeometry(.027,12,8),x,1.064,z);
    }
    for(let i=0;i<5;i++)k.box(black,.014,.006,.183,-.064+i*.033,1.061,0,0,-.35);
    for(const x of [-.341,.341]){
      k.piece(steel,tube([[x,.412,.302],[x,.398,.222],[x,.458,.172],[x,.773,.168],[x,.817,.215],[x,.805,.303]],.008));
    }
    const fk=meshKit();
    fan(fk,.304,0);
    for(const [material,geos] of fk.parts)for(const geo of geos)k.piece(material,geo,0,.673,.314);
  },toBoard);

  // Local axes: width, height from the CPU contact plate, airflow direction.
  const coolerMm=sceneMm;
  const ak620Cap=graphite.clone();
  const ak620Shell=black.clone();
  const ak620Fin=matAlumFin.clone();
  ak620Fin.color.setHex(0x8a959f).convertSRGBToLinear();
  ak620Fin.roughness=.44;
  const darkCoolingFin=steel.clone();
  darkCoolingFin.color.setHex(0x55585c).convertSRGBToLinear();
  darkCoolingFin.roughness=.57;
  let selectedCooler=null;
  const coolerModels=new Map();

  function coolerBlock(k,material,width,height,depth,x,y,z,corner=2,edge=.55,rx=0) {
    const profile=chamferRect(-width/2+edge,-height/2+edge,width/2-edge,height/2-edge,corner);
    const shape=panel(profile,depth-2*edge,edge).translate(0,0,-depth/2+edge);
    k.piece(material,shape,x,y,z,rx);
  }

  function scaleCoolingKit(k) {
    for(const pieces of k.parts.values()){
      for(const geometry of pieces)geometry.scale(coolerMm,coolerMm,coolerMm);
    }
  }

  function drawAk620(k,rgb=false) {
    const cover=document.createElement('canvas');
    cover.width=512;cover.height=128;
    const coverInk=cover.getContext('2d');
    coverInk.fillStyle='#222326';
    coverInk.fillRect(0,0,512,128);
    coverInk.fillStyle='#2c2d30';
    for(let row=0;row<4;row++){
      for(let col=row%2;col<16;col+=2)coverInk.fillRect(col*32+2,row*32+2,29,29);
    }
    const coverTexture=new THREE.CanvasTexture(cover);
    coverTexture.encoding=THREE.sRGBEncoding;
    coverTexture.anisotropy=4;
    const coverFinish=ak620Shell.clone();
    coverFinish.color.setHex(0xffffff);
    coverFinish.map=coverTexture;
    coverFinish.roughness=.68;

    coolerBlock(k,matCopper,40,38,4,0,2,0,3,.5,-Math.PI/2);
    coolerBlock(k,nickel,47,43,8,0,7,0,3,.6,-Math.PI/2);
    k.box(satin,60,3,15,0,9,0);
    for(const x of [-27,27])k.piece(steel,new THREE.CylinderGeometry(3.8,3.8,3,20),x,11,0);

    const fin=plateOutline([[-66,-16],[-61,-20],[-32,-20],[-29,-18],[29,-18],[32,-20],[61,-20],[66,-16],[66,16],[60,20],[28,20],[25,18],[-25,18],[-28,20],[-60,20],[-66,16]]);
    const finGeometry=panel(fin,.38,0);
    for(const z of [-44,18.5]){
      for(let i=0;i<44;i++){
        const y=33+i*2.72;
        if(i<5){
          k.box(ak620Fin,118,.38,28,0,y,z);
        }else{
          k.piece(ak620Fin,finGeometry.clone(),0,y,z,-Math.PI/2);
        }
      }
      coolerBlock(k,ak620Cap,138,41,5,0,154.5,z,2,.55,-Math.PI/2);
      coolerBlock(k,ak620Shell,128,34,.85,0,157.25,z,1.3,.16,-Math.PI/2);
      k.piece(coverFinish,new THREE.PlaneGeometry(117,28),0,157.72,z,-Math.PI/2);
      for(const x of [-62,62]){
        k.box(satin,1,.28,28,x,157.84,z);
      }
    }
    finGeometry.dispose();

    for(let i=0;i<6;i++){
      const x=(i-2.5)*6.4;
      const shoulder=x*2.18;
      k.piece(nickel,tube([[shoulder,148,-44],[shoulder,95,-44],[shoulder,41,-44],[x,19,-33],[x,9,-12],[x,9,10],[shoulder,22,15],[shoulder,42,18.5],[shoulder,95,18.5],[shoulder,148,18.5]],3));
    }

    // Both 120 mm fans hold their own dimensions; the front one clears low-profile RAM.
    for(const z of [-22.5,39.5]){
      const face=z+25,y=100;
      const surround=chamferRect(-60,-60,60,60,8);
      hole(surround,0,0,55.2);
      for(const x of [-52,52])for(const dy of [-52,52])hole(surround,x,dy,2.6);
      k.piece(ak620Shell,panel(surround,23.75,0),0,y,z);
      k.piece(graphite,panel(surround,1.25,0),0,y,face-1.25);
      k.ring(steel,54.5,.8,0,y,face-1.4);
      if(rgb)k.piece(halo,new THREE.PlaneGeometry(120,120),0,y,face+.15);
      for(let i=0;i<9;i++){
        const blade=sweptGpuBlade(54.8,1);
        k.piece(bladeMat,blade,0,y,face-7.2,0,0,i*Math.PI*2/9);
      }
      k.cylinder(black,16,12,0,y,face-7,40);
      k.cylinder(satin,13.5,1.4,0,y,face-.9,40);
      k.ring(nickel,12.4,.45,0,y,face-.5);
      k.cylinder(graphite,11,.16,0,y,face-.11);
      for(let i=-1;i<=1;i++)k.box(nickel,1.4,9-Math.abs(i)*3,.026,i*3,y,face-.016,0,0,-.48);
      for(const x of [-52,52]){
        for(const dy of [-52,52])k.ring(satin,3.3,.6,x,y+dy,face-.65);
      }
      for(const x of [-60.1,60.1]){
        k.piece(steel,tube([[x,53,z+20],[x,57,z+13],[x,65,z+2],[x,137,z+2],[x,145,z+13],[x,149,z+20]],.85));
      }
    }

  }

  function addCoolingFan(k,size,thickness,position,rotation,light) {
    const fanKit=meshKit();
    const half=size/2,radius=half*.92,screwOffset=half-7;
    const frame=chamferRect(-half,-half,half,half,size*.07);
    hole(frame,0,0,radius);
    for(const x of [-screwOffset,screwOffset]){
      for(const y of [-screwOffset,screwOffset])hole(frame,x,y,2.4);
    }
    fanKit.piece(ak620Shell,panel(frame,thickness-1,0));
    fanKit.piece(graphite,panel(frame,1,0),0,0,thickness-1);
    fanKit.ring(light===true?nickel:light||steel,radius-1,.7,0,0,thickness-1);
    if(light===true)fanKit.piece(halo,new THREE.PlaneGeometry(size,size),0,0,thickness+.2);
    for(let i=0;i<9;i++){
      const blade=sweptGpuBlade(radius*.99,1);
      fanKit.piece(light===true?intakeBlade:light?frostedImpeller:bladeMat,blade,0,0,thickness-size*.092,0,0,i*Math.PI*2/9);
    }
    fanKit.cylinder(black,size*.137,thickness*.50,0,0,thickness*.66);
    fanKit.cylinder(satin,size*.119,1.2,0,0,thickness-1);
    fanKit.cylinder(graphite,size*.098,.34,0,0,thickness-.22,32);
    for(let i=-1;i<=1;i++)fanKit.box(satin,1.4,9-Math.abs(i)*3,.04,i*3,0,thickness-.024,0,0,-.48);
    for(const x of [-screwOffset,screwOffset]){
      for(const y of [-screwOffset,screwOffset])fanKit.ring(satin,2.7,.36,x,y,thickness-.55);
    }
    for(const [material,geometries] of fanKit.parts){
      for(const geometry of geometries)k.piece(material,geometry,...position,...rotation);
    }
  }

  function drawBoxCooler(k){
    k.piece(nickel,new THREE.CylinderGeometry(23,21,29,36),0,14.5,0);
    for(let i=0;i<52;i++){
      const a=i*Math.PI/26;
      k.box(ak620Fin,1.1,24,24,32*Math.sin(a),16,32*Math.cos(a),0,a);
    }
    addCoolingFan(k,94,18,[0,30,0],[-quarter,0,0],false);
  }

  function drawLowProfile(k) {
    coolerBlock(k,nickel,41,39,4,0,2,0,3,.4,-quarter);
    const finDepth=92;
    const finShape=chamferRect(-finDepth/2,-9,finDepth/2,9,2.8);
    const fin=panel(finShape,.46,0);
    for(let i=0;i<53;i++){
      k.piece(darkCoolingFin,fin.clone(),(i-26)*1.99,14,0,0,-quarter);
    }
    fin.dispose();
    for(const side of [-1,1]){
      coolerBlock(k,ak620Cap,5,92,17,side*54.5,14.5,0,2,.45,-quarter);
      for(const z of [-30,30])k.piece(steel,new THREE.CylinderGeometry(2.5,2.5,1,16),side*53,23,z);
      k.piece(satin,tube([[side*7,5,-31],[side*23,5,-31],[side*44,9,-31],[side*46,14,0],[side*43,16,33]],2.7));
    }
    addCoolingFan(k,92,14,[0,23,0],[-quarter,0,0]);
  }

  function drawSingleTower(k,rgb=false) {
    coolerBlock(k,matCopper,40,40,4,0,2,0,3,.5,-quarter);
    coolerBlock(k,nickel,46,42,9,0,8,0,3,.5,-quarter);
    const finShape=plateOutline([[-60,-31],[-55,-34],[50,-34],[60,-29],[60,28],[53,34],[-53,34],[-60,29]]);
    const fin=panel(finShape,.42,0);
    for(let i=0;i<43;i++)k.piece(ak620Fin,fin.clone(),0,31+i*2.78,-13.8,-quarter);
    fin.dispose();
    for(let i=0;i<4;i++){
      const offset=(i-1.5)*7.6;
      k.piece(matCopper,tube([[-48,145,offset-12],[-46,46,offset-12],[-36,21,offset-8],
        [-16,8,offset],[17,8,offset],[37,22,offset-8],[48,47,offset-12],[48,145,offset-12]],3));
    }
    coolerBlock(k,ak620Cap,127,69,6,0,152,-14,3,.6,-quarter);
    for(const x of [-48,48]){
      for(let i=0;i<4;i++)k.piece(ak620Shell,new THREE.CylinderGeometry(3,3,.8,20),x,154.78,(i-1.5)*7.6-12);
    }
    for(const x of [-43,43]){
      k.box(ak620Shell,2,.22,53,x,155,-14);
      k.box(satin,1,.25,45,x,155.18,-14);
    }
    for(let i=-1;i<=1;i++)k.box(nickel,2.6,.25,18-Math.abs(i)*5,i*6,155.74,-14,0,.5);
    k.box(graphite,88,1.1,6,0,155,-43);
    k.box(matRgbRam,84,.58,2.3,0,155.5,-43);
    for(const x of [-60.8,60.8]){
      k.piece(steel,tube([[x,47,38],[x,52,26],[x,64,16],[x,128,16],[x,139,25],[x,144,37]],.82));
    }
    addCoolingFan(k,120,25,[0,94,23.5],[0,0,0],rgb);
  }

  const coolantGlow=makeMat(0x5bb9b6,{emissive:0x2a868b,emissiveIntensity:.36,roughness:.36});
  const frostedImpeller=makeMat(0x9aafb4,{roughness:.46,metalness:.12});
  const mirror=makeMat(0x21292d,{roughness:.10,metalness:.63,envMap:reflections.texture,envMapIntensity:.9});
  // The cooler kit works in millimetres in the socket's local coordinate frame.
  const radiatorSeat=new THREE.Vector3(.12,1.355,.255);
  function frontMount(part,pcCase){
    return !!(part?.radiator&&pcCase?.caseLayout==='top-psu'&&pcCase.radiatorFront?.includes(part.radiator.formatMm));
  }
  function coolingCheck(part,pcCase){
    if(!frontMount(part,pcCase))return window.measureCpuCooling?.(part,pcCase);
    const {thicknessMm,fanThicknessMm}=part.radiator;
    const stack=thicknessMm+fanThicknessMm;
    return {kind:'radiator_clearance_unknown',level:'check',partMm:stack,short:'Проверьте зазор спереди',
      title:`Переднее крепление подходит. Радиатор с вентиляторами занимает ${stack} мм. Проверьте зазор до видеокарты.`};
  }

  function drawLiquidPump(k) {
    coolerBlock(k,matCopper,52,56,4,0,2,0,5,.5,-quarter);
    coolerBlock(k,ak620Shell,74,76,43,0,25.5,-5,11,.7,-quarter);
    coolerBlock(k,graphite,74,76,10,0,51.45,-5,11,.5,-quarter);
    coolerBlock(k,mirror,62,63,.7,0,56.3,-5,9,.15,-quarter);
    const pumpFace=meshKit();
    const rim=chamferRect(-27,-27,27,27,6);
    slit(rim,-24,-24,48,48);
    pumpFace.piece(coolantGlow,panel(rim,.16,0));
    const inside=chamferRect(-18,-18,18,18,4.8);
    slit(inside,-16.5,-16.5,33,33);
    pumpFace.piece(coolantGlow,panel(inside,.12,0),0,0,.06);
    pumpFace.piece(mirror,panel(chamferRect(-12,-9,12,9,3),.06,0),0,0,.14);
    for(const [material,geometries] of pumpFace.parts){
      for(const geometry of geometries)k.piece(material,geometry,0,56.8,-5,-quarter);
    }
    for(const x of [-19,19]){
      k.cylinder(satin,6,10,x,32,38);
      k.cylinder(black,5.7,3,x,32,41.5);
    }
  }

  function drawLiquidRadiator(k,part) {
    const radiator=part.radiator;
    const {lengthMm:length,widthMm:width,thicknessMm:body,fanThicknessMm:fanDepth}=radiator;
    const x=-body/2,y=0,z=0;
    const count=Math.round(radiator.formatMm/width);
    const tankDepth=(length-count*width)/2;
    for(const end of [-1,1]){
      coolerBlock(k,ak620Shell,body,width,tankDepth,x,y,z+end*(length-tankDepth)/2,2.3,.65);
    }
    k.box(darkCoolingFin,1.4,width-7,length-2*tankDepth,x,y,z);
    for(let i=1;i<radiator.formatMm/3;i++){
      const ribZ=z-radiator.formatMm/2+i*3;
      k.box(darkCoolingFin,body-3,width-6,.52,x,y,ribZ,.07,0,0);
    }
    for(const rail of [-1,1]){
      k.box(graphite,body-1.6,3,length-5,x,y+rail*(width/2-1.5),z);
    }
    for(let i=0;i<count;i++){
      const offset=(i-(count-1)/2)*width;
      addCoolingFan(k,width,fanDepth,[-body,y,z+offset],[0,-quarter,0],true);
    }
  }

  function drawLiquidHoses(k,radiator,origin,front){
    const end=radiator.lengthMm/2-9;
    for(const x of [-19,19]){
      const plug=origin.clone().add(front?new THREE.Vector3(end,x,-15):new THREE.Vector3(-15,x,end));
      const {x:px,y:py,z:pz}=plug;
      const sweep=Math.min(142,py+34)+x*.46;
      const path=new THREE.CatmullRomCurve3([
        [x,32,43],[x-8,43,69],[x-27,sweep-26,Math.max(87,pz*.44)],
        [px*.24-36+x*.55,sweep,pz*.72],
        front?[px-18,py+9,pz-56]:[px-64,py+12,pz-13],
        front?[px,py,pz-24]:[px-22,py,pz],[px,py,pz]
      ].map(point=>new THREE.Vector3(...point)));
      k.piece(rubber,new THREE.TubeGeometry(path,40,4.9,10,false));
      for(let i=1;i<28;i++){
        const t=i/28;
        const point=path.getPointAt(t);
        const axis=path.getTangentAt(t);
        const braid=new THREE.TorusGeometry(4.91,.34,5,12);
        const rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),axis);
        braid.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(rotation));
        k.piece(ak620Shell,braid,...point.toArray());
      }
    }
  }

  const coolingGeometry={
    cl_box:drawBoxCooler,
    cl_ak620:drawAk620,
    cl_ak400:drawSingleTower,
    cl_nh_l9a:drawLowProfile,
    cl_ls520:drawLiquidPump
  };
  function selectCooler(part) {
    const previous=hardware.cooler;
    // Catalog towers share the same tooling. Only measured height varies
    // when the catalog does not specify the footprint.
    const tower=part&&!part.radiator&&Number.isFinite(part.heightMm)&&typeof part.dualTower==='boolean';
    const draw=part&&(part.radiator?drawLiquidPump:coolingGeometry[part.id]||(tower&&(part.dualTower?drawAk620:drawSingleTower)));
    selectedCooler=draw?part:null;
    const illuminated=!!part?.rgb&&(draw===drawAk620||draw===drawSingleTower);
    const variant=illuminated?(draw===drawAk620?'dual-rgb':'tower-rgb'):draw;
    const cached=draw?coolerModels.get(variant):defaultCooler;
    if(cached===previous)return;
    pcRoot.remove(previous);
    if(cached){
      hardware.cooler=cached;
      pcRoot.add(cached);
      return;
    }
    const model=buildPart('cooler',coolerSeat,k=>{
      draw(k,illuminated);
      scaleCoolingKit(k);
    },toBoard);
    model.name=part.archetypeName;
    coolerModels.set(variant,model);
    if(part.radiator&&!configured)mountRadiator(part);
  }

  function mountRadiator(part){
    const layout=activeChassis?.layout;
    const front=frontMount(part,configured?.case);
    if(activeChassis?.frontFans)activeChassis.frontFans.visible=!front;
    if(!part?.radiator)return;
    const r=part.radiator;
    if(layout){
      const offset=layout.sideGlass-r.widthMm/2-12;
      if(front)radiatorSeat.set(layout.depth/2-25,10,offset);
      else radiatorSeat.set(layout.dual?0:-12,layout.roofMount,offset);
      radiatorSeat.multiplyScalar(sceneMm);
    }else radiatorSeat.set(.12,1.355,.255);
    const origin=radiatorSeat.clone().sub(activeCoolerSeat).applyQuaternion(toBoard.clone().invert()).divideScalar(sceneMm);
    const model=hardware.cooler;
    const key=[front,...origin.toArray(),r.lengthMm,r.widthMm,r.thicknessMm,r.fanThicknessMm].join();
    if(model.userData.mount===key)return;
    model.userData.mount=key;
    let section=model.getObjectByName('Radiator and hoses');
    if(section)releaseMeshes(section);
    else{
      section=new THREE.Group();
      section.name='Radiator and hoses';
      model.add(section);
    }
    const kit=meshKit();
    drawLiquidRadiator(kit,part);
    for(const pieces of kit.parts.values())for(const geometry of pieces){
      if(front)geometry.rotateY(-quarter);
      geometry.translate(origin.x,origin.y,origin.z);
    }
    drawLiquidHoses(kit,r,origin,front);
    scaleCoolingKit(kit);
    batch(kit.parts,section,'cooler');
  }

  const psuLabel=graphite.clone();
  function drawSupply(k,part={},board={}){
    const w=1.02,h=.564,d=1.10;
    k.piece(matPsu,bevel(w,h-.093,d,.042),0,-.0465,0);
    for(const x of [-1,1])k.box(matPsu,.048,.093,d-.045,x*(w/2-.024),h/2-.045,0);
    for(const z of [-1,1])k.box(matPsu,w-.045,.093,.048,0,h/2-.045,z*(d/2-.024));
    const lid=chamferRect(-w/2+.01,-d/2+.012,w/2-.01,d/2-.012,.04);
    hole(lid,0,0,.428);k.piece(matPsu,panel(lid,.012,.002),0,h/2-.014,0,-quarter);

    // Finger guard, a recessed intake and concentric drawn steel wires.
    k.piece(black,new THREE.CylinderGeometry(.443,.443,.012,64),0,h/2-.078,0);
    const fk=meshKit();fan(fk,.367,0,matPsu);
    for(const [material,geos] of fk.parts)for(const geo of geos)k.piece(material,geo,0,h/2-.051,0,-quarter);
    for(let i=0;i<7;i++)k.piece(steel,new THREE.TorusGeometry(.112+i*.045,.007,7,60),0,h/2+.00,0,-quarter);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.65;
      k.line(nickel,[.10*Math.cos(a),h/2+.006,.10*Math.sin(a)],[.426*Math.cos(a),h/2+.006,.426*Math.sin(a)],.009);
    }
    k.piece(psuLabel,bevel(.855,.363,.009,.029),0,.005,.558);
    k.label(part.psuForm||'ATX','#dee0db',.24,.112,-.219,.035,.570);
    k.label('POWER SUPPLY','#9ca49e',.299,.046,-.186,-.078,.570);
    for(let i=0;i<11;i++)k.box(steel,.011,.212,.005,.084+i*.024,.008,.569,0,0,-.45);
    for(const a of [-1,1])for(const b of [-1,1])k.screw(a*.446,b*.222,.558);
    // AC inlet and rocker on the rear, cable sockets on the modular side.
    k.box(black,.028,.188,.283,-.524,-.048,-.22);
    for(let i=0;i<3;i++)k.box(nickel,.010,.038,.008,-.542,-.041+(i===1?.034:0),-.296+i*.077);
    k.box(ceramic,.031,.113,.10,-.525,-.05,.021);
    for(let j=0;j<5;j++)for(let i=0;i<8;i++)k.box(black,.004,.017,.043,-.517,-.16+j*.066,.15+i*.046);
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const y=-.095+j*.179,z=-.39+i*.251;
      k.box(ceramic,.028,.131,.186,.521,y,z);
      for(let r=0;r<2;r++)for(let c=0;c<3;c++)k.box(steel,.003,.018,.019,.537,y-.025+r*.052,z-.048+c*.048);
    }
  }
  buildPart('psu',[-.819,-1.074,.016],k=>{if(!embedded&&!chassisDemo)drawSupply(k);});

  buildPart('ssd2',[0,0,0],()=>{});
  buildPart('fans',[0,0,0],()=>{});

  function updateKit(slot,key,draw){
    const group=hardware[slot];
    if(group.userData.variant===key)return;
    releaseMeshes(group);
    const kit=meshKit();
    draw(kit);
    batch(kit.parts,group,slot);
    group.userData.variant=key;
  }

  function populateHardware(parts){
    const {mb,ram,cpu,ssd,ssd2,psu}=parts;
    if(mb)updateKit('mb',[mb.form,mb.ramType,mb.ramSlots,mb.m2Slots,mb.hasM2Heatsink].join(),k=>drawBoard(k,mb));
    if(ram)updateKit('ram',[ram.sticks,ram.ramType,ram.rgb,mb?.ramSlots].join(),k=>drawRam(k,ram,mb||{}));
    if(cpu)updateKit('cpu',cpu.socket,k=>drawCpu(k,cpu));
    for(const [slot,drive] of [['ssd',ssd],['ssd2',ssd2]]){
      if(drive)updateKit(slot,[drive.iface,drive.driveType,!!drive.hasHeatsink].join(),k=>drawDrive(k,{hasHeatsink:false,...drive}));
    }
    if(psu){
      updateKit('psu',psu.psuForm||'ATX',k=>drawSupply(k,psu));
      matPsu.color.setHex(psu.color==='white'?0xe8e8ea:0x1f252e).convertSRGBToLinear();
    }
  }

  // Case shell, fascia, I/O and mounting hardware remain together in the inspection view.
  hardware.case=caseGroup;
  const warmIndicator=makeMat(0xd68537,{emissive:0x8d4b0e,emissiveIntensity:.2});
  const ck=meshKit();
  for(const x of [-1.30,1.26])for(const z of [-.60,.60]){
    ck.piece(black,new THREE.CylinderGeometry(.107,.11,.035,20),x,-1.58,z);
  }
  for(const y of [-1.28,1.29])ck.box(matCaseOuter,.081,.085,1.43,1.423,y,0);
  // Folded aluminium lid and a solid front. All controls are on the fascia.
  const capProfile=new THREE.Shape();
  const length=2.94,width=1.50,r=.086;
  capProfile.moveTo(-length/2+r,-width/2);
  capProfile.lineTo(length/2-r,-width/2);capProfile.quadraticCurveTo(length/2,-width/2,length/2,-width/2+r);
  capProfile.lineTo(length/2,width/2-r);capProfile.quadraticCurveTo(length/2,width/2,length/2-r,width/2);
  capProfile.lineTo(-length/2+r,width/2);capProfile.quadraticCurveTo(-length/2,width/2,-length/2,width/2-r);
  capProfile.lineTo(-length/2,-width/2+r);capProfile.quadraticCurveTo(-length/2,-width/2,-length/2+r,-width/2);
  ck.piece(matCaseOuter,panel(capProfile,.065,.012),.012,1.391,0,-quarter);
  ck.piece(black,panel(capProfile,.013,.002),.012,1.365,0,-quarter);
  const face=chamferRect(-.732,-1.367,.732,1.357,.069);
  ck.piece(matCaseOuter,panel(face,.034,.009),1.454,0,0,0,quarter);
  ck.box(black,.009,2.63,.036,1.503,0,.409);
  ck.box(warmIndicator,.012,.37,.011,1.506,.98,.41);
  // Bevels catch the studio strip. The narrow spine stays free for the front I/O.
  ck.piece(matCaseOuter,bevel(.199,2.631,.024,.031),1.494,0,.574,0,quarter);
  ck.piece(steel,new THREE.TorusGeometry(.052,.005,8,32),1.513,1.083,.574,0,quarter);
  ck.piece(black,new THREE.CylinderGeometry(.043,.043,.008,28),1.515,1.083,.574,0,0,quarter);
  for(const y of [.853,.698]){
    ck.box(steel,.014,.080,.037,1.516,y,.574);ck.box(black,.006,.069,.026,1.525,y,.574);
  }
  ck.piece(black,bevel(.032,.068,.009,.012),1.511,.557,.574,0,quarter);
  ck.piece(steel,new THREE.TorusGeometry(.017,.004,6,20),1.514,.422,.574,0,quarter);
  ck.box(warmIndicator,.013,.058,.009,1.514,-1.069,.571);
  // Expansion slot covers and their thumbscrews along the rear edge.
  for(let i=0;i<5;i++){
    ck.box(steel,.011,.102,.84,-1.437,-.579+i*.124,.081);
    for(let j=0;j<8;j++)ck.box(black,.003,.036,.063,-1.444,-.579+i*.124,-.255+j*.093);
  }

  for(const y of [.22,1.14])for(const z of [-.52,.51])ck.piece(steel,new THREE.CylinderGeometry(.023,.023,.015,12),1.49,y,z,0,0,quarter);
  // Vertical PCIe mount on the shroud below the card's gold fingers.
  ck.box(black,.876,.042,.071,-.664,-.726,.216);
  ck.box(steel,.81,.003,.019,-.668,-.704,.216);
  ck.box(black,.068,.057,.078,-.196,-.719,.216);
  for(let i=0;i<16;i++)ck.box(black,.013,.165,.008,-.19+i*.077,-1.06,.646,0,0,-.43);
  // Stamped rear panel with openings for the I/O shield, expansion cage and PSU.
  const rearPanel=chamferRect(-.735,-1.38,.735,1.4,.035);
  hole(rearPanel,-.10,.72,.321);
  slit(rearPanel,-.635,-.62,1.19,.664);
  slit(rearPanel,-.605,-1.35,1.16,.565);
  slit(rearPanel,-.697,.095,.201,.97);
  ck.piece(matCaseOuter,panel(rearPanel,.043,.003),-1.365,0,0,0,-quarter);
  for(let i=0;i<4;i++){
    ck.piece(steel,new THREE.TorusGeometry(.113+i*.062,.006,6,48),-1.424,.72,-.10,0,-quarter);
  }
  for(const side of [-1,1]){
    ck.line(matCaseOuter,[-1.425,.72-.218,-.10+side*.218],[-1.425,.72+.218,-.10-side*.218],.009);
  }
  // Rubber pass-throughs and folded tray ribs behind the motherboard.
  for(const y of [.59,-.29]){
    ck.piece(black,bevel(.244,.47,.021,.072),.791,y,-.651);
    for(let j=0;j<7;j++)ck.box(matCaseInner,.172,.005,.003,.791,y-.157+j*.052,-.634);
  }
  for(let j=0;j<3;j++)ck.piece(matCaseInner,bevel(.022,1.76,.019,.009),1.012+j*.067,.241,-.645);
  for(const y of [-1.27,1.27])for(const x of [-1.24,1.24])ck.screw(x,y,-.65);
  // The ATX bundle stays installed when the bare motherboard is inspected.
  const harness=meshKit();
  for(let i=0;i<10;i++){
    const y=.65+i*.019;
    harness.piece(rubber,tube([[.35,y,-.482],[.395,y,-.399],[.49,y,-.347],[.61,y-.035,-.358],[.71,y-.081,-.460],[.788,y-.116,-.641]],.010));
  }
  harness.box(cableComb,.028,.204,.043,.528,.729,-.343);
  const harnessGroup=new THREE.Group();pcRoot.add(harnessGroup);
  batch(harness.parts,harnessGroup,'mb');
  batch(ck.parts,caseGroup,'case');
  caseGroup.traverse(obj=>{
    if(!obj.isMesh||obj===glassPanel||glassFrameGroup.children.includes(obj)||pickables.includes(obj))return;
    obj.userData.slot='case';pickables.push(obj);
  });
  for(const [slot,group] of Object.entries(hardware))installs[slot]={pos:group.position.clone(),quat:group.quaternion.clone()};

  const baseInstalls={...installs};
  // The accent is one shared translucent print around a real bladed impeller.
  // Alpha falls off on both sides of the diffuser. No bloom pass or idle animation.
  function makeHalo(){
    const plate=document.createElement('canvas');
    plate.width=plate.height=256;
    const g=plate.getContext('2d');
    const arc=g.createConicGradient(-.7,128,128);
    ['#93faff','#429eff','#856aff','#ff93c4','#8d80ff','#55d9ff','#93faff']
      .forEach((color,i)=>arc.addColorStop(i/6,color));
    g.fillStyle=arc;g.fillRect(0,0,256,256);
    g.globalCompositeOperation='destination-in';
    const alpha=g.createRadialGradient(128,128,0,128,128,128);
    for(const [p,a] of [[0,0],[.18,0],[.23,.55],[.29,.18],[.59,.31],[.82,.64],[.885,1],[.921,1],[.962,.23],[1,0]]){
      alpha.addColorStop(p,'rgba(255,255,255,'+a+')');
    }
    g.fillStyle=alpha;g.fillRect(0,0,256,256);
    g.globalCompositeOperation='source-over';
    g.strokeStyle='#e4fbffb0';g.lineWidth=1.6;
    g.beginPath();g.arc(128,128,115,0,Math.PI*2);g.stroke();
    const tex=new THREE.CanvasTexture(plate);
    tex.encoding=THREE.sRGBEncoding;
    return new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
  }
  const halo=makeHalo();
  const intakeBlade=bladeMat.clone();
  intakeBlade.color.setHex(0x535f70).convertSRGBToLinear();
  const chassisCache=new Map();
  const chassisTrim=graphite.clone();
  chassisTrim.roughness=.47;
  const chassisFrontFinish=matCaseOuter.clone();
  chassisFrontFinish.roughness=.32;
  chassisFrontFinish.metalness=.64;
  let activeChassis=null;
  let showPsuChamber=false;
  let activeGpuSeat=gpuSeat;
  let activeCoolerSeat=new THREE.Vector3(...coolerSeat);

  // Shared finishes for formed aluminium, walnut veneer and a recessed light pipe.
  function finishPrint(w,h,paint,lit=false){
    const sheet=document.createElement('canvas');
    sheet.width=w;sheet.height=h;
    paint(sheet.getContext('2d'),w,h);
    const map=new THREE.CanvasTexture(sheet);
    map.encoding=THREE.sRGBEncoding;map.anisotropy=4;
    return lit?new THREE.MeshBasicMaterial({map,toneMapped:false}):
      makeMat(0xffffff,{map,envMap:reflections.texture,envMapIntensity:.35,metalness:.18,roughness:.48});
  }
  const walnut=finishPrint(256,512,(g,w,h)=>{
    const image=g.createImageData(w,h);
    let seed=217;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const a=x+Math.sin(y*.013+x*.043)*1.6+Math.sin(y*.008-x*.12)*.73;
      const r=Math.hypot((x-140)*.33,(y-205)*.031);
      const n=14*Math.sin(a*.143)+8*Math.cos(a*1.54)+10*Math.sin(r*4+a*.22)+18*(seed/4294967296-.5);
      const i=4*(x+y*w);
      image.data.set([138+n,79+.8*n,43+.61*n,255],i);
    }
    g.putImageData(image,0,0);
  });
  const prismatic=finishPrint(32,256,(g,w,h)=>{
    const fade=g.createLinearGradient(0,0,0,h);
    ['#cd9bff','#8770ff','#6ba5ff','#6dfaff'].forEach((c,i)=>fade.addColorStop(i/3,c));
    g.fillStyle=fade;g.fillRect(0,0,w,h);
  },true);
  const pearl=finishPrint(256,64,(g,w,h)=>{
    const f=g.createLinearGradient(0,0,w,0);
    ['#d3a6ff','#9184ff','#69cdff','#9efffd'].forEach((col,i)=>f.addColorStop(i/3,col));
    g.fillStyle=f;g.fillRect(0,0,w,h);
  },true);
  // A single, mipmapped reflection on the shroud, viewed through the glass.
  const spill=finishPrint(256,64,(g,w,h)=>{
    const f=g.createLinearGradient(0,0,w,0);
    ['#dc91ff','#8672ff','#669fff','#58faff'].forEach((col,i)=>f.addColorStop(i/3,col));
    g.fillStyle=f;g.fillRect(0,0,w,h);
    g.globalCompositeOperation='destination-in';
    const a=g.createLinearGradient(0,0,0,h);
    for(const [t,v] of [[0,0],[.6,.09],[.86,.24],[.95,.49],[1,.85]])a.addColorStop(t,'rgba(255,255,255,'+v+')');
    g.fillStyle=a;g.fillRect(0,0,w,h);
  },true);
  spill.transparent=true;spill.depthWrite=false;spill.blending=THREE.AdditiveBlending;
  const frost=finishPrint(128,256,(g,w,h)=>{
    const f=g.createLinearGradient(w,0,0,h);
    for(const [t,col] of [[0,'#677484'],[.46,'#3b434f'],[.65,'#303641'],[1,'#20242c']])f.addColorStop(t,col);
    g.fillStyle=f;g.fillRect(0,0,w,h);
  });
  const champagne=finish('bezel',0xd6ac78,.68,.33);
  champagne.envMap=reflections.texture;
  function frontSkin(k,front,cy,cz,w,h,style){
    // Local u goes across the face, v goes up. The fans live behind a closed
    // metal carrier with recessed side inlets and cannot break the front silhouette.
    const add=(m,geo,u,v,x)=>k.piece(m,geo,front+x,cy+v,cz-u,0,quarter);
    const inset=style==='wood'?16:10;
    const wide=w-6,tall=h-4;
    add(black,panel(rolledPanel(wide-5,tall-5,inset),7,1),0,0,-18);
    add(chassisFrontFinish,panel(rolledPanel(wide-4,tall-4,inset),5,1.9),0,0,-8);
    const face=(m,pts,z)=>{
      const geo=new THREE.ShapeGeometry(plateOutline(pts));
      geo.computeBoundingBox();
      const {min,max}=geo.boundingBox;
      const uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-min.x)/(max.x-min.x),(uv.getY(i)-min.y)/(max.y-min.y));
      add(m,geo,0,0,z);
    };
    const t=tall/2-5,r=wide/2-5;
    if(style==='wood'){
      const join=-r*.30;
      const strip=join+r;
      add(walnut,new THREE.PlaneGeometry(strip,t*2-9),-r+strip/2,0,-.8);
      for(let u=-r+12;u<join-4;u+=12){
        add(black,new THREE.BoxGeometry(1.7,t*2-10,1.1),u,0,-.8);
        add(champagne,new THREE.BoxGeometry(.8,t*2-10,.6),u+1.3,0,-.77);
      }
      add(champagne,new THREE.BoxGeometry(2.4,t*2-8,1.3),join+1,0,-.5);
      add(black,new THREE.BoxGeometry(5,t*2-8,1),join+4,0,-.82);
      add(lightStrip,new THREE.BoxGeometry(1.6,t*.49,1.4),join+4,t*.54,-.48);
      for(let i=-1;i<=1;i++)k.box(champagne,1,16-4*Math.abs(i),3,front-.61,cy-t+32,cz-r+30+i*6,.42);
    }else if(style==='mini'){
      face(frost,[[-r+8,t],[r-8,t],[r,t-8],[r,-t+8],[r-8,-t],[-r+8,-t],[-r,-t+8],[-r,t-8]],-.84);
      const u=-r+22,v=t-33;
      add(black,new THREE.BoxGeometry(15,2*v+11,1.1),u,0,-.8);
      add(prismatic,new THREE.BoxGeometry(3.2,2*v-14,1),u,0,-.4);
      add(satin,new THREE.TorusGeometry(8,1,6,40),r-27,v,-.15);
      add(matRgbRam,new THREE.TorusGeometry(6.7,.56,6,40),r-27,v,-.11);
      for(let i=0;i<3;i++)k.box(steel,.76,13-i*3,2.6,front-.43,cy-t+24,cz-r+36+i*6,.42);
    }else if(style==='edge'){
      const a=-r*.64,b=r*.46,edge=r*.23;
      const cut=[[a,t],[a,edge],[b,-edge],[b,-t]];
      face(frost,[...cut,[r-6,-t],[r,-t+6],[r,t-6],[r-6,t]],-.86);
      const band=(m,left,right,z)=>{
        const offset=d=>cut.map(([x,y],i)=>[x+d,i===1||i===2?y+d*.58:y]);
        face(m,[...offset(left),...offset(right).reverse()],z);
      };
      band(black,-10,5,-.66);band(prismatic,-6,1,-.38);
      band(matRgbRam,-4.5,-2.5,-.21);
      const reflection=(u,v,len)=>add(spill,new THREE.PlaneGeometry(len,24).rotateZ(-quarter),u+12,v,-.57);
      reflection(a,(t+edge)/2,t-edge);
      reflection(b,-(t+edge)/2,t-edge);
      for(let i=-1;i<=1;i++)k.box(steel,.68,13-Math.abs(i)*3,2.8,front-.6,cy-t+24,cz+r-25+i*5,.4);
    }else{
      add(steel,new THREE.TorusGeometry(8,1.1,6,32),r-26,t-30,-.24);
      for(const v of [t-59,t-81]){
        add(satin,new THREE.BoxGeometry(7.7,15.2,1.2),r-26,v,-.59);
        add(black,new THREE.BoxGeometry(5.5,13,1.3),r-26,v,-.44);
      }
      add(satin,new THREE.BoxGeometry(1.6,t*2-11,1.4),-r+15,0,-.5);
      add(black,new THREE.BoxGeometry(6,t*2-11,1.3),-r+19,0,-.65);
      add(lightStrip,new THREE.BoxGeometry(1.6,22,1.5),-r+19,t-30,-.45);
    }
  }

  const lightStrip=new THREE.MeshBasicMaterial({color:new THREE.Color(0xffb76b).convertSRGBToLinear(),toneMapped:false});
  // A roll-off on the lip catches the studio cards, even when viewed edge-on.
  function rolledPanel(w,h,r){
    const l=-w/2,b=-h/2,t=h/2,x=w/2;
    const s=new THREE.Shape();
    s.moveTo(l+r,b);s.lineTo(x-r,b);s.quadraticCurveTo(x,b,x,b+r);
    s.lineTo(x,t-r);s.quadraticCurveTo(x,t,x-r,t);s.lineTo(l+r,t);s.quadraticCurveTo(l,t,l,t-r);
    s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
    return s;
  }
  function bezel(k,material,w,h,r,depth,x,y,z){
    const face=rolledPanel(w,h,r);
    k.piece(material,new THREE.ExtrudeGeometry(face,{
      depth:depth-2,bevelSize:1,bevelThickness:1,bevelSegments:2,curveSegments:16
    }),x-depth+1,y,z,0,quarter);
  }
  function buildFlatChassis(layout,part) {
    const {desktop,depth,width,height,rear,bottom,sideGlass,cpuContact,gpuStop}=layout;
    const front=depth/2,side=width/2,halfSpan=height/2,base=-side;
    const group=new THREE.Group();
    group.name=part.archetypeName;
    const glass=new THREE.Group();
    glass.name='Removable top panel';
    const cover=new THREE.Group();
    cover.name=desktop?'Side PSU duct':'Lower PSU compartment';
    const shell=meshKit(),panelKit=meshKit(),intakes=meshKit(),lid=meshKit();
    group.add(glass,cover);

    const foot=desktop?2.5:11;
    shell.box(matCaseInner,depth-10,height-10,2,0,0,base+foot+1);
    for(const x of [rear+32,front-32])for(const y of [-halfSpan+27,halfSpan-27]){
      shell.piece(black,new THREE.CylinderGeometry(14,13,foot,24),x,y,base+foot/2,quarter);
    }
    for(const y of [-halfSpan+4,halfSpan-4]){
      for(const z of [base+foot+3,side-3])shell.box(matCaseOuter,depth,8,6,0,y,z);
      for(const x of [rear+5,front-5])shell.box(chassisFrontFinish,10,8,width-foot-6,x,y,foot/2);
    }
    for(const x of [rear+4,front-4])for(const z of [base+foot+3,side-3]){
      shell.box(matCaseOuter,8,height-16,6,x,0,z);
    }
    const trayY=layout.boardCenterY;
    const trayZ=cpuContact-(desktop?21:25);
    const tray=chamferRect(rear+7,trayY-126,rear+262,trayY+126,7);
    slit(tray,rear+31,trayY+10,103,96);
    for(const y of [trayY-87,trayY-20,trayY+65])slit(tray,rear+237,y,14,24);
    shell.piece(matCaseInner,panel(tray,2,0),0,0,trayZ-2);
    for(const x of [rear+17,rear+123,rear+239])for(const y of [trayY-110,trayY,trayY+110]){
      shell.cylinder(nickel,2.1,2, x,y,trayZ+1,16);
    }

    // Stamped rear shield and vertical expansion slots beside the horizontal tray.
    const rearWall=chamferRect(base+foot+4,-halfSpan+8,side-4,halfSpan-8,5);
    // Facing the rear, panel-local X runs along the installed height.
    if(!desktop){
      hole(rearWall,trayZ+81,trayY+47,62);
      for(const r of [29,46,61])shell.piece(chassisTrim,new THREE.TorusGeometry(r,1.3,5,44),rear+1.6,trayY+47,trayZ+81,0,quarter);
      for(const sign of [-1,1])shell.box(chassisTrim,2,3,132,rear+1.55,trayY+47,trayZ+81,sign*.77);
    }
    const ioHeight=desktop?trayZ+23:trayZ+8;
    shell.box(chassisTrim,2,121,desktop?34:14,rear+.85,trayY+48,ioHeight);
    for(let i=0;i<5;i++){
      shell.box(steel,.8,12,7,rear-.16,trayY+85-i*20,ioHeight);
      shell.box(black,.6,9,4,rear-.44,trayY+85-i*20,ioHeight);
    }
    const psuY=desktop?-halfSpan+83:0;
    const psuZ=desktop?base+foot+46:base+61;
    shell.box(chassisTrim,2,144,82,rear+.6,psuY,psuZ);
    shell.box(black,2,39,23,rear+.15,psuY+39,psuZ);
    for(let i=0;i<4;i++){
      slit(rearWall,trayZ+8,trayY-53-i*19,111,12);
    }
    shell.piece(matCaseOuter,panel(rearWall,2.1,0),rear+3.6,0,0,0,-quarter);
    for(let i=0;i<4;i++){
      const y=trayY-47-i*19;
      shell.box(chassisTrim,2,12,109,rear+6,y,trayZ+63);
      for(let j=0;j<8;j++)shell.box(black,1,5,7,rear+7.3,y,trayZ+18+12*j);
    }
    const fanGroup=new THREE.Group();
    fanGroup.name=desktop?'Side intake fans':'Rear exhaust';
    group.add(fanGroup);
    if(desktop){
      bezel(shell,chassisFrontFinish,width-foot-14,height-13,12,7,front-.4,0,foot/2);
      shell.box(black,1.3,146,3,front-.36,halfSpan-103,24);
      shell.piece(satin,new THREE.CylinderGeometry(21,21,5,48),front-1,-halfSpan+77,2,0,0,quarter);
      shell.piece(graphite,new THREE.CylinderGeometry(19,19,3,48),front+1,-halfSpan+77,2,0,0,quarter);
      shell.box(lightStrip,1,1.2,9,front+2.6,-halfSpan+77,14);
      shell.box(matCaseOuter,depth-12,2,width-foot-12,0,halfSpan-3,foot/2);
      shell.box(matCaseOuter,depth-12,2,width-foot-12,0,-halfSpan+3,foot/2);
      addCoolingFan(intakes,120,25,[rear+135,halfSpan-28,0],[-quarter,0,0]);
      // The front drive bracket occupies the space beyond the GPU stop.
      shell.box(matCaseInner,front-gpuStop-6,145,3,(front+gpuStop-6)/2,trayY-54,sideGlass-19);
      panelKit.box(chassisTrim,150,3,59,rear+80,psuY+78,psuZ);
      chassisPane(glass,[depth-14,height-17,2],[0,0,side-1.8],.20);
    }else{
      const fascia=meshKit();
      frontSkin(fascia,front,0,0,height-6,width-foot-5,'wood');
      for(const [material,pieces] of fascia.parts)for(const piece of pieces)shell.piece(material,piece,0,0,foot/2,quarter);
      addCoolingFan(intakes,140,25,[rear+11,trayY+47,trayZ+81],[0,quarter,0],true);
      for(const y of [-halfSpan+3,halfSpan-3]){
        const sill=trayZ+3;
        const span=sill-base-foot;
        (y<0?panelKit:shell).box(matCaseOuter,depth-13,5,span,0,y,base+foot+span/2);
        shell.box(chassisTrim,depth-16,5.5,4,0,y,sill-3);
        shell.box(matCaseOuter,depth-12,6,12,0,y,side-8);
        chassisPane(glass,[depth-19,2.5,side-sill-12],[0,y,(side-12+sill)/2]);
      }
      shell.box(lightStrip,45,2,1.8,front-54,-halfSpan+1,trayZ);
      chassisPane(glass,[depth-16,height-16,3],[0,0,sideGlass+1.5],.22);
    }
    // Power button, front I/O, perimeter fold and captive screws.
    shell.piece(steel,new THREE.CylinderGeometry(6.6,6.6,1.2,32),front-.6,-halfSpan+29,desktop?-6:side-10,0,0,quarter);
    shell.piece(black,new THREE.CylinderGeometry(5.2,5.2,1.8,24),front-.77,-halfSpan+29,desktop?-6:side-10,0,0,quarter);
    for(const y of [halfSpan-45,halfSpan-65]){
      const z=desktop?-13:side-10;
      shell.box(steel,1.3,12,5.7,front-1,y,z);
      shell.box(black,1.1,8.5,3.4,front-.55,y,z);
    }
    for(const x of [rear+16,front-16])for(const y of [-halfSpan+15,halfSpan-15]){
      lid.cylinder(steel,2.2,.9,x,y,side-.65,16);
      lid.box(black,2.4,.5,.1,x,y,side-.17,0,0,.45);
    }
    batchMillimetres(shell,group,'case');
    batchMillimetres(lid,glass,'case');
    batchMillimetres(panelKit,cover,'case');
    batchMillimetres(intakes,fanGroup,'case');
    return {group,glass,cover,layout};
  }

  function buildChassis(layout,part) {
    if(layout.flat)return buildFlatChassis(layout,part);
    const group=new THREE.Group();
    group.name=part.archetypeName;
    const glass=new THREE.Group();
    glass.name='Tempered glass panels';
    const cover=new THREE.Group();
    cover.name=layout.dual?'Rear PSU chamber cover':layout.upperPsu?'Top PSU shroud':'Bottom PSU shroud';
    const frontFans=new THREE.Group();
    frontFans.name='Front intake fans';
    const sideFans=new THREE.Group();
    sideFans.name='Side intake fans';
    const rearFan=new THREE.Group();
    rearFan.name='Rear exhaust fan';
    group.add(glass,cover,frontFans,sideFans,rearFan);

    const count=part.fans??4,lit=Boolean(part.rgb);
    const {dual,upperPsu,depth,width,height,rear,bottom,sideGlass,gpuStop,intakeSideX,cpuContact,psuCoverY}=layout;
    const front=depth/2,top=height/2,side=width/2,farSide=-side, trayZ=cpuContact-27;
    const shell=meshKit(),panelKit=meshKit();
    const footHeight=upperPsu?25:13;
    const frameBottom=bottom+footHeight;
    const frameHeight=top-frameBottom;
    const frameY=(top+frameBottom)/2;
    const caseMetal=matCaseOuter;
    const interior=matCaseInner;

    // Folded roof and base rails follow the measured exterior and leave the fan openings clear.
    for(const z of [farSide+4,side-4]){
      shell.box(caseMetal,depth,10,8,0,top-5,z);
      shell.box(caseMetal,depth,10,8,0,frameBottom+5,z);
    }
    for(const x of [rear+5,front-5]){
      shell.box(caseMetal,10,10,width-16,x,top-5,0);
      shell.box(caseMetal,10,10,width-16,x,frameBottom+5,0);
    }
    const roof=chamferRect(rear+8,-side+8,front-8,side-8,9);
    // Smooth inset lid with a narrow shadow gap instead of long parallel louvers.
    shell.piece(caseMetal,panel(roof,2.4,0),0,top-3.1,0,-quarter);
    const lid=rolledPanel(depth-93,width-56,11);
    shell.piece(chassisTrim,panel(lid,.65,0),-20,top-.62,0,-quarter);
    shell.piece(caseMetal,panel(rolledPanel(depth-99,width-62,9),.7,0),-20,top-.5,0,-quarter);
    const floor=chamferRect(rear+8,-side+8,front-8,side-8,8);

    shell.piece(interior,panel(floor,2.4,0),0,frameBottom+3,0,-quarter);
    for(const x of [rear+35,front-35])for(const z of [farSide+27,side-27]){
      shell.piece(black,new THREE.CylinderGeometry(16,14,footHeight,32),x,bottom+footHeight/2,z);
      shell.piece(chassisTrim,new THREE.CylinderGeometry(15.8,15.8,1.2,32),x,frameBottom-1,z);
    }

    // Rear I/O, punched PCIe rails and cable pass-through sit on the board tray.
    for(const z of [farSide+3.5,side-3.5])shell.box(caseMetal,6,frameHeight-20,7,rear+3,frameY,z);
    const size=layout.compact?80:120;
    const exhaustY=(upperPsu?psuCoverY:top)-size/2-12;
    const exhaustZ=Math.max(trayZ+size/2+6,farSide+size/2+6);
    const rearPanel=chamferRect(-side+7,frameBottom+10,side-7,top-10,3);
    if(count){
      hole(rearPanel,-exhaustZ,exhaustY,size*.445);
      for(const ratio of [.19,.32,.44]){
        shell.piece(chassisTrim,new THREE.TorusGeometry(size*ratio,1.3,5,44),rear+1.6,exhaustY,exhaustZ,0,quarter);
      }
      for(const sign of [-1,1])shell.box(chassisTrim,2,3.8,size*.95,rear+1.55,exhaustY,exhaustZ,sign*.77);
    }
    shell.piece(interior,panel(rearPanel,4,0),rear+1.4,0,0,0,quarter);
    const rearIoZ=exhaustZ-size/2-20;
    if(rearIoZ-17>farSide+3){
      shell.box(chassisTrim,1,132,34,rear+.85,exhaustY-9,rearIoZ);
      for(let i=0;i<4;i++)for(const dz of [-7,7]){
        shell.box(steel,.6,12,6,rear+.43,exhaustY+41-21*i,rearIoZ+dz);
        shell.box(black,.5,9,3.7,rear+.19,exhaustY+41-21*i,rearIoZ+dz);
      }
      for(const dz of [-10,0,10])shell.piece(satin,new THREE.CylinderGeometry(3,3,1,16),rear+.55,exhaustY-57,rearIoZ+dz,0,0,quarter);
    }
    const trayEnd=dual?intakeSideX-61:gpuStop-9;
    const tray=chamferRect(rear+9,frameBottom+8,trayEnd,top-8,7);
    slit(tray,rear+36,top-166,99,104);
    for(const y of [frameBottom+26,frameBottom+101,top-124])slit(tray,trayEnd-23,y,13,43);
    shell.piece(interior,panel(tray,2.1,0),0,0,trayZ-2.1);
    for(const x of [rear+18,rear+118,rear+236]){
      for(const y of [top-28,top-144,top-251])shell.piece(steel,new THREE.CylinderGeometry(2.1,2.1,2.8,16),x,y,trayZ+1.2,quarter);
    }
    const slots=layout.compact?2:dual||upperPsu||part.supportsAtx?7:4;
    for(let i=0;i<slots;i++){
      const y=(upperPsu?psuCoverY:top)-192-i*20.3;
      if(y<frameBottom+12)break;
      shell.box(chassisTrim,2.8,15,110,rear+1.55,y,trayZ+61);
      for(let vent=0;vent<8;vent++)shell.box(black,1.5,4,8,rear+.81,y,trayZ+16+vent*12);
    }
    const rearFans=meshKit();
    if(count){
      addCoolingFan(rearFans,size,24,[rear+9,exhaustY,exhaustZ],[0,quarter,0],lit);
    }
    const frontCount=Math.max(0,Math.min(count-1,upperPsu||layout.compact?2:3));
    const bottomCount=Math.max(0,count-frontCount-1);
    for(let i=0;i<bottomCount;i++){
      const size=upperPsu?140:120;
      const x=(i-(bottomCount-1)/2)*(size+3);
      const y=dual||upperPsu?frameBottom+6:psuCoverY+1;
      addCoolingFan(rearFans,size,24,[x,y,side-size/2-15],[-quarter,0,0],lit);
    }
    batchMillimetres(rearFans,rearFan,'case');

    if(dual){
      // The glass corner stays open, with the steel spine behind the side intake.
      chassisPane(glass,[depth-12,frameHeight-15,3],[2,frameY,sideGlass+1.5]);
      chassisPane(glass,[3,frameHeight-15,width-7],[front-2.5,frameY,2.5]);
      shell.box(caseMetal,3.5,frameHeight-13,12,front-15,frameY,farSide+6);
      shell.box(chassisTrim,depth-15,5,5,0,top-10,side-6.5);
      shell.box(chassisTrim,depth-15,5,5,0,frameBottom+9,side-6.5);
      shell.box(pearl,depth-26,3.2,1.5,0,frameBottom+10,sideGlass-1);
      shell.piece(spill,new THREE.PlaneGeometry(depth-26,65),0,frameBottom+6,sideGlass-35,-quarter);
      shell.box(prismatic,1.6,3.2,width-24,front-4,frameBottom+10,0);
      const intakes=meshKit();
      for(let i=0;i<frontCount;i++)addCoolingFan(intakes,120,25,[intakeSideX,frameY+(i-(frontCount-1)/2)*123,trayZ-5],[0,0,0],lit);
      batchMillimetres(intakes,sideFans,'case');
      shell.box(chassisTrim,4,frameHeight-19,15,intakeSideX-64,frameY,trayZ+7);
      shell.box(chassisTrim,4,frameHeight-19,15,intakeSideX+64,frameY,trayZ+7);
      const rearCover=chamferRect(rear+5,frameBottom+5,front-5,top-5,8);
      panelKit.piece(caseMetal,panel(rearCover,2.2,.36),0,0,farSide+.56);
    }else{
      const intakes=meshKit();
      const fanSize=upperPsu?180:layout.compact?100:120;
      for(let i=0;i<frontCount;i++){
        const y=frameY+(i-(frontCount-1)/2)*(fanSize+4);
        const fanDepth=upperPsu?38:25;
        const start=Math.min(front-fanDepth-20,Math.max(front-fanDepth-31,gpuStop));
        addCoolingFan(intakes,fanSize,fanDepth,[start,y,0],[0,quarter,0],lit);
      }
      const style=layout.compact?'mini':part.glass===false?'office':upperPsu||part.caseLayout==='mid-tower'?'wood':'edge';
      frontSkin(shell,front,frameY,0,width-2,frameHeight-13,style);
      for(const sign of [-1,1]){
        shell.box(chassisTrim,7,frameHeight-16,6,front-22,frameY,sign*(side-4));
        shell.box(satin,1.3,frameHeight-19,2,front-18,frameY,sign*(side-1.9));
      }
      batchMillimetres(intakes,frontFans,'case');
      const lowerEdge=upperPsu?frameBottom+9:psuCoverY+4;
      const upperEdge=upperPsu?psuCoverY-4:top-7;
      if(part.glass===false){
        const lid=meshKit();
        lid.box(caseMetal,depth-26,upperEdge-lowerEdge,2,-3,(upperEdge+lowerEdge)/2,sideGlass+1.4);
        batchMillimetres(lid,glass,'case');
      }else chassisPane(glass,[depth-25,upperEdge-lowerEdge,3],[-3,(upperEdge+lowerEdge)/2,sideGlass+1.5]);
      shell.box(caseMetal,depth-7,frameHeight-10,2.6,0,frameY,farSide+1.8);
      for(const x of [rear+8,front-13])shell.box(caseMetal,8,frameHeight-8,5,x,frameY,side-4);
      const tunnelLength=gpuStop-rear-7;
      const tunnelX=(rear+7+gpuStop)/2;
      const tunnel=chamferRect(rear+7,farSide+8,gpuStop,side-8,8);

      panelKit.piece(caseMetal,panel(tunnel,2.2,0),0,psuCoverY-2.2,0,-quarter);
      const coverEdge=upperPsu?top-8:frameBottom+4;
      const coverY=(psuCoverY+coverEdge)/2;
      panelKit.box(caseMetal,tunnelLength,Math.abs(psuCoverY-coverEdge)-.6,3.1,tunnelX,coverY,side-5.5);
      // Recessed trims and vent impressions are batched with the removable shroud.
      if(lit){
        const y=psuCoverY+(upperPsu?-1:1);
        const size=tunnelLength-12;
        panelKit.box(black,size+2,6,5,tunnelX,y,side-6);
        panelKit.box(pearl,size,2.7,1,tunnelX,y,side-3.2);
        panelKit.piece(spill,new THREE.PlaneGeometry(size,52),tunnelX,y+2,side-32,-quarter);
      }
      const skin=side-3.82;
      for(let i=0;i<13;i++)panelKit.box(black,3.6,30,.4,gpuStop-32-i*7.5,coverY,skin,0,0,-.42);
      panelKit.box(chassisTrim,96,36,.65,rear+78,coverY,skin);
      panelKit.box(black,91,31,.65,rear+78,coverY,skin+.4);
      for(let i=0;i<3;i++)panelKit.box(steel,3.2,15-i*3,.5,rear+49+7*i,coverY,skin+.8,0,0,-.42);
      shell.box(warmIndicator,2.1,19,1.3,front-3,top-40,side-.5);
    }
    // Front-panel I/O remains readable from the same camera in both layouts.
    const ioX=front-17,ioZ=dual?farSide+26:side-25;
    shell.piece(gpuTrim,panel(chamferRect(-8,-8,8,8,2.5),1.1,0),ioX,top-1.3,ioZ,-quarter);
    shell.piece(black,new THREE.CylinderGeometry(4.4,4.4,.59,24),ioX,top-.32,ioZ);
    for(const shift of [21,35])shell.box(black,9.2,.75,5.4,ioX-shift,top-.4,ioZ);
    shell.box(warmIndicator,4.4,.34,1.2,ioX-49,top-.21,ioZ);
    batchMillimetres(shell,group,'case');
    batchMillimetres(panelKit,cover,'case');
    return {group,glass,cover,layout,frontFans};
  }

  function releaseMeshes(group){
    group.traverse(object=>{
      if(!object.geometry)return;
      object.geometry.dispose();
      const index=pickables.indexOf(object);
      if(index!==-1)pickables.splice(index,1);
      const list=partMeshes[object.userData.slot];
      if(list?.includes(object))list.splice(list.indexOf(object),1);
    });
    group.clear();
  }
  function selectChassis(part) {
    const layout=window.measureCaseLayout?.(part);
    let next=null;
    if(layout){
      const key=`${part.id||''}:${part.fans}:${part.rgb}:${part.caseLayout}:${layout.depth}:${layout.width}:${layout.height}:${layout.gpuStop}:${layout.cpuContact}`;
      next=chassisCache.get(key);
      if(!next){
        next=buildChassis(layout,part);
        chassisCache.set(key,next);
        if(chassisCache.size>2){
          const oldest=chassisCache.keys().next().value;
          releaseMeshes(chassisCache.get(oldest).group);
          chassisCache.delete(oldest);
        }
      }
    }
    const shell=next?.group||caseGroup;
    if(hardware.case!==shell){
      pcRoot.remove(hardware.case);
      pcRoot.add(shell);
      hardware.case=shell;
      showPsuChamber=false;
    }
    activeChassis=next;
    pcRoot.rotation.x=layout?.flat?-quarter:0;
  }

  function assemblyFloorY(){
    const layout=activeChassis?.layout;
    if(!layout)return -1.62;
    return (layout.flat?-layout.width/2:layout.bottom)*sceneMm;
  }

  function placeFans(parts,layout,inspect=false){
    if(!parts.fans)return;
    const {count,rgb}=parts.fans;
    const seats=[];
    const roof=!layout?.upperPsu&&!parts.cooler?.radiator;
    const z=layout?layout.sideGlass-70:0;
    const n=Math.floor(((layout?.depth||420)-55)/121);
    for(const top of [true,false]){
      if(top?!roof:layout?.flat||layout?.upperPsu||parts.case?.fans>4||parts.gpu?.vertical)continue;
      const y=top?(layout?.roofMount??202)-1:layout?.dual?layout.bottom+20:layout?.psuCoverY??-102;
      if(!top&&parts.gpu&&y+26>activeGpuSeat.slotY/sceneMm-(parts.gpu.thicknessMm||42))continue;
      const row=Math.min(n,count-seats.length);
      for(let i=0;i<row;i++)seats.push([(i-(row-1)/2)*121-9,y,z,top?quarter:-quarter]);
    }
    const group=hardware.fans;
    if(inspect){
      seats.length=0;
      for(let i=0;i<count;i++)seats.push([(i%3)*124,-Math.floor(i/3)*124,0,0]);
    }else group.userData.shown=seats.length;
    const center=seats[0]?.slice(0,3)||[0,0,0];
    group.position.fromArray(center).multiplyScalar(sceneMm);
    updateKit('fans',JSON.stringify([seats,rgb]),k=>{
      for(const [x,y,z,turn] of seats)addCoolingFan(k,120,24,[x-center[0],y-center[1],z-center[2]],[turn,0,0],!!rgb);
      if(!seats.length)addCoolingFan(k,120,24,[0,0,0],[0,0,0],!!rgb);
      scaleCoolingKit(k);
    });
  }

  function positionChassisHardware(parts) {
    const boardOrigin=baseInstalls.mb.pos;
    const boardHeight=parts.mb?.boardHeightMm||({'Standard-ATX':305,'E-ATX':305,'Mini-ITX':170}[parts.mb?.form]||244);
    const boardWidth=parts.mb?.boardWidthMm||({'Mini-ITX':170,'E-ATX':330}[parts.mb?.form]||244);
    const scaleX=boardWidth*sceneMm/1.81,scaleY=boardHeight*sceneMm/1.94;
    const board=hardware.mb;
    const psu=hardware.psu;
    activeGpuSeat=gpuSeat;
    if(!activeChassis){
      for(const slot of ['mb','cpu','ssd','ram','cooler','psu']){
        hardware[slot].position.copy(baseInstalls[slot].pos);
        hardware[slot].quaternion.copy(baseInstalls[slot].quat);
      }
      board.scale.set(scaleX,scaleY,1);
      psu.scale.setScalar(1);
      harnessGroup.position.set(0,0,0);
    }else{
      const {layout}=activeChassis;
      const boardY=layout.flat?layout.boardCenterY*sceneMm:
        (layout.roofMount-(layout.compact?23:34)-boardHeight/2)*sceneMm;
      const boardZ=layout.cpuContact*sceneMm-(coolerSeat[2]-boardOrigin.z);
      const boardX=(layout.rear+12+boardWidth/2)*sceneMm;
      board.scale.set(scaleX,scaleY,1);
      for(const slot of ['mb','cpu','ssd','ram','cooler']){
        const initial=baseInstalls[slot];
        const delta=initial.pos.clone().sub(boardOrigin);
        hardware[slot].position.set(boardX+delta.x*scaleX,boardY+delta.y*scaleY,boardZ+delta.z);
        hardware[slot].quaternion.copy(initial.quat);
      }
      if(layout.desktop){
        // Preserve the PCIe seating plane while compressing the stylized PCB depth.
        board.scale.z=.65;
        board.position.z+=(gpuSeat.slotZ-boardOrigin.z)*(1-board.scale.z);
      }
      const psuDepth=parts.psu?.psuDepthMm||140;
      const psuWidth=parts.psu?.psuWidthMm||150;
      const psuHeight=parts.psu?.psuHeightMm||86;
      psu.position.set((layout.rear+12+psuDepth/2)*sceneMm,
        (layout.upperPsu?layout.height/2-12-psuHeight/2:
          layout.bottom+(layout.dual?26+psuWidth/2:18+psuHeight/2))*sceneMm,
        (layout.dual?-layout.width/2+8+psuHeight/2:0)*sceneMm);
      psu.rotation.set(layout.dual?-quarter:0,0,0);
      if(layout.flat){
        psu.position.y=(layout.desktop?layout.bottom+83:0)*sceneMm;
        psu.position.z=(-layout.width/2+(layout.desktop?5:18)+psuHeight/2)*sceneMm;
        psu.rotation.x=quarter;
      }
      harnessGroup.position.copy(board.position).sub(boardOrigin);
      activeGpuSeat={
        rearX:layout.gpuRear*sceneMm,
        slotY:boardY+(gpuSeat.slotY-boardOrigin.y)*scaleY,
        slotZ:boardZ+gpuSeat.slotZ-boardOrigin.z
      };
    }
    // Locate devices relative to the socket centers, including on the short PCB.
    const memory=hardware.ram;
    const memoryHeight=(parts.ram?.heightMm||34)*sceneMm;
    memory.scale.set(1,memoryHeight/.303,scaleX);
    memory.position.set(board.position.x+.349*scaleX,board.position.y+.39*scaleY,board.position.z+.065+memoryHeight/2);
    for(const slot of ['ssd','ssd2']){
      const drive=hardware[slot],which=slot==='ssd2'&&parts.ssd?1:0;
      const [x,y]=m2Seats[which];
      const behind=parts.mb?.form==='Mini-ITX'&&which===1;
      drive.scale.set(scaleX,1,1);
      drive.rotation.set(0,behind?Math.PI:0,0);
      drive.position.set(board.position.x+x*scaleX,board.position.y+y*scaleY,board.position.z+(behind?-.061:.06));
    }
    const layout=activeChassis?.layout;
    placeFans(parts,layout);
    if(parts.ssd2?.iface==='SATA'){
      const drive=hardware.ssd2;
      drive.scale.setScalar(1);drive.rotation.set(0,0,0);
      drive.position.set((layout?layout.depth/2-127:85)*sceneMm,(layout?layout.bottom+86:-115)*sceneMm,
        layout?(layout.flat?-layout.width/2+40:layout.cpuContact-42)*sceneMm:-.63);
      if(layout?.flat)drive.position.y=(layout.desktop?-135:0)*sceneMm;
    }
    psu.scale.set((parts.psu?.psuDepthMm||140)*sceneMm/1.02,(parts.psu?.psuHeightMm||86)*sceneMm/.564,(parts.psu?.psuWidthMm||150)*sceneMm/1.10);
    activeCoolerSeat=hardware.cooler.position.clone();
    mountRadiator(parts.cooler);
    positionGpu();
    for(const [slot,group] of Object.entries(hardware)){
      installs[slot]={pos:group.position.clone(),quat:group.quaternion.clone(),scale:group.scale.clone()};
    }
  }

  if(!embedded&&!chassisDemo&&!gpuPreview)rebuildGpuGeometry(false);
  let detailView = !embedded&&!assemblyBuilder;
  const photoViews = {
    hero: {yaw:-.48,pitch:.24,radius:3.72},
    fans: {yaw:0,pitch:.015,radius:3.73},
    back: {yaw:Math.PI-.29,pitch:.2,radius:3.86},
    ports: {yaw:-1.30,pitch:.16,radius:3.48}
  };
  // Fit volumes live in chassis coordinates. Project just their outer silhouette
  // so glass and coincident surfaces never compete with the indicator for depth.
  const markers={gpu:[],cooler:[]};
  const gpuPinAnchor=new THREE.Vector3(),collisionAnchor=new THREE.Vector3();
  let gpuFit={},gpuConflictAxis=null,coolingFit=null;
  function fitVolume(center,size,corner,vertical='y'){
    const [w,h,d]=size.map(n=>n/2);
    const points=[];
    for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1]){
      points.push(new THREE.Vector3(a*(w-corner),b*h,c*d).add(center));
      points.push(new THREE.Vector3(a*w,b*(vertical==='z'?h-corner:h),c*(vertical==='z'?d:d-corner)).add(center));
    }
    return points;
  }
  function markFit(slot,points,axis,limit,direction){
    // Project the whole part and the slice beyond the measured mounting plane.
    const tip=points.map(point=>{
      const p=point.clone();
      if((p[axis]-limit)*direction<0)p[axis]=limit;
      return p;
    });
    markers[slot].push({points,tip});
  }
  function positionGpuFit(part,pcCase){
    markers.gpu.length=0;
    gpuFit=window.measureGpuFit?.(part,pcCase)??{};
    gpuConflictAxis=null;
    if(!measuredGpu||!part)return;
    if(part.vertical){
      const center=gpuGrp.position,limit=activeGpuSeat.rearX+pcCase.maxGpuMm*sceneMm;
      if(gpuFit.length?.gapMm<0){
        gpuConflictAxis='length';
        gpuPinAnchor.copy(center);gpuPinAnchor.x=limit;
        markFit('gpu',fitVolume(center,[gpuLength,gpuHeight,measuredGpu.depth*sceneMm],7*sceneMm),'x',limit,1);
      }
      return;
    }
    const thickness=measuredGpu.depth*sceneMm;
    const top=activeGpuSeat.slotY+5*sceneMm;
    const center=new THREE.Vector3(activeGpuSeat.rearX+gpuLength/2,top-thickness/2,activeGpuSeat.slotZ+gpuHeight/2);
    const points=fitVolume(center,[gpuLength,thickness,gpuHeight],7*sceneMm);
    for(const [axis,coord,origin,sign] of [
      ['length','x',activeGpuSeat.rearX,1],['thickness','y',top,-1],['height','z',activeGpuSeat.slotZ,1]
    ]){
      const fit=gpuFit[axis];
      if(!fit||fit.gapMm>=0)continue;
      const limit=origin+sign*fit.limitMm*sceneMm;
      markFit('gpu',points,coord,limit,sign);
      if(gpuConflictAxis)continue;
      gpuConflictAxis=axis;
      gpuPinAnchor.copy(center);
      gpuPinAnchor.y=top;
      gpuPinAnchor[coord]=limit-sign*fit.gapMm*sceneMm/2;
    }
  }

  const compactPanel=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({
    color:0x849ca9,transparent:true,opacity:.18,depthWrite:false
  }));
  compactPanel.name='Compact cooler cover';
  compactPanel.visible=false;
  compactPanel.add(new THREE.LineSegments(new THREE.EdgesGeometry(compactPanel.geometry),
    new THREE.LineBasicMaterial({color:0x778d9b,transparent:true,opacity:.65})));
  pcRoot.add(compactPanel);

  function positionCoolingFit(pcCase){
    markers.cooler.length=0;
    coolingFit=coolingCheck(selectedCooler,pcCase)??null;
    const air=coolingFit?.kind==='air_height';
    const panelZ=air?activeCoolerSeat.z+coolingFit.limitMm*coolerMm:.705;
    glassPanel.position.z=panelZ+.015;
    glassFrameGroup.position.z=panelZ-.705;
    if(air&&coolerPreview?.compact){
      compactPanel.position.set(coolerSeat[0],coolerSeat[1],panelZ+.006);
      compactPanel.scale.set(1.13,1.24,.012);
    }
    if(coolingFit?.level!=='conflict')return;
    if(air){
      const {dualTower,heightMm,depthMm=dualTower?129:97,widthMm=dualTower?138:127}=selectedCooler;
      // The fins start above the contact plate. Keep the CPU socket out of the halo.
      const base=heightMm<60?5:31;
      const center=activeCoolerSeat.clone();
      center.z+=(heightMm+base)*coolerMm/2;
      const points=fitVolume(center,[depthMm,widthMm,heightMm-base].map(x=>x*coolerMm),4*coolerMm,'z');
      markFit('cooler',points,'z',panelZ,1);
      collisionAnchor.copy(center);
      collisionAnchor.y+=widthMm*coolerMm*.5;
      collisionAnchor.z=activeCoolerSeat.z+heightMm*coolerMm;
    }else{
      const radiator=selectedCooler.radiator;
      const stack=(radiator.thicknessMm+radiator.fanThicknessMm)*coolerMm;
      const center=radiatorSeat.clone();
      center.y-=stack/2;
      const points=fitVolume(center,[radiator.lengthMm*coolerMm,stack,radiator.widthMm*coolerMm],3*coolerMm);
      const limit=coolingFit.kind==='radiator_mount'?0:coolingFit.limitMm*coolerMm;
      markFit('cooler',points,'y',center.y+stack/2-limit,-1);
      collisionAnchor.copy(center);
      collisionAnchor.y+=stack/2;
    }
  }

  // A small 2D layer is allocated only for a conflict. Its pixel ratio follows
  // the renderer, and the same paths serve as pointer targets through the glass.
  let glow=null,ctx=null;
  const hitPaths=new Map(),projection=new THREE.Matrix4();
  function silhouette(points,w,h){
    const projected=points.map(p=>p.clone().applyMatrix4(projection));
    if(projected.some(p=>p.z>1||p.z< -1))return null;
    projected.sort((a,b)=>a.x-b.x||a.y-b.y);
    const hull=[];
    function append(point,start){
      while(hull.length>=start+2){
        const a=hull[hull.length-2],b=hull[hull.length-1];
        if((b.x-a.x)*(point.y-a.y)>(b.y-a.y)*(point.x-a.x))break;
        hull.pop();
      }
      hull.push(point);
    }
    for(const point of projected)append(point,0);
    hull.pop();
    const start=hull.length;
    for(let i=projected.length-1;i>=0;i--)append(projected[i],start);
    const path=new Path2D();
    let top=h,bottom=0;
    for(const p of hull){
      const y=(1-p.y)*h/2;
      path.lineTo((1+p.x)*w/2,y);
      top=Math.min(y,top);
      bottom=Math.max(y,bottom);
    }
    path.closePath();
    return {path,top,bottom};
  }
  function paintFit(){
    hitPaths.clear();
    const slots=['gpu','cooler'].filter(slot=>markers[slot].length&&hardware[slot].visible);
    if(slots.length===2&&state.selected==='gpu')slots.reverse();
    if(detailView||installation||!slotPresent('case')||!slots.length){
      if(glow)glow.style.display='none';
      return;
    }
    if(!glow){
      glow=document.createElement('canvas');
      glow.setAttribute('aria-hidden','true');
      glow.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      if(getComputedStyle(stageBox).position==='static')stageBox.style.position='relative';
      canvas.after(glow);
      ctx=glow.getContext('2d');
    }
    glow.style.display='block';
    const w=stageBox.clientWidth,h=stageBox.clientHeight;
    if(!w||!h)return;
    if(glow.width!==canvas.width||glow.height!==canvas.height){
      glow.width=canvas.width;glow.height=canvas.height;
    }
    ctx.setTransform(glow.width/w,0,0,glow.height/h,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.lineJoin='round';
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(pcRoot.matrixWorld);
    for(const slot of slots){
      const shape=silhouette(markers[slot][0].points,w,h);
      if(!shape)continue;
      hitPaths.set(slot,shape);
      const {path}=shape;
      ctx.save();
      if(slots.length>1&&slots.includes(state.selected)&&slot!==state.selected)ctx.globalAlpha=.6;
      const tip=new Path2D();
      for(const volume of markers[slot]){
        const slice=silhouette(volume.tip,w,h);
        if(slice)tip.addPath(slice.path);
      }
      ctx.save();
      ctx.clip(path);
      ctx.fillStyle='rgba(255,60,37,.065)';
      ctx.fill(path);
      ctx.fillStyle='rgba(255,53,24,.34)';
      ctx.fill(tip);
      ctx.restore();
      // Feathered strokes keep the halo local, with no full-frame blur pass.
      for(const [width,alpha] of [[19,.045],[13,.08],[8,.16],[5,.32],[2.6,.94]]){
        ctx.strokeStyle='rgba(255,58,27,'+alpha+')';
        ctx.lineWidth=width;
        ctx.stroke(path);
      }
      ctx.strokeStyle='#ffdbab';
      ctx.lineWidth=1.1;
      ctx.stroke(path);
      ctx.restore();
    }
  }
  function fitAt(x,y){
    if(!hitPaths.size)return null;
    ctx.save();
    ctx.resetTransform();
    ctx.lineWidth=12;
    const slot=[...hitPaths].reverse().find(([, {path}])=>ctx.isPointInPath(path,x,y)||ctx.isPointInStroke(path,x,y))?.[0];
    ctx.restore();
    return slot;
  }
  const fitPopup=document.createElement('div');
  fitPopup.hidden=true;
  fitPopup.setAttribute('role','dialog');
  fitPopup.setAttribute('aria-label','Проверка габаритов');
  fitPopup.className='pc-fit-popup';
  fitPopup.style.cssText='position:absolute;z-index:4;box-sizing:border-box;width:min(286px,calc(100% - 16px));max-height:calc(100% - 16px);overflow:auto;padding:14px 40px 14px 16px;background:white;color:#373430;font:13px/1.45 Arial,sans-serif;border:1px solid #e6dfda;box-shadow:0 6px 24px #15110f38;border-radius:12px';
  const closeFit=document.createElement('button');
  closeFit.type='button';
  closeFit.textContent='×';
  closeFit.setAttribute('aria-label','Закрыть подсказку');
  closeFit.style.cssText='position:absolute;top:0;right:0;width:40px;height:40px;border:none;cursor:pointer;background:transparent;color:#554f48;font:22px Arial';
  const fitHeading=document.createElement('strong'),fitText=document.createElement('div');
  fitHeading.style.cssText='display:block;color:#a42e20;font-size:15px;line-height:1.25;margin-bottom:6px';
  fitPopup.append(closeFit,fitHeading,fitText);
  if(embedded&&options.onSelect){
    const more=document.createElement('button');
    more.type='button';
    more.textContent='Разобрать';
    more.style.cssText='display:block;margin-top:8px;padding:7px 12px;border:0;border-radius:7px;background:#fc8507;color:#241e19;font:600 13px Arial;cursor:pointer';
    more.onclick=()=>{dismissFit();options.onSelect(fitPopup.dataset.slot);};
    fitPopup.append(more);
  }
  stageBox.append(fitPopup);
  let returnFocus=null;
  function dismissFit(){
    if(fitPopup.hidden)return;
    const restore=fitPopup.contains(document.activeElement);
    fitPopup.hidden=true;
    if(restore)returnFocus?.focus({preventScroll:true});
  }
  closeFit.onclick=dismissFit;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!fitPopup.hidden){e.stopPropagation();dismissFit();}
  },true);
  document.addEventListener('pointerdown',e=>{if(!fitPopup.contains(e.target))dismissFit();});
  function explainFit(slot,x){
    if(!hitPaths.has(slot))return;
    fitPopup.dataset.slot=slot;
    if(slot==='gpu'){
      const names={length:'Длина',height:'Высота',thickness:'Толщина'};
      const blocked=Object.entries(gpuFit).filter(([,fit])=>fit?.gapMm<0);
      fitHeading.textContent=blocked.length===1?`Не хватает ${formatGpuMm(-blocked[0][1].gapMm)} мм`:'Видеокарта не помещается';
      fitText.textContent=blocked.map(([key,fit])=>blocked.length>1?
        `${names[key]} — ${formatGpuMm(fit.partMm)} мм при лимите ${formatGpuMm(fit.limitMm)} мм. Не хватает ${formatGpuMm(-fit.gapMm)} мм.`:
        `${names[key]} видеокарты — ${formatGpuMm(fit.partMm)} мм. В этом корпусе допустимо до ${formatGpuMm(fit.limitMm)} мм.`
      ).join(' ')||PART_INFO.conflict.gpu.sub;
    }else{
      fitHeading.textContent=selectedCooler.radiator?'Радиатор не помещается':'Кулер не помещается';
      if(coolingFit.kind==='radiator_mount')fitHeading.textContent='Нет крепления для радиатора';
      fitText.textContent=coolingFit.title;
    }
    fitText.textContent=fitText.textContent.replace(/(\d) мм/g,'$1\u00a0мм');
    fitPopup.hidden=false;
    const w=stageBox.clientWidth,h=stageBox.clientHeight;
    const pw=fitPopup.offsetWidth,ph=fitPopup.offsetHeight;
    fitPopup.style.left=THREE.MathUtils.clamp(x-pw/2,8,w-pw-8)+'px';
    const {top,bottom}=hitPaths.get(slot);
    const above=top>h-bottom;
    const ideal=above?top-ph-12:bottom+12;
    fitPopup.style.top=THREE.MathUtils.clamp(ideal,8,h-ph-8)+'px';
    returnFocus=document.activeElement;
    if(returnFocus?.id==='model-pin')closeFit.focus({preventScroll:true});
  }
  if(!embedded){
    const pin=document.getElementById('model-pin');
    pin.onclick=()=>explainFit(state.selected,pin.offsetLeft+pin.offsetWidth/2);
  }

  // A soft contact shadow holds the product on the sweep, even on low-DPI displays.
  const shadowImage=document.createElement('canvas');
  shadowImage.width=256; shadowImage.height=128;
  const pen=shadowImage.getContext('2d');
  pen.scale(2,1);
  const shade=pen.createRadialGradient(64,64,3,64,64,64);
  shade.addColorStop(0,'rgba(22,20,29,.42)');shade.addColorStop(.55,'rgba(22,20,29,.17)');shade.addColorStop(1,'rgba(30,26,22,0)');
  pen.fillStyle=shade;pen.fillRect(0,0,128,128);
  const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(3.1,1.05),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowImage),transparent:true,depthWrite:false}));
  contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=-.539;
  scene.add(contactShadow);
  function groundShadow(){
    const layout=activeChassis?.layout;
    contactShadow.visible=slotPresent('case')&&!coolerPreview?.compact;
    contactShadow.position.y=assemblyFloorY()+.002;
    const length=layout?layout.depth*sceneMm:2.9;
    const width=layout?(layout.flat?layout.height:layout.width)*sceneMm:1.5;
    contactShadow.scale.set(length*.54,width*1.8,1);
  }

  let photoPreset='hero';
  const assemblyChips=document.getElementById('cam-pills');
  const photoChips=document.getElementById('photo-pills');
  function setPose(p,immediate=false) {
    dismissFit();
    camState.tYaw = camState.yaw+Math.atan2(Math.sin(p.yaw-camState.yaw),Math.cos(p.yaw-camState.yaw));
    camState.tPitch=p.pitch;
    camState.tRadius=p.radius;
    camState.tTarget.fromArray(p.target||[0,0,0]);
    if(immediate) {
      camState.yaw=camState.tYaw;camState.pitch=p.pitch;camState.radius=p.radius;target.copy(camState.tTarget);
    }
  }
  const partViews={
    case:{name:'Корпус',spec:'Mid-Tower',hero:['Общий вид',.58,.28],fans:['Фасад',1.57,.05],back:['Сзади',-1.59,.14],ports:['Разъёмы',1.18,.17]},
    mb:{name:'Материнская плата',spec:'LGA 1700 / DDR5',hero:['Общий вид',-.34,.20],fans:['Сокет и слоты',0,.01],back:['С обратной стороны',Math.PI,.07],ports:['Разъёмы',-1.12,.23]},
    cpu:{name:'Процессор',spec:'LGA 1700',hero:['Общий вид',-.35,.27],fans:['Крышка',0,.01],back:['Контакты',Math.PI,0]},
    cooler:{name:'Башенный кулер',spec:'155 мм / 4 тепловые трубки',hero:['Общий вид',.65,.30],fans:['Вентилятор',.02,.01],back:['Радиатор',2.40,.12],ports:['Основание',.52,-.93]},
    ram:{name:'Оперативная память',spec:'DDR5 / 2 × 16 ГБ',hero:['Общий вид',-.48,.44],fans:['Радиаторы',.18,.10],back:['С обратной стороны',2.94,.18],ports:['Контакты',-.19,-.72]},
    ssd2:{name:'Второй диск',hero:['Общий вид',-.34,.37],fans:['Сверху',0,.01],back:['С обратной стороны',Math.PI,.19]},
    fans:{name:'Вентиляторы',hero:['Общий вид',-.52,.4],fans:['Спереди',0,.02],back:['С обратной стороны',Math.PI,.19]},
    ssd:{name:'Накопитель SSD',spec:'NVMe / M.2 2280',hero:['Общий вид',-.34,.37],fans:['Радиатор',.02,.01],back:['С обратной стороны',Math.PI,.19],ports:['Контакты',-.87,.12]},
    psu:{name:'Блок питания',spec:'ATX',hero:['Общий вид',-.54,.55],fans:['Вентилятор',0,1.40],back:['Вход питания',-1.56,.11],ports:['Разъёмы',1.52,.14]},
    gpu:{name:'Видеокарта',hero:['Общий вид',-.48,.24],fans:['Вентиляторы',0,.015],back:['Бэкплейт',Math.PI-.29,.2],ports:['Разъёмы',-1.30,.16]}
  };
  const installationOrder=['case','psu','mb','cpu','ssd','ssd2','ram','cooler','gpu','fans'];
  const startOffset={ssd2:[.34,0,.72],fans:[0,.75,.3],case:[0,.48,0],psu:[-.95,0,0],mb:[.19,.05,1.55],cpu:[0,0,1.28],ram:[0,0,1.12],ssd:[.34,0,.72],cooler:[0,0,.96],gpu:[0,.46,.84]};
  const occluders={case:['psu','mb','cpu','ssd','ssd2','ram','cooler','gpu','fans'],mb:['cpu','ssd','ssd2','ram','cooler','gpu'],cpu:['cooler'],ssd:['gpu'],ssd2:['gpu'],ram:['cooler']};
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let installation=null;
  let configured=null;
  let liveInfo=null;
  function slotPresent(slot){
    if(!configured&&(slot==='fans'||slot==='ssd2'))return false;
    if(!detailView&&slot==='fans'&&hardware.fans.userData.shown===0)return false;
    if(!detailView&&slot==='ssd2'&&configured?.ssd&&configured.ssd2?.iface==='M.2'&&configured.mb?.m2Slots===1)return false;
    if(coolerPreview?.compact)return ['case','mb','cpu','cooler'].includes(slot);
    return !configured||Boolean(configured[slot]);
  }
  function setCasePanelVisibility(assembling=false){
    const glassVisible=(!state.glassRemoved||detailView&&configured?.case?.glass===false)&&!assembling;
    if(activeChassis){
      activeChassis.glass.visible=glassVisible;
      activeChassis.cover.visible=detailView||(!showPsuChamber&&!(state.selected==='ssd2'&&configured.ssd2?.iface==='SATA'));
    }else{
      glassPanel.visible=glassFrameGroup.visible=glassVisible;
    }
  }
  function applyPresence(){
    for(const [slot,group] of Object.entries(hardware)){
      group.visible=slotPresent(slot)&&!(slot==='cooler'&&!detailView&&state.selected==='cpu')&&
        !(slot==='case'&&coolerPreview?.compact&&!detailView);
    }
    leads.visible=!configured?.gpu?.vertical&&!gpuPreview&&slotPresent('gpu')&&slotPresent('psu');
    harnessGroup.visible=slotPresent('mb')&&slotPresent('psu');
    setCasePanelVisibility();
    updateCompactPanel();
  }
  function updateCompactPanel() {
    const checkVisible=!detailView&&!installation&&hardware.cooler.visible&&slotPresent('case');
    compactPanel.visible=Boolean(coolerPreview?.compact&&coolingFit&&checkVisible&&!state.glassRemoved);
  }
  function finishInstallation(){
    if(!installation)return;
    for(const {group,pos,quat} of installation.steps){group.position.copy(pos);group.quaternion.copy(quat);}
    installation=null;
    applyPresence();renderer.shadowMap.needsUpdate=true;
    if(!embedded){
      document.getElementById('assembly-status').textContent='';
      document.getElementById('model-pin').hidden=detailView;
    }
  }
  function install(slots){
    finishInstallation();
    const sequence=slots.filter(slot=>hardware[slot]&&slotPresent(slot)&&!(slot==='case'&&coolerPreview?.compact));
    if(!sequence.length)return;
    if(detailView)displayMode(false);
    if(reducedMotion.matches)return;
    const steps=sequence.map(slot=>{
      const group=hardware[slot];
      return {slot,group,pos:group.position.clone(),quat:group.quaternion.clone()};
    });
    dismissFit();
    installation={steps,index:0,elapsed:0,last:null};
    updateCompactPanel();
    for(const step of steps)step.group.visible=false;
    if(!embedded)document.getElementById('model-pin').hidden=true;
    wake();
  }
  const approach=new THREE.Vector3(),hinge=new THREE.Vector3(),yAxis=new THREE.Vector3(0,1,0);
  function advanceInstallation(now){
    if(!installation)return;
    const {steps,index}=installation,step=steps[index];
    if(installation.last!==null)installation.elapsed+=Math.min(65,Math.max(0,now-installation.last));
    installation.last=now;
    const t=Math.min(1,installation.elapsed/880);
    // Fast approach followed by a straight, slow seating stroke.
    const smooth=x=>x*x*(3-2*x);
    const gap=1-smooth(t),seat=1-smooth(Math.min(1,t/.68));
    const {slot,group,pos,quat}=step;
    group.visible=true;
    if(t===0){
      applyPresence();
      for(const later of steps.slice(index+1))later.group.visible=false;
      for(const blocker of occluders[slot]||[])hardware[blocker].visible=false;
      group.visible=true;
    }
    setCasePanelVisibility(true);
    leads.visible=!configured?.gpu?.vertical&&!gpuPreview&&slotPresent('psu')&&hardware.gpu.visible&&slot!=='gpu'&&slot!=='psu';
    harnessGroup.visible=slotPresent('psu')&&hardware.mb.visible&&slot!=='mb'&&slot!=='psu';
    group.position.copy(pos).add(approach.fromArray(startOffset[slot]).multiplyScalar(gap));
    group.quaternion.copy(quat);
    if(slot==='gpu'){group.position.z=pos.z+.84*seat;}
    if(slot==='mb'){group.position.x=pos.x+.19*seat;}
    if(slot==='ssd'){
      // Rotate around the edge connector as the drive settles on its standoff.
      const angle=-.32*gap;
      group.rotateY(angle);
      hinge.set(-.32,0,0).applyAxisAngle(yAxis,angle);
      group.position.x+=-.32-hinge.x;
      group.position.z-=hinge.z;
    }
    if(!embedded&&t===0)document.getElementById('assembly-status').textContent=partViews[slot].name+' — установка';
    if(t===1){
      group.position.copy(pos);group.quaternion.copy(quat);
      installation.index++;
      installation.elapsed=0;installation.last=null;renderer.shadowMap.needsUpdate=true;
      if(installation.index===steps.length){finishInstallation();pinDirty=true;}
    }
  }

  let pinDirty=true;
  let inspected=null;
  function layoutParts(){
    if(inspected){
      if(inspected==='fans')placeFans(configured,activeChassis?.layout);
      const group=hardware[inspected];
      pcRoot.add(group);
      if(installs[inspected].scale)group.scale.copy(installs[inspected].scale);
      else group.scale.setScalar(1);
      group.position.copy(installs[inspected].pos);
      group.quaternion.copy(installs[inspected].quat);
      inspected=null;
    }
    positionGpu();
    hardware.cooler.visible=detailView||state.selected!=='cpu';
    if(!detailView){groundShadow();if(configured)applyPresence();return;}
    inspected=state.selected;
    if(inspected==='fans')placeFans(configured,activeChassis?.layout,true);
    const group=hardware[inspected];
    productStand.add(group);
    group.position.set(0,0,0);group.quaternion.identity();
    if(inspected==='case'&&activeChassis?.layout.flat)group.rotation.x=-quarter;
    const bounds=new THREE.Box3().setFromObject(group);
    const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
    const scale=inspected==='gpu'?1:Math.min(1.95/size.x,1.02/size.y,1.45/size.z,1.12/(size.y*.84+size.z*.55));
    group.scale.multiplyScalar(scale);group.position.copy(center).multiplyScalar(-scale);
    contactShadow.position.y=-size.y*scale/2-.009;
    contactShadow.scale.set(size.x*scale/2.1,Math.max(.65,size.z*scale/.85),1);
  }
  function photoPose(immediate=false) {
    const views=partViews[state.selected];
    if(!views[photoPreset])photoPreset='hero';
    const [,yaw,pitch]=views[photoPreset];
    const radius=state.selected==='gpu'?photoViews[photoPreset].radius*
      (measuredGpu?Math.max(1.05,measuredGpu.length/246):longCard?1.43:1):
      state.selected==='cooler'&&coolerPreview?.compact?4.62:3.72;
    setPose({yaw,pitch,radius},immediate);
    photoChips.querySelectorAll('button').forEach(b=>{
      const entry=views[b.dataset.photo];
      b.hidden=!entry;
      if(entry)b.textContent=entry[0];
      b.setAttribute('aria-pressed',String(b.dataset.photo===photoPreset));
    });
  }
  function assemblyPose(key) {
    const layout=activeChassis?.layout;
    if(key==='cooler'&&frontMount(selectedCooler,configured?.case))return {yaw:-.34,pitch:.16,radius:7.45,target:[.55,.08,.28]};
    if(key==='casePsu'&&layout){
      if(layout.dual)return CAM_PRESETS.rearPsu;
      if(layout.flat||layout.upperPsu){
        const position=pcRoot.localToWorld(hardware.psu.position.clone());
        return {yaw:layout.desktop?-.65:.35,pitch:layout.desktop?.62:.24,radius:5.9,target:position.toArray()};
      }
      return CAM_PRESETS.bottomPsu;
    }
    if(key==='iso'&&layout){
      if(layout.flat)return {yaw:.84,pitch:.56,radius:layout.desktop?7.14:7.95,target:[0,-.02,0]};
      if(layout.upperPsu)return {...CAM_PRESETS.caseLayout,radius:9.45};
      return {...CAM_PRESETS.caseLayout,radius:Math.max(5.5,layout.height*sceneMm*2.52,layout.depth*sceneMm*2.1)};
    }
    if(layout?.flat&&(key==='gpu'||key==='cooler')){
      const position=hardware[key].position.clone();
      if(key==='cooler'&&selectedCooler){
        position.z+=selectedCooler.heightMm*sceneMm*.56;
        if(selectedCooler.radiator)position.add(new THREE.Vector3(.34,.33,.28));
      }
      return {yaw:.54,pitch:.55,radius:5.15,target:pcRoot.localToWorld(position).toArray()};
    }
    if(layout?.upperPsu&&(key==='side'||key==='front')){
      return {...CAM_PRESETS[key],radius:8.35};
    }
    if(key==='gpu')return gpuConflictAxis==='thickness'?CAM_PRESETS.gpuThickness:CAM_PRESETS.gpuLength;
    if(key!=='cooler')return CAM_PRESETS[key];
    if(selectedCooler?.radiator)return CAM_PRESETS.radiator;
    return coolerPreview?.compact?CAM_PRESETS.compactCooler:CAM_PRESETS.cooler;
  }
  function setAssemblyPreset(key) {
    showPsuChamber=Boolean(activeChassis&&key==='casePsu');
    setCasePanelVisibility();
    setPose(assemblyPose(key));
    if(chassisDemo)applyHighlightMaterials();
    refresh();
  }
  function displayMode(detail) {
    finishInstallation();
    detailView=detail;
    photoPreset='hero';
    pcRoot.visible=!detail; productStand.visible=detail;
    contactShadow.visible=detail;
    shadowFloor.position.y=detail?-.545:assemblyFloorY();
    shadowFloor.material.opacity=detail?0:.012;
    interiorLight.visible=!detail;
    keyLight.intensity=detail?1.35:1.6;
    canvas.setAttribute('aria-label',detail?partViews[state.selected].name+' крупным планом':'Трёхмерная модель сборки');
    photoChips.hidden=!detail; assemblyChips.hidden=detail;
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='detail')===detail)));
    layoutParts();
    if(coolerPreview||gpuPreview||chassisDemo)applyPresence();
    if(detail)photoPose(true);
    else {
      const selectedCam=assemblyChips.querySelector('.active') || assemblyChips.querySelector('button');
      setPose(assemblyPose(selectedCam.dataset.cam),true);
    }
    applyHighlightMaterials();
  }

  function applyHighlightMaterials() {
    dismissFit();
    pinDirty=true;
    const infos=liveInfo||PART_INFO[state.scenario];
    matCaseOuter.color.setHex(state.whiteCase?0xd9d9d5:0x292e36).convertSRGBToLinear();
    matCaseInner.color.setHex(state.whiteCase?0xbcbcb7:0x21252b).convertSRGBToLinear();
    chassisFrontFinish.color.setHex(state.whiteCase?0xe7e7e1:0x2d333b).convertSRGBToLinear();
    const coolerFinishes=selectedCooler?[ak620Fin,ak620Cap,darkCoolingFin]:[matAlumFin,coolerCap];
    const parts={case:[matCaseOuter],mb:[matMbPcb,mbTop],gpu:[gpuShell],cooler:coolerFinishes,ram:[matRamBody],psu:[matPsu,psuLabel],cpu:[cpuLid],ssd:[ssdArmor]};
    for(const [part,mats] of Object.entries(parts)) {
      const cls=infos[part].cls;
      const isErr=cls==='pill-err',isWarn=cls==='pill-warn',sel=part===(state.focused||(!embedded&&state.selected));
      const showOnlyCollision=part==='cooler'&&coolingFit?.level==='conflict'||
        (part==='gpu'||part==='case')&&(gpuConflictAxis||longCard)||
        part==='case'&&coolingFit?.level==='conflict'||
        part==='case'&&activeChassis;
      const color=showOnlyCollision?0:isErr?0xd32a22:isWarn?0xf2991e:sel?selectionColor:0;
      for(const mat of mats) {
        mat.emissive.setHex(color).convertSRGBToLinear();
        mat.emissiveIntensity=detailView?(isErr?.06:isWarn?.012:.004):(isErr?(part==='case'?.048:.24):isWarn?.022:sel?.18:0);
      }
      if(embedded)continue;
      const dot=document.getElementById('dot-'+part);
      dot.className='dot '+(isErr?'dot-err':isWarn?'dot-warn':'dot-ok');
      dot.textContent=isErr?'!':isWarn?'!':'';
      dot.parentElement.setAttribute('aria-label',[dot.nextElementSibling.textContent,infos[part].pill].filter(Boolean).join(', '));
    }
    const selGpu=(state.focused||(!embedded&&state.selected))==='gpu';
    accent.color.setHex(selGpu?selectionColor:longCard?0xc82424:0x77797a);
    accent.emissive.setHex(selGpu?selectionColor:0);
    accent.emissiveIntensity=.36;
    if(longCard&&!measuredGpu){
      const center=gpuGrp.position.clone();
      markers.gpu.length=0;
      markFit('gpu',fitVolume(center,[gpuLength,gpuHeight,.36],.045,'z'),'x',center.x+gpuLength*.375,1);
    }else if(!measuredGpu)markers.gpu.length=0;
    updateCompactPanel();
    if(embedded)return;
    const pin=document.getElementById('model-pin');
    pin.hidden=detailView||Boolean(installation);
    pin.dataset.tone=infos[state.selected].cls;
    const gpuAxisLabel={length:'Длина',thickness:'Толщина',height:'Высота'};
    const label=state.selected==='gpu'&&gpuConflictAxis?
      `${gpuAxisLabel[gpuConflictAxis]} +${formatGpuMm(-gpuFit[gpuConflictAxis].gapMm)} мм`:
      state.selected==='cooler'&&coolingFit?.level==='conflict'?
      (coolingFit.kind==='radiator_mount'?'Нет крепления':`Выступает на ${-coolingFit.gapMm} мм`):null;
    pin.textContent=label||(chassisDemo&&showPsuChamber&&state.selected==='case'?'Блок питания':
      state.selected==='gpu'&&longCard?'Выступает на 45 мм':document.querySelector('[data-part="'+state.selected+'"] span:last-child').textContent);
    pin.disabled=!(label||state.selected==='gpu'&&longCard);
    pin.title=pin.disabled?'':'Показать причину';
    pin.setAttribute('aria-label',pin.textContent+(pin.disabled?'':'. Показать причину'));
    document.querySelector('.stage-hint').textContent=!detailView&&(markers.gpu.length||markers.cooler.length)?
      'Нажмите на подсвеченную деталь':'Потяните, чтобы повернуть';
    document.querySelector('#product-title').textContent=detailView?partViews[state.selected].name:'Ваша сборка';
    document.querySelector('#product-type').textContent=detailView?'Просмотр детали':'Конфигуратор ПК';
    const preview=coolerPreview||gpuPreview||chassisDemo;
    const caseSpec=preview?PART_INFO[state.scenario].case.title:'Корпус Mid-Tower';
    document.querySelector('#product-spec').textContent=detailView?(partViews[state.selected].spec || (longCard?'360 мм / 3 вентилятора':'242 мм / 2 вентилятора')):
      chassisDemo?(assemblyBuilder?partViews.case.name+', '+partViews.case.spec:partViews.case.spec):caseSpec;
    updateHud();
  }
  const anchors={ssd2:[0,0,0],fans:[0,1,0],cpu:[-.54,.69,-.458],ssd:[-.51,.158,-.468],case:[1.34,1.31,.65],mb:[-.96,1.05,-.5],cooler:[-.54,.71,.60],ram:[.081,.77,-.27],psu:[-.8,-1.07,.61],gpu:[.13,-.14,.49]};
  const pinPosition=new THREE.Vector3();
  function positionPin(){
    if(detailView)return;
    const pin=document.getElementById('model-pin');
    pinPosition.fromArray(anchors[state.selected]);
    if(activeChassis&&['mb','ram','cpu','ssd','psu','ssd2','fans'].includes(state.selected)){
      pinPosition.copy(hardware[state.selected].position);
    }
    if(state.selected==='cooler'&&selectedCooler){
      if(coolingFit?.level==='conflict')pinPosition.copy(collisionAnchor);
      else if(selectedCooler.radiator)pinPosition.copy(radiatorSeat).add(new THREE.Vector3(0,-.19,.24));
      else pinPosition.copy(activeCoolerSeat).add(new THREE.Vector3(0,(selectedCooler.widthMm??(selectedCooler.dualTower?138:127))*coolerMm*.45,
        selectedCooler.heightMm*coolerMm));
    }
    if(state.selected==='case'&&activeChassis){
      const {layout}=activeChassis;
      if(showPsuChamber)pinPosition.copy(hardware.psu.position);
      else pinPosition.set((layout.depth/2-27)*sceneMm,(layout.height/2-24)*sceneMm,(layout.sideGlass-4)*sceneMm);
    }
    if(state.selected==='gpu'&&gpuConflictAxis)pinPosition.copy(gpuPinAnchor);
    else if(state.selected==='gpu'&&configured?.gpu?.vertical)pinPosition.copy(gpuGrp.position);
    else if(state.selected==='gpu'&&measuredGpu)pinPosition.set(gpuGrp.position.x,activeGpuSeat.slotY+.09,activeGpuSeat.slotZ+gpuHeight);
    else if(state.selected==='gpu'&&longCard)pinPosition.x=1.63;
    pcRoot.localToWorld(pinPosition).project(camera);
    const w=stageBox.clientWidth,h=stageBox.clientHeight;
    const x=(pinPosition.x+1)*w/2;
    pin.style.left=THREE.MathUtils.clamp(x-6,12,w-pin.offsetWidth-12)+'px';
    const shape=hitPaths.get(state.selected);
    const anchor=(1-pinPosition.y)*h/2;
    const y=shape?Math.min(anchor-12,shape.top-10)-pin.offsetHeight:anchor-38;
    if(shape)pin.style.setProperty('--pin-drop',THREE.MathUtils.clamp(anchor-y-pin.offsetHeight,10,42)+'px');
    pin.style.top=THREE.MathUtils.clamp(y,8,h-pin.offsetHeight-8)+'px';
  }
  function updateHud() {
    const slot=chassisDemo&&showPsuChamber&&!detailView&&state.selected==='case'?'psu':state.selected;
    const info=PART_INFO[state.scenario][slot];
    document.getElementById('hud-title').textContent=info.title;
    document.getElementById('hud-sub').textContent=info.sub+(state.selected==='cpu'&&!detailView?'. Кулер скрыт для осмотра сокета.':'');
    const pill=document.getElementById('hud-pill');
    pill.hidden=!info.pill;
    pill.textContent=info.pill; pill.className='hud-pill '+info.cls;
    document.querySelectorAll('.part-chip').forEach(btn=>{
      btn.classList.toggle('sel',btn.dataset.part===state.selected);
      btn.setAttribute('aria-pressed',String(btn.dataset.part===state.selected));
    });
  }
  function formatGpuMm(value){return String(value).replace('.',',');}

  function gpuPreviewInfo(part,pcCase) {
    const title=window.graphicsArchetypeName(part.fans);
    const {length,thickness,height}=window.measureGpuFit(part,part.vertical?{maxGpuMm:pcCase.maxGpuMm}:pcCase);
    const lengthBlocked=length.gapMm<0;
    const thicknessBlocked=thickness&&thickness.gapMm<0;
    const messages=[];
    if(lengthBlocked){
      messages.push(`Торец выходит за передний упор на ${formatGpuMm(-length.gapMm)} мм (${formatGpuMm(length.partMm)} из ${length.limitMm} мм).`);
    }
    if(thicknessBlocked){
      messages.push(`Кожух выступает за нижнюю границу отсека на ${formatGpuMm(-thickness.gapMm)} мм (${formatGpuMm(thickness.partMm)} из ${thickness.limitMm} мм).`);
    }
    if(height?.gapMm<0){
      messages.push(`Карта выше лимита на ${formatGpuMm(-height.gapMm)} мм (${formatGpuMm(height.partMm)} из ${height.limitMm} мм).`);
    }
    if(messages.length){
      const excess=[];
      if(lengthBlocked)excess.push(`Длина +${formatGpuMm(-length.gapMm)} мм`);
      if(thicknessBlocked)excess.push(`толщина +${formatGpuMm(-thickness.gapMm)} мм`);
      if(height?.gapMm<0)excess.push(`высота +${formatGpuMm(-height.gapMm)} мм`);
      const summary=excess.join(', ');
      return {title,sub:messages.join(' '),pill:'Не помещается',cls:'pill-err',summary:summary[0].toUpperCase()+summary.slice(1)};
    }
    const lengthGap=formatGpuMm(length.gapMm);
    const sub=height?
      `Запас по длине ${lengthGap} мм, по высоте ${formatGpuMm(height.gapMm)} мм.`:thickness?
      `Запас по длине ${lengthGap} мм, по толщине ${formatGpuMm(thickness.gapMm)} мм.`:
      `Запас по длине ${lengthGap} мм. Для толщины в этом сценарии нет отдельного замера.`;
    return {title,sub,pill:thickness||height?'Помещается':'Проходит по длине',cls:'pill-ok',summary:height?sub:`Запас по длине ${lengthGap} мм`};
  }

  function coolingPreviewInfo(part,pcCase){
    const fit=coolingCheck(part,pcCase);
    const pill=fit.level==='ok'?'Помещается':fit.level==='conflict'?
      (fit.kind==='radiator_mount'?'Нет крепления':'Не помещается'):fit.gapMm===0?'Без запаса':'Проверить';
    const cls=fit.level==='ok'?'pill-ok':fit.level==='conflict'?'pill-err':'pill-warn';
    let summary=fit.short[0].toUpperCase()+fit.short.slice(1);
    if(fit.kind==='air_height'){
      const panel=pcCase.caseLayout.startsWith('horizontal-')?'крышки':'панели';
      if(fit.gapMm>=0)summary=`До ${panel} ${fit.gapMm} мм`;
    }
    return {title:part.archetypeName,sub:fit.title,pill,cls,summary};
  }

  function updateCaseViews(part){
    const views=partViews.case;
    views.name=part.archetypeName;
    views.spec=`${formatGpuMm(part.lenMm)} × ${part.widthMm} × ${part.heightMm} мм`;
    const flat=part.caseLayout.startsWith('horizontal-');
    views.hero=['Общий вид',.79,flat?.52:.30];
    views.fans=['Спереди',1.57,.07];
    views.back=['Сзади',-1.81,.15];
    views.ports=[flat?'Передние разъёмы':'Верхние разъёмы',.99,.76];
  }

  const caseDemoLocations={
    'mid-tower':['Блок питания внизу, воздухозабор по краям фасада.','Под кожухом внизу корпуса.'],
    'office':['Глухой фасад. Боковая панель снята для осмотра.','Под нижним кожухом.'],
    'mini-itx':['Компактная плата и короткий блок питания.','Блок питания под платой.'],
    'mini-tower':['Блок питания под кожухом. Передняя панель с боковым забором воздуха.','Установлен горизонтально в нижнем отсеке.'],
    'dual-chamber':['Блок питания за платой, вентиляторы на боковой стенке.','Установлен вертикально за поддоном материнской платы.'],
    'top-psu':['Блок питания сверху, забор воздуха снизу и по краям фасада.','Установлен в верхнем отсеке.'],
    'horizontal-cube':['Плата лежит горизонтально над отсеком БП. На задней стенке вентилятор 140 мм.','Установлен под материнской платой.'],
    'horizontal-desktop':['Плата лежит горизонтально. Блок питания рядом с ней, вентилятор на боковой стенке.','Установлен рядом с материнской платой.']
  };

  function configureAssembly(parts,selected) {
    if(detailView)displayMode(false);
    const {case:pcCase,gpu,cooler,mb,ram,cpu}=parts;
    const [caseNote,psuNote]=caseDemoLocations[pcCase.caseLayout];
    const info=(title,sub)=>({title,sub,pill:'',cls:''});
    updateCaseViews(pcCase);
    const gpuInfo=gpu?gpuPreviewInfo(gpu,pcCase):{...info('Видеокарта',''),summary:'Без дискретной карты'};
    for(const slot of ['gpu','ssd2','fans'])document.querySelector(`[data-part=${slot}]`).hidden=!parts[slot];
    assemblyChips.querySelector('[data-cam=gpu]').hidden=!gpu||!assemblyBuilder;
    const coolerInfo=coolingPreviewInfo(cooler,pcCase);
    const gpuView=partViews.gpu;
    gpuView.name=gpuInfo.title;
    gpuView.spec=gpu?[gpu.lenMm,gpu.heightMm,gpu.thicknessMm].map(formatGpuMm).join(' × ')+' мм':'';
    gpuView.fans[0]=gpu?.fans===1?'Вентилятор':'Вентиляторы';
    const coolerView=partViews.cooler;
    coolerView.name=coolerInfo.title;
    coolerView.spec=cooler.radiator?
      `Радиатор ${cooler.radiator.lengthMm} × ${cooler.radiator.widthMm} × ${cooler.radiator.thicknessMm} мм`:
      `${cooler.depthMm} × ${cooler.widthMm} × ${cooler.heightMm} мм`;
    const front=frontMount(cooler,pcCase);
    coolerView.hero=front?['Общий вид',-2.67,.33]:cooler.radiator?['Общий вид',-1.10,.33]:
      cooler.heightMm<60?['Общий вид',.44,.83]:['Общий вид',.68,.36];
    coolerView.fans=front?['Вентиляторы',Math.PI,.05]:cooler.radiator?['Вентиляторы',-1.51,.02]:
      cooler.heightMm<60?['Вентилятор',0,1.40]:['Вентилятор',.02,.01];
    partViews.mb.spec=`${mb.form}, ${mb.socket}, ${mb.ramType}`;
    partViews.cpu.spec=cpu.socket;
    partViews.ram.spec=`${ram.ramType}, ${ram.sticks} × ${ram.gb/ram.sticks} ГБ`;
    partViews.ssd.spec=parts.ssd.label||'M.2 2280';
    partViews.ssd.fans[0]=parts.ssd.hasHeatsink?'Радиатор':'Сверху';
    partViews.ssd2.spec=parts.ssd2?.label||'';
    partViews.fans.spec=parts.fans?.label||'';
    partViews.psu.spec=parts.psu.label||parts.psu.psuForm||'ATX';
    PART_INFO.ok={
      case:info(pcCase.archetypeName,caseNote),
      mb:info('Материнская плата '+mb.form,`${mb.boardWidthMm} × ${mb.boardHeightMm} мм, сокет ${mb.socket}.`),
      gpu:gpuInfo,
      ram:info('Оперативная память',partViews.ram.spec),
      cpu:info('Процессор '+cpu.socket,'Сокет на материнской плате'),
      cooler:coolerInfo,
      ssd:info('Накопитель M.2',partViews.ssd.spec),
      ssd2:info('Второй диск',partViews.ssd2.spec),
      fans:info('Вентиляторы',partViews.fans.spec),
      psu:info('Блок питания '+(parts.psu.psuForm||'ATX'),psuNote)
    };
    for(const slot of ['case','gpu','cooler']){
      document.querySelector(`[data-part=${slot}] span:last-child`).textContent=partViews[slot].name;
    }
    assemblyChips.querySelector('[data-cam=cooler]').textContent=cooler.radiator?'Радиатор':'Кулер';
    document.getElementById('btn-noglass').textContent=pcCase.glass===false?'Снять панель':pcCase.caseLayout.startsWith('horizontal-')?'Снять крышку':'Снять стекло';
    const activeCam=assemblyChips.querySelector('.active')?.dataset.cam;
    const nextCam=selected==='case'?'iso':
      selected==='gpu'&&gpuInfo.cls==='pill-err'?'gpu':
      ['cooler','gpu','casePsu'].includes(activeCam)?(['gpu','cooler'].includes(selected)?selected:'iso'):null;
    if(nextCam==='iso')showPsuChamber=false;
    sync({parts,status:null,selected,install:[]});
    if(nextCam){
      setAssemblyPreset(nextCam);
      markAssemblyPreset(nextCam);
    }
    const shown=hardware.fans.userData.shown;
    const fanNote=parts.fans&&shown<parts.fans.count?`В макете есть место для ${shown} из ${parts.fans.count} дополнительных вентиляторов.`:'';
    if(fanNote)PART_INFO.ok.fans.sub=fanNote;
    return {gpu:gpuInfo,cooler:coolerInfo,fanNote};
  }

  const raycaster=new THREE.Raycaster(),ptr=new THREE.Vector2();
  let drag=null;
  function pick(e) {
    if(detailView||installation)return;
    const r=canvas.getBoundingClientRect();
    const x=e.clientX-r.left,y=e.clientY-r.top;
    const issue=fitAt(x,y);
    if(issue){
      if(!embedded&&state.selected!==issue){
        state.selected=issue;
        layoutParts();applyHighlightMaterials();refresh();
      }
      explainFit(issue,x);
      return;
    }
    ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    raycaster.setFromCamera(ptr,camera);
    const hit=raycaster.intersectObjects(pickables.filter(mesh=>{
      const slot=mesh.userData.slot;
      if(!hardware[slot].visible||slot==='cooler'&&mesh.parent!==hardware.cooler&&mesh.parent?.parent!==hardware.cooler)return false;
      if(slot==='case'){
        let parent=mesh.parent;
        while(parent&&parent!==hardware.case&&parent.visible)parent=parent.parent;
        if(parent!==hardware.case)return false;
      }
      return (!leads.children.includes(mesh)||leads.visible)&&(!harnessGroup.children.includes(mesh)||harnessGroup.visible);
    }),false)[0];
    if(hit){state.selected=hit.object.userData.slot;
      if(state.selected==='cooler'&&configured?.cooler?.included)state.selected='cpu';
      if(embedded){options.onSelect(state.selected);return;}layoutParts();applyHighlightMaterials();refresh();}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag){
      canvas.style.cursor=fitAt(e.offsetX,e.offsetY)?'pointer':'';
      return;
    }
    if(drag.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>4)drag.moved=true;
    if(!drag.moved)return;
    camState.tYaw-=(e.clientX-drag.x)*.009;
    camState.tPitch=THREE.MathUtils.clamp(camState.tPitch+(e.clientY-drag.y)*.008,detailView?-1.4:-.22,detailView?1.4:.85);
    drag.x=e.clientX;drag.y=e.clientY;
    wake();
    if(!embedded)(detailView?photoChips:assemblyChips).querySelectorAll('button').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false');});
  });
  canvas.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId){if(!drag.moved)pick(e);drag=null;}});
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  function zoom(delta){dismissFit();camState.tRadius=THREE.MathUtils.clamp(camState.tRadius+delta,detailView||embedded?1.55:3.6,detailView?7.8:9.5);wake();}
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY*.0035);},{passive:false});
  if(!embedded){
    document.getElementById('install-one').onclick=()=>{install([state.selected]);refresh();};
    document.getElementById('install-all').onclick=()=>{install(installationOrder);refresh();};
  document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoom(Number(b.dataset.zoom)));
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>displayMode(b.dataset.mode==='detail'));
  photoChips.onclick=e=>{const b=e.target.closest('[data-photo]');if(b){photoPreset=b.dataset.photo;photoPose();}};
  assemblyChips.onclick=e=>{
    const b=e.target.closest('[data-cam]');if(!b)return;
    if(chassisDemo){
      const slot={casePsu:'case',cooler:'cooler',gpu:'gpu'}[b.dataset.cam];
      if(slot){state.selected=slot;layoutParts();applyPresence();}
    }
    setAssemblyPreset(b.dataset.cam);
    markAssemblyPreset(b.dataset.cam);
  };
  document.getElementById('scenario-btns').onclick=e=>{
    const b=e.target.closest('[data-scene]');if(!b)return;
    finishInstallation();state.scenario=b.dataset.scene;
    if(gpuPreview){
      state.selected='gpu';
      positionGpuFit(gpuPreview.part,gpuPreview.cases[state.scenario]);
      assemblyChips.querySelector('[data-cam="gpu"]').click();
      displayMode(false);
    }else if(coolerPreview){
      state.selected='cooler';
      positionCoolingFit(coolerPreview.cases[state.scenario]);
      assemblyChips.querySelector('[data-cam="cooler"]').click();
      displayMode(false);
    }else{
      state.selected=state.scenario==='warn'?'cooler':'gpu';
      rebuildGpuGeometry(state.scenario==='conflict');
      if(detailView)displayMode(state.scenario!=='warn');
      else {layoutParts();applyHighlightMaterials();}
    }
    document.querySelectorAll('[data-scene]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b));});
  };
  document.getElementById('parts-list').onclick=e=>{
    const b=e.target.closest('[data-part]');if(!b)return;
    finishInstallation();state.selected=b.dataset.part;
    if(detailView)displayMode(true);else {layoutParts();applyHighlightMaterials();}
  };
  document.getElementById('btn-white').addEventListener('click', (e) => {
    state.whiteCase = !state.whiteCase;
    e.currentTarget.classList.toggle('on', state.whiteCase);
    e.currentTarget.setAttribute('aria-pressed',String(state.whiteCase));
    if(detailView)displayMode(false);
    applyHighlightMaterials();
  });
  document.getElementById('btn-noglass').addEventListener('click', (e) => {
    state.glassRemoved = !state.glassRemoved;
    e.currentTarget.classList.toggle('on', state.glassRemoved);
    e.currentTarget.setAttribute('aria-pressed',String(state.glassRemoved));
    if(detailView)displayMode(false);
    setCasePanelVisibility();
    updateCompactPanel();
  });
  document.getElementById('btn-dark').addEventListener('click', (e) => {
    state.darkStudio = !state.darkStudio;
    glassMaterial.uniforms.darkStudio.value=Number(state.darkStudio);
    e.currentTarget.classList.toggle('on', state.darkStudio);
    e.currentTarget.setAttribute('aria-pressed',String(state.darkStudio));
    stageBox.classList.toggle('dark-studio', state.darkStudio);
  });

  }
  let previousTime=0, needsPaint=true, raf=0, running=false, inViewport=true;
  let previousWidth=0,previousHeight=0;
  let slowFrames=0, motionRatio=renderer.getPixelRatio();
  // Reduce the framebuffer on a sustained budget miss, keeping the DOM and hit targets at native size.
  function budgetResolution(interval){
    if(renderer.getPixelRatio()>motionRatio){renderer.setPixelRatio(motionRatio);resize();}
    if(interval>25)slowFrames++;else slowFrames=Math.max(0,slowFrames-2);
    if(slowFrames<18)return;
    slowFrames=0;
    const old=renderer.getPixelRatio(),next=Math.max(.75,old*.8);
    if(old>next+.01){motionRatio=next;renderer.setPixelRatio(next);resize();}
  }
  const wake=()=>{needsPaint=true;if(running&&!document.hidden&&inViewport&&!raf)raf=requestAnimationFrame(animate);};
  const refresh=()=>{renderer.shadowMap.needsUpdate=true;wake();};
  const observer=new ResizeObserver(()=>{
    if(!stageBox.clientWidth||!stageBox.clientHeight)return;
    if(previousWidth!==stageBox.clientWidth||previousHeight!==stageBox.clientHeight){
      dismissFit();pinDirty=true;resize();previousWidth=stageBox.clientWidth;previousHeight=stageBox.clientHeight;wake();
    }
  });
  observer.observe(stageBox);
  new IntersectionObserver(([entry])=>{inViewport=entry.isIntersecting;if(inViewport)wake();}).observe(stageBox);
  document.addEventListener('visibilitychange',wake);
  if(!embedded)document.addEventListener('click',e=>{if(!fitPopup.contains(e.target)&&e.target!==canvas&&e.target.id!=='model-pin')refresh();});
  function suspend(){
    dismissFit();running=false;cancelAnimationFrame(raf);raf=0;previousTime=0;
    finishInstallation();
  }
  function animate(now){
    raf=0;
    if(!running||document.hidden||!inViewport)return;
    const interval=previousTime?now-previousTime:0;
    const dt=previousTime?Math.min(.055,(now-previousTime)/1000):1/60;
    previousTime=now;
    const fov=detailView?THREE.MathUtils.radToDeg(2*Math.atan(2.72/(Math.min(2,camera.aspect)*2*3.72))):34;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();needsPaint=true;}
    const moving=Math.abs(camState.tYaw-camState.yaw)+Math.abs(camState.tPitch-camState.pitch)+Math.abs(camState.tRadius-camState.radius)+target.distanceTo(camState.tTarget)>.0001;
    if(!moving&&!installation&&!needsPaint){
      previousTime=0;slowFrames=0;
      // Recover detail on the final still, without raising the moving-frame budget.
      const stillRatio=Math.min(window.devicePixelRatio||1,2);
      if(renderer.getPixelRatio()>=stillRatio)return;
      renderer.setPixelRatio(stillRatio);
      resize();
    }
    const spinning=!detailView&&hardware.case===caseGroup&&caseGroup.visible&&!reducedMotion.matches;
    if((moving||installation)&&interval)budgetResolution(interval);
    needsPaint=false;
    const follow=reducedMotion.matches?1:1-Math.exp(-dt*12);
    camState.yaw+=(camState.tYaw-camState.yaw)*follow;
    camState.pitch+=(camState.tPitch-camState.pitch)*follow;
    camState.radius+=(camState.tRadius-camState.radius)*follow;
    target.lerp(camState.tTarget,follow);
    camera.position.set(target.x+camState.radius*Math.cos(camState.pitch)*Math.sin(camState.yaw),target.y+camState.radius*Math.sin(camState.pitch),target.z+camState.radius*Math.cos(camState.pitch)*Math.cos(camState.yaw));
    camera.lookAt(target);
    if(spinning)for(const rotor of spinFans)rotor.rotation.z+=2.5*dt;
    advanceInstallation(now);
    renderer.render(scene,camera);
    paintHalo();
    if (!embedded || !liveInfo) paintFit();
    if(!embedded&&!detailView&&!installation&&(moving||pinDirty)){positionPin();pinDirty=moving;}
    raf=requestAnimationFrame(animate);
  }
  // Render alerted and user-focused parts only, using the same geometry and world transforms as the PC.
  // Alpha encodes slot identity so neighboring parts of the same color keep their edges.
  const alertColors = { conflict: 0xff3838, check: 0xff9d00, unknown: 0xff9d00, advice: 0x148cff };
  const selectionColor = 0x0fd4a8;
  let alertPass;
  function createHalo(){
    const mask = new THREE.WebGLRenderTarget(1,1);
    const target = () => new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
    const edge=target(), horizontal=target();
    const pixel=new THREE.Vector2();
    const plane=new THREE.PlaneGeometry(2,2);
    function pass(uniforms,fragmentShader,composite=false){
      const shader = new THREE.ShaderMaterial({
        uniforms,depthTest:false,depthWrite:false,transparent:composite,toneMapped:false,
        vertexShader:`varying vec2 v;
          void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader
      });
      const screen=new THREE.Scene();
      const mesh=new THREE.Mesh(plane,shader);
      mesh.frustumCulled=false;
      screen.add(mesh);
      return screen;
    }
    // Compute a slim, smooth premultiplied edge on the supersampled silhouette (B1: 16-angle two-ring contour).
    // The chassis has the lowest ID, so a part in front keeps its own alert or selection color.
    const outline=pass({mask:{value:mask.texture},pixel:{value:pixel}},`
      uniform sampler2D mask;
      uniform vec2 pixel;
      varying vec2 v;
      void main(){
        vec4 c=texture2D(mask,v);
        vec4 top=c;
        float coverage=0.;
        for(int i=0;i<16;i++){
          float a=float(i)*0.39269908;
          vec4 n=texture2D(mask,v+vec2(cos(a),sin(a))*pixel*0.90);
          coverage+=smoothstep(.012,.065,abs(n.a-c.a));
          if(n.a>top.a)top=n;
          vec4 n2=texture2D(mask,v+vec2(cos(a+0.19634954),sin(a+0.19634954))*pixel*1.50);
          coverage+=0.30*smoothstep(.012,.065,abs(n2.a-c.a));
          if(n2.a>top.a)top=n2;
        }
        float t=smoothstep(.45,5.8,coverage);
        gl_FragColor=vec4(top.rgb*t,t);
      }`);
    // Separable Gaussian glow. The narrow, unblurred core remains independent.
    const blur=`
      uniform sampler2D source;
      uniform vec2 pixel;
      varying vec2 v;
      vec4 soften(vec2 d){
        vec4 value=texture2D(source,v)*.137;
        for(int j=1;j<=7;j++){
          float x=float(j);
          value+=(texture2D(source,v+x*d)+texture2D(source,v-x*d))*.137*exp(-x*x/18.);
        }
        return value;
      }`;
    const spread=pass({source:{value:edge.texture},pixel:{value:pixel}},blur+`
      void main(){gl_FragColor=soften(vec2(pixel.x,0.));}`);
    const overlay=pass({source:{value:horizontal.texture},core:{value:edge.texture},mask:{value:mask.texture},pixel:{value:pixel}},blur+`
      uniform sampler2D core;
      uniform sampler2D mask;
      void main(){
        vec4 m=texture2D(mask,v);
        float inside=smoothstep(0.01,0.04,m.a);
        vec4 mist=soften(vec2(0.,pixel.y));
        vec2 d=.23*pixel;
        vec4 line=.25*(texture2D(core,v+d)+texture2D(core,v-d)
                      +texture2D(core,v+vec2(-d.x,d.y))+texture2D(core,v+vec2(d.x,-d.y)));
        float base=min(0.60,pow(max(mist.a,0.0),1.25)*1.85);
        float fill=inside*0.14;
        vec3 glow=mist.rgb/max(mist.a,.001);
        vec3 ink=line.rgb/max(line.a,.001);
        vec3 coreCol=mix(ink,vec3(1.),0.28);
        vec3 fillCol=mix(m.rgb,vec3(1.),0.12);
        float a12=base+fill*(1.-base);
        vec3 c12=a12>0.001?(glow*base+fillCol*fill*(1.-base))/a12:vec3(0.);
        float a=clamp(line.a+a12*(1.-line.a),0.,1.);
        vec3 rgb=a>0.001?(coreCol*line.a+c12*a12*(1.-line.a))/a:vec3(0.);
        gl_FragColor=vec4(rgb,a);
      }`,true);
    return {mask,edge,horizontal,pixel,outline,spread,overlay,flat:new THREE.Scene(),sources:[],materials:new Map()};
  }
  function updateHalo(){
    if(!embedded || !liveInfo)return;
    const active=installationOrder.filter(key=>{
      if(!slotPresent(key)||!hardware[key])return false;
      if(alertColors[liveInfo[key]?.level])return true;
      return Boolean(state.focused&&key===state.focused);
    });
    if(!active.length&&!alertPass)return;
    alertPass ||= createHalo();
    alertPass.flat.clear();
    alertPass.sources.length=0;
    for(const key of active){
      const rawLevel=liveInfo[key]?.level;
      const isAlert=Boolean(alertColors[rawLevel]);
      const level=isAlert?rawLevel:'selected';
      const colorHex=isAlert?alertColors[level]:selectionColor;
      const code=`${key}:${level}:${colorHex.toString(16)}`;
      if(!alertPass.materials.has(code)){
        const material=new THREE.MeshBasicMaterial({color:colorHex,side:THREE.DoubleSide,
          depthWrite:key!=='case',toneMapped:false,transparent:true,blending:THREE.NoBlending,
          opacity:(installationOrder.indexOf(key)+1)/12});
        alertPass.materials.set(code,material);
      }
      hardware[key].traverse(source=>{
        if(!source.isMesh||source.isInstancedMesh)return;
        const proxy=new THREE.Mesh(source.geometry,alertPass.materials.get(code));
        proxy.matrixAutoUpdate=false;
        proxy.renderOrder=key==='case'?-1:0;
        alertPass.flat.add(proxy);
        alertPass.sources.push({source,proxy});
      });
    }
  }
  function paintHalo(){
    if(!alertPass?.sources.length||installation)return;
    const {mask,edge,horizontal,pixel,flat,outline,spread,overlay,sources}=alertPass;
    const w=stageBox.clientWidth,h=stageBox.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(3,Math.max(2,renderer.getPixelRatio()*1.5),Math.sqrt(2300000/(w*h)));
    mask.setSize(Math.round(w*scale),Math.round(h*scale));
    edge.setSize(mask.width,mask.height);
    horizontal.setSize(w,h);
    pixel.set(1/w,1/h);
    for(const {source,proxy} of sources){
      proxy.visible=true;
      for(let node=source;node;node=node.parent)if(!node.visible){proxy.visible=false;break;}
      proxy.matrix.copy(source.matrixWorld);
      proxy.matrixWorldNeedsUpdate=true;
    }
    const auto=renderer.autoClear;
    renderer.setRenderTarget(mask);
    renderer.render(flat,camera);
    renderer.setRenderTarget(edge);
    renderer.render(outline,camera);
    renderer.setRenderTarget(horizontal);
    renderer.render(spread,camera);
    renderer.setRenderTarget(null);
    renderer.autoClear=false;
    renderer.render(overlay,camera);
    renderer.autoClear=auto;
  }


  function sync(payload){
    finishInstallation();
    const previous=configured;
    configured=payload.parts;
    // Show an included cooler without assigning a separate product or inventing a clearance.
    if(embedded&&configured.cpu?.boxCooler&&!configured.cooler){
      configured={...configured,cooler:{id:'cl_box',included:true,archetypeName:'Комплектный кулер'}};
    }
    liveInfo=payload.status;contactShadow.visible=false;
    state.selected=payload.selected;
    state.focused=payload.focused||null;
    if(!assemblyBuilder||!previous||previous.case!==configured.case){
      state.whiteCase=configured.case?.color==='white';
      state.glassRemoved=configured.case?.glass===false;
      if(!embedded){
        const white=document.getElementById('btn-white');
        white.classList.toggle('on',state.whiteCase);
        white.setAttribute('aria-pressed',String(state.whiteCase));
        const button=document.getElementById('btn-noglass');
        button.classList.toggle('on',state.glassRemoved);
        button.setAttribute('aria-pressed',String(state.glassRemoved));
      }
    }
    selectChassis(configured.case);
    populateHardware(configured);
    if(configured.gpu)rebuildMeasuredGpu(configured.gpu);
    gpuGrp.scale.setScalar(1);
    selectCooler(configured.cooler);
    if(selectedCooler&&!selectedCooler.radiator&&typeof selectedCooler.dualTower==='boolean'){
      hardware.cooler.scale.y=selectedCooler.heightMm/(selectedCooler.dualTower?160:155);
    }else if(hardware.cooler===defaultCooler){
      defaultCooler.scale.y=configured.cooler?.heightMm?
        configured.cooler.heightMm/(configured.case?.maxCoolerMm||160)*1.17/1.09:1;
    }
    positionChassisHardware(configured);
    shadowFloor.position.y=assemblyFloorY();
    groundShadow();
    positionGpuFit(configured.gpu,configured.case);
    positionCoolingFit(configured.case);
    applyPresence();
    applyHighlightMaterials();
    updateHalo();
    const keys=installationOrder.filter(slotPresent);
    const regroup=!previous||Boolean(previous.case)!==Boolean(configured.case)||
      previous.case?.caseLayout!==configured.case?.caseLayout||(!configured.case&&payload.install.length);
    if(regroup&&keys.length){
      const box=new THREE.Box3();
      for(const k of keys)box.expandByObject(hardware[k]);
      const c=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
      const pose=assemblyPose('iso');
      const radius=configured.case?pose.radius:Math.max(2,Math.max(size.y,size.x*.65,size.z)*2.65);
      setPose({...pose,radius,target:configured.case?pose.target:c.toArray()},true);
    }
    if(payload.install.length)install(payload.install);
    running=true;refresh();
  }
  function markAssemblyPreset(key){
    assemblyChips.querySelectorAll('button').forEach(button=>{
      const active=button.dataset.cam===key;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
  }
  if(!embedded&&!assemblyBuilder){
    if(casePreview){
      const {part,build}=casePreview;
      configureAssembly({...build,case:part},'case');
    }else if(gpuPreview){
      const {part,cases}=gpuPreview;
      rebuildMeasuredGpu(part);
      positionGpuFit(part,cases.ok);
      const views=partViews.gpu;
      const dimensions=[part.lenMm,part.heightMm,part.thicknessMm].map(formatGpuMm).join(' × ');
      views.name=window.graphicsArchetypeName(part.fans);
      views.spec=`${dimensions} мм, ${part.fans} ${part.fans===1?'вентилятор':'вентилятора'}`;
      views.hero=['Общий вид',-.51,.40];
      views.back=['Бэкплейт',Math.PI-.54,.36];
      if(part.fans===1)views.fans[0]='Вентилятор';
      const starts={...PART_INFO.ok};
      for(const [scenario,pcCase] of Object.entries(cases)){
        const info=gpuPreviewInfo(part,pcCase);
        const title=scenario==='conflict'?`Отсек с лимитом длины ${pcCase.maxGpuMm} мм`:
          `Отсек с лимитом толщины ${pcCase.maxGpuThicknessMm} мм`;
        PART_INFO[scenario]={...starts,gpu:info,case:{...info,title}};
      }
    }else if(coolerPreview){
      const {part,cases,compact}=coolerPreview;
      selectCooler(part);
      positionCoolingFit(cases.ok);
      state.selected='cooler';
      const views=partViews.cooler;
      views.name=part.archetypeName;
      views.spec=coolerPreview.spec;
      views.hero=compact?['Общий вид',.44,.83]:part.radiator?['Общий вид',-1.10,.33]:['Общий вид',.68,.36];
      if(compact){
        views.fans=['Вентилятор',0,1.40];
        views.back=['Радиатор',1.51,.24];
      }else if(part.radiator){
        views.fans=['Вентиляторы',-1.51,.02];
        views.back=['Радиатор',1.47,.16];
        delete views.ports;
      }
      for(const [scenario,pcCase] of Object.entries(cases)){
        const {title,level,kind,gapMm}=window.measureCpuCooling(part,pcCase);
        const pill=level==='ok'?'Помещается':level==='conflict'?
          (kind==='radiator_mount'?'Нет крепления':'Не помещается'):gapMm===0?'Без запаса':'Проверить зазор';
        const cls=level==='ok'?'pill-ok':level==='conflict'?'pill-err':'pill-warn';
        const caseTitle=part.radiator?(pcCase.maxTopRadiatorStackMm?
          `Место под крышей ${pcCase.maxTopRadiatorStackMm} мм`:'Без верхнего крепления'):
          `Лимит высоты кулера ${pcCase.maxCoolerMm} мм`;
        PART_INFO[scenario].cooler={title:part.archetypeName,sub:title,pill,cls};
        PART_INFO[scenario].case={title:caseTitle,sub:title,pill,cls};
        for(const slot of ['gpu','psu'])PART_INFO[scenario][slot]=PART_INFO.ok[slot];
      }
    }
    displayMode(Boolean(coolerPreview||gpuPreview));
    running=true;wake();
  }
  if(assemblyBuilder)displayMode(false);
  return {sync,suspend,mirrorPose(p){
    if(p){setPose(p,true);wake();return}
    return {yaw:camState.yaw,pitch:camState.pitch,radius:camState.radius,target:target.toArray()};
  },zoom(delta){zoom(delta);wake();},preset:setAssemblyPreset,configureAssembly};
}
