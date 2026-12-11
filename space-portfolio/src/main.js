import './style.css'
import * as THREE from 'three'

// --- Three.js Background Setup ---
const scene = new THREE.Scene()
// Add some fog for depth
scene.fog = new THREE.FogExp2(0xf0f4f8, 0.02)

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg-canvas'),
  alpha: true,
  antialias: true
})

renderer.setPixelRatio(window.devicePixelRatio)
renderer.setSize(window.innerWidth, window.innerHeight)
camera.position.setZ(30)

// --- Colorful Particles (Confetti) ---
function addParticle() {
  const geometry = new THREE.SphereGeometry(0.3, 24, 24)

  // Random vibrant colors
  const colors = [0xff0080, 0x7928ca, 0x00dfd8, 0xffd700]
  const color = colors[Math.floor(Math.random() * colors.length)]

  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.5,
    metalness: 0.1
  })
  const particle = new THREE.Mesh(geometry, material)

  const [x, y, z] = Array(3).fill().map(() => THREE.MathUtils.randFloatSpread(80))

  particle.position.set(x, y, z)

  // Store initial position for bounce animation
  particle.userData = {
    initialY: y,
    speed: Math.random() * 0.02 + 0.01,
    offset: Math.random() * Math.PI * 2
  }

  scene.add(particle)
  return particle
}

const particles = Array(300).fill().map(addParticle)

// --- Lights ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
const dirLight = new THREE.DirectionalLight(0xffffff, 1)
dirLight.position.set(10, 10, 10)
scene.add(ambientLight, dirLight)

// --- Hero Object (Bouncy Shape) ---
const geometry = new THREE.TorusKnotGeometry(10, 3, 100, 16)
const material = new THREE.MeshToonMaterial({
  color: 0x7928ca,
  gradientMap: null // smooth toon
})
const heroObject = new THREE.Mesh(geometry, material)
scene.add(heroObject)

heroObject.position.z = -10
heroObject.position.x = 10

// --- Scroll Animation ---
function moveCamera() {
  const t = document.body.getBoundingClientRect().top

  heroObject.rotation.x += 0.05
  heroObject.rotation.y += 0.075
  heroObject.rotation.z += 0.05

  // Bouncy camera movement
  camera.position.z = t * -0.01 + 30
  camera.position.x = t * -0.0002
  camera.rotation.y = t * -0.0002
}

document.body.onscroll = moveCamera
moveCamera()

// --- Animation Loop ---
let time = 0
function animate() {
  requestAnimationFrame(animate)
  time += 0.01

  heroObject.rotation.x += 0.005
  heroObject.rotation.y += 0.005

  // Pulse effect
  const scale = 1 + Math.sin(time * 2) * 0.05
  heroObject.scale.set(scale, scale, scale)

  // Bounce particles
  particles.forEach(particle => {
    particle.position.y = particle.userData.initialY + Math.sin(time * 2 + particle.userData.offset) * 2
    particle.rotation.x += particle.userData.speed
    particle.rotation.y += particle.userData.speed
  })

  renderer.render(scene, camera)
}

animate()

// --- Resize Handler ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// --- UI Interactivity ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault()
    document.querySelector(this.getAttribute('href')).scrollIntoView({
      behavior: 'smooth'
    })
  })
})
