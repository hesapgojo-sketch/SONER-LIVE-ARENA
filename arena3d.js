let THREE;
try {
  THREE = await import("https://unpkg.com/three@0.160.0/build/three.module.js");
} catch (firstError) {
  try { THREE = await import("https://esm.sh/three@0.160.0"); }
  catch (secondError) {
    const host = document.getElementById("arena3d");
    if (host) host.textContent = "3D motoru yüklenemedi. İnternet bağlantısını kontrol edip sayfayı yenile.";
    throw secondError;
  }
}

(() => {
  const host = document.getElementById("arena3d");
  if (!host) return;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070716);
  scene.fog = new THREE.FogExp2(0x090719, 0.025);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 180);
  camera.position.set(0, 5.6, 19);
  camera.lookAt(0, 3.4, 0);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({antialias:false, alpha:false, powerPreference:"high-performance"});
  } catch (error) {
    host.textContent = "Bu tarayıcıda WebGL 3D desteği açılamadı.";
    throw error;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0x9b8bff, 0x13091f, 2.0));
  const key = new THREE.DirectionalLight(0xdcc7ff, 3.1);
  key.position.set(-7, 12, 9); key.castShadow = true; scene.add(key);
  const violet = new THREE.PointLight(0x922cff, 80, 38); violet.position.set(0, 5, -5); scene.add(violet);
  const pink = new THREE.PointLight(0xff2bd6, 45, 26); pink.position.set(7, 3, 3); scene.add(pink);
  const fire = new THREE.PointLight(0xff6b26, 55, 30); fire.position.set(-8, 2, 2); scene.add(fire);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(18, 64), new THREE.MeshStandardMaterial({color:0x100c24,metalness:.65,roughness:.48}));
  ground.rotation.x=-Math.PI/2; ground.position.y=-.08; ground.receiveShadow=true; scene.add(ground);
  const ringMat = new THREE.MeshBasicMaterial({color:0x9b4cff, transparent:true, opacity:.75});
  for(let i=0;i<4;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(4.2+i*1.3,.025,6,100),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=.02+i*.006;scene.add(ring);}
  const grid = new THREE.GridHelper(32,32,0x6733a8,0x251844);grid.position.y=-.04;scene.add(grid);

  const stoneMat=new THREE.MeshStandardMaterial({color:0x211a38,metalness:.7,roughness:.65});
  const emissiveMat=new THREE.MeshStandardMaterial({color:0x51218a,emissive:0x8c24ff,emissiveIntensity:2.4,metalness:.3});
  for(let side of [-1,1]) for(let i=0;i<5;i++){
    const h=2.8+(i%3)*.65;
    const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.45,.7,h,6),stoneMat);
    pillar.position.set(side*(7.2+(i%2)*1.4),h/2-0.02,-5+i*2.6);pillar.castShadow=true;scene.add(pillar);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(.62,.8,6),emissiveMat);cap.position.set(pillar.position.x,h+.35,pillar.position.z);scene.add(cap);
    const flame=new THREE.PointLight(0xff4bce,14,8);flame.position.set(pillar.position.x,h+.9,pillar.position.z);scene.add(flame);
  }

  const dragon = new THREE.Group(); scene.add(dragon);
  const armor = new THREE.MeshStandardMaterial({color:0x31144f,metalness:.82,roughness:.24});
  const scale = new THREE.MeshStandardMaterial({color:0x6e35a5,metalness:.72,roughness:.28});
  const edge = new THREE.MeshStandardMaterial({color:0xd3a4ff,metalness:.72,roughness:.22,emissive:0x5b18a5,emissiveIntensity:.7});
  const membrane = new THREE.MeshStandardMaterial({color:0x49136d,metalness:.35,roughness:.48,side:THREE.DoubleSide,transparent:true,opacity:.9});
  const eyeMat = new THREE.MeshStandardMaterial({color:0xffeaff,emissive:0xff20de,emissiveIntensity:5});
  const mouthMat = new THREE.MeshStandardMaterial({color:0xff2bde,emissive:0xff12c8,emissiveIntensity:3});
  const sphere=(parent,mat,pos,sc)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mat);m.position.set(...pos);m.scale.set(...sc);m.castShadow=true;parent.add(m);return m;};
  const bone=(parent,a,b,r1,r2,mat)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,d.length(),8),mat);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;parent.add(m);return m;};
  // Massive chest, neck and skull
  sphere(dragon,armor,[0,3.3,0],[1.55,1.45,1.05]);
  sphere(dragon,scale,[0,4.05,.12],[.88,1.35,.82]);
  const neckCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,3.6,0),new THREE.Vector3(0,4.8,.25),new THREE.Vector3(.15,5.65,.35),new THREE.Vector3(.55,6.1,.25)]);
  const neck=new THREE.Mesh(new THREE.TubeGeometry(neckCurve,24,.48,12,false),scale);neck.castShadow=true;dragon.add(neck);
  sphere(dragon,armor,[.68,6.15,.25],[1.05,.72,.76]);
  sphere(dragon,scale,[1.15,5.92,.68],[.78,.42,.52]);
  const jaw=sphere(dragon,armor,[1.45,5.7,.72],[.65,.2,.48]);
  sphere(dragon,mouthMat,[1.38,5.72,1.13],[.38,.055,.035]);
  for(const s of [-1,1]){
    sphere(dragon,eyeMat,[.92+s*.45,6.3,.88],[.13,.12,.09]);
    bone(dragon,[.35+s*.45,6.55,.3],[.15+s*.55,7.45,.18],.16,.015,edge);
    bone(dragon,[1.25+s*.35,6.35,.15],[1.7+s*.3,7.05,-.05],.12,.01,edge);
    // Forelegs and claws
    bone(dragon,[s*.85,3.55,.1],[s*1.55,2.65,.55],.34,.22,scale);
    bone(dragon,[s*1.55,2.65,.55],[s*1.85,2.2,1.05],.23,.15,armor);
    for(let k=0;k<3;k++) bone(dragon,[s*(1.75+k*.13),2.2,1.0],[s*(1.78+k*.18),1.95,1.35],.09,.015,edge);
    // Wing spars
    const wing=new THREE.Group();dragon.add(wing);wing.position.set(s*.55,4.15,-.25);wing.userData.side=s;
    const tip=[s*4.2,2.15,-.35], outer=[s*3.5,.15,-.15], low=[s*2.0,-.35,.25];
    const root=[0,0,0], elbow=[s*2.0,1.5,-.25];
    bone(wing,root,elbow,.22,.12,edge);bone(wing,elbow,tip,.13,.035,edge);
    bone(wing,elbow,outer,.12,.03,edge);bone(wing,root,low,.14,.025,edge);
    const shape=new THREE.Shape();shape.moveTo(0,0);shape.quadraticCurveTo(s*1.1,1.6,s*2.0,1.5);shape.quadraticCurveTo(s*3.5,2.0,s*4.2,2.15);shape.quadraticCurveTo(s*3.9,.4,s*3.5,.15);shape.quadraticCurveTo(s*2.6,-.4,s*2.0,-.35);shape.quadraticCurveTo(s*.8,-.2,0,0);
    const wingMesh=new THREE.Mesh(new THREE.ShapeGeometry(shape,18),membrane);wingMesh.position.z=-.08;wing.add(wingMesh);wing.userData.wingMesh=wingMesh;dragon.userData.wings=dragon.userData.wings||[];dragon.userData.wings.push(wing);
    // Back spikes
    for(let j=0;j<5;j++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.19,.75,5),edge);spike.position.set(s*.2,4.2-j*.38,-.55);spike.rotation.z=s*-.28;dragon.add(spike);}
  }
  // Long curved tail
  const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.2,2.7,-.15),new THREE.Vector3(-1.2,2.15,-.25),new THREE.Vector3(-2.0,1.7,-.4),new THREE.Vector3(-2.6,2.0,-.5),new THREE.Vector3(-2.9,2.7,-.5)]);
  const tail=new THREE.Mesh(new THREE.TubeGeometry(tailCurve,28,.3,10,false),scale);tail.castShadow=true;dragon.add(tail);
  const tailBlade=new THREE.Mesh(new THREE.ConeGeometry(.42,1.1,5),edge);tailBlade.position.set(-2.9,3.1,-.5);tailBlade.rotation.z=-.8;dragon.add(tailBlade);
  dragon.scale.setScalar(.93);dragon.position.set(-.2,-.2,0);

  // Floating embers and magical particles
  const count=360, positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*24;positions[i*3+1]=Math.random()*13;positions[i*3+2]=(Math.random()-.5)*16-3;}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const particles=new THREE.Points(geo,new THREE.PointsMaterial({color:0xd59aff,size:.055,transparent:true,opacity:.8}));scene.add(particles);

  let targetStage=1, hitPulse=0, last=0;
  window.addEventListener("soner:boss-hit",()=>{hitPulse=1.0;});
  window.addEventListener("soner:boss-stage",e=>{targetStage=e.detail?.stage||1;});
  function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const ro=new ResizeObserver(resize);ro.observe(host);resize();
  const clock=new THREE.Clock();
  function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();dragon.position.y=-.15+Math.sin(t*1.3)*.16;dragon.rotation.y=Math.sin(t*.32)*.12;
    dragon.userData.wings?.forEach((w,i)=>{w.rotation.z=w.userData.side*(Math.sin(t*2.15)*.16);});
    dragon.scale.setScalar(.93+Math.sin(t*1.3)*.012);
    violet.intensity=72+Math.sin(t*2.2)*15;pink.intensity=38+Math.sin(t*1.7+1)*9;
    particles.rotation.y=t*.018;particles.position.y=Math.sin(t*.3)*.15;
    if(hitPulse>0){dragon.rotation.x=Math.sin(t*48)*.045;hitPulse=Math.max(0,hitPulse-.035);}else dragon.rotation.x=Math.sin(t*.8)*.012;
    const hue=targetStage===2?0.58:targetStage===3?0.78:targetStage===4?0.02:0.77;
    const col=new THREE.Color().setHSL(hue,.72,.52);edge.color.copy(col);edge.emissive.copy(col);violet.color.copy(col);
    renderer.render(scene,camera);
  }
  animate();
})();
