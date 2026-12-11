// La scène three.js du trophée idealCO : le modèle en verre exporté de Blender
// (public/img/distinctions/trophee-idealco.glb), posé sur le fond de la page
// (toile transparente), éclairé par un studio calculé (RoomEnvironment) et
// deux lumières dorées. three.js n'est chargé qu'à l'appel de `monterTrophee`.
export async function monterTrophee(toile, adresseModele) {
  const THREE = await import('three')
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')

  const rendu = new THREE.WebGLRenderer({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance' })
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  rendu.toneMapping = THREE.NeutralToneMapping
  rendu.toneMappingExposure = 1.05
  rendu.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(rendu)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture
  scene.environmentIntensity = 0.9

  const camera = new THREE.PerspectiveCamera(24, 1, 0.01, 10)
  camera.position.set(0, 0.16, 0.86)
  camera.lookAt(0, 0.125, 0)

  // une lumière de face pour l'encre, deux liserés chauds pour les arêtes
  const face = new THREE.DirectionalLight(0xffffff, 1.6)
  face.position.set(0.4, 0.6, 1.2)
  const orG = new THREE.PointLight(0xffc56b, 0.9, 0, 2)
  orG.position.set(-0.5, 0.35, -0.3)
  const orD = new THREE.PointLight(0xffd79a, 0.7, 0, 2)
  orD.position.set(0.5, 0.25, -0.25)
  scene.add(face, orG, orD)

  const gltf = await new GLTFLoader().loadAsync(adresseModele)
  const trophee = gltf.scene
  // le fichier porte aussi le décor de Blender (table, réflecteurs) : seul le trophée vient
  const garder = new Set(['Plaque', 'Socle', 'Impression'])
  trophee.traverse((o) => { if (o.isMesh && !garder.has(o.name)) o.visible = false })
  trophee.traverse((o) => {
    if (!o.isMesh || !o.visible) return
    if (o.name === 'Impression') {
      o.material.transparent = true
      o.material.depthWrite = false
      o.renderOrder = 2
      return
    }
    // verre extra-clair, teinté vert : sur l'encre de la page, la transmission
    // de three.js ne verrait que du noir. Le verre se dit donc par ses reflets
    // (studio calculé, vernis), par un voile clair dans la masse et par ses
    // arêtes, plus vertes là où le verre est épais.
    const socle = o.name === 'Socle'
    o.material = new THREE.MeshPhysicalMaterial({
      color: socle ? new THREE.Color(0.52, 0.84, 0.72) : new THREE.Color(0.78, 0.93, 0.88),
      emissive: socle ? new THREE.Color(0.05, 0.15, 0.11) : new THREE.Color(0.03, 0.06, 0.05),
      metalness: 0,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      ior: 1.52,
      specularIntensity: 1,
      envMapIntensity: 2.2,
      transparent: true,
      opacity: socle ? 0.4 : 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    o.renderOrder = socle ? 0 : 1
  })
  // la lumière dans le verre : la plaque s'éclaire depuis son socle, et un reflet
  // la traverse quand elle tourne. Une feuille posée sur sa face, sous l'impression.
  const plaque = trophee.getObjectByName('Plaque')
  const cadre = new THREE.Box3().setFromObject(plaque)
  const lumiere = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uAngle: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv; uniform float uAngle;
      void main() {
        float bord = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float lueur = 0.06 + 0.42 * pow(1.0 - vUv.y, 2.2);
        float d = vUv.x + vUv.y * 0.55 - 0.78 + uAngle * 1.8;
        float reflet = 0.5 * exp(-d * d / 0.006) + 0.22 * exp(-(d + 0.16) * (d + 0.16) / 0.0012);
        float arete = 0.45 * (1.0 - smoothstep(0.0, 0.025, bord));
        vec3 teinte = mix(vec3(0.62, 0.90, 0.80), vec3(1.0), clamp(reflet * 1.6, 0.0, 1.0));
        gl_FragColor = vec4(teinte, clamp(lueur + reflet + arete, 0.0, 0.92));
      }`,
  })
  const feuille = new THREE.Mesh(new THREE.PlaneGeometry(cadre.max.x - cadre.min.x, cadre.max.y - cadre.min.y), lumiere)
  feuille.position.set((cadre.min.x + cadre.max.x) / 2, (cadre.min.y + cadre.max.y) / 2, cadre.max.z + 0.00001)
  feuille.renderOrder = 1.5
  trophee.add(feuille)

  const pivot = new THREE.Group()
  pivot.add(trophee)
  scene.add(pivot)

  // geste : le trophée oscille seul, se tourne vers le pointeur, se fait tourner au doigt
  let cible = { x: 0, y: 0 }, actuel = { x: 0, y: 0 }, glisse = 0, elan = 0, debut = performance.now()
  let tire = null
  const surPointeur = (e) => {
    const r = toile.getBoundingClientRect()
    if (tire !== null) { elan = (e.clientX - tire) * 0.012; glisse += elan; tire = e.clientX; return }
    cible.x = ((e.clientX - r.left) / r.width - 0.5) * 0.7
    cible.y = ((e.clientY - r.top) / r.height - 0.5) * 0.25
  }
  const appui = (e) => { tire = e.clientX; toile.setPointerCapture?.(e.pointerId) }
  const lache = () => { tire = null }
  window.addEventListener('pointermove', surPointeur, { passive: true })
  toile.addEventListener('pointerdown', appui)
  window.addEventListener('pointerup', lache)

  const taille = () => {
    const { clientWidth: l, clientHeight: h } = toile
    rendu.setSize(l, h, false)
    camera.aspect = l / h
    camera.updateProjectionMatrix()
  }
  const observateur = new ResizeObserver(taille)
  observateur.observe(toile)
  taille()

  let enCours = true, image = 0
  const boucle = () => {
    if (!enCours) return
    image = requestAnimationFrame(boucle)
    const t = (performance.now() - debut) / 1000
    if (tire === null) { elan *= 0.94; glisse += elan; glisse *= 0.985 }
    actuel.x += (cible.x - actuel.x) * 0.06
    actuel.y += (cible.y - actuel.y) * 0.06
    pivot.rotation.y = Math.sin(t * 0.45) * 0.32 + actuel.x + glisse
    pivot.rotation.x = actuel.y * 0.5
    lumiere.uniforms.uAngle.value = pivot.rotation.y
    pivot.position.y = Math.sin(t * 0.9) * 0.003
    orG.position.x = Math.sin(t * 0.6) * 0.6
    rendu.render(scene, camera)
  }

  return {
    jouer() { if (!enCours) { enCours = true; boucle() } },
    pause() { enCours = false; cancelAnimationFrame(image) },
    pret: (() => { rendu.render(scene, camera); boucle(); return true })(),
    detruire() {
      enCours = false
      cancelAnimationFrame(image)
      observateur.disconnect()
      window.removeEventListener('pointermove', surPointeur)
      window.removeEventListener('pointerup', lache)
      toile.removeEventListener('pointerdown', appui)
      rendu.dispose()
      pmrem.dispose()
    },
  }
}
