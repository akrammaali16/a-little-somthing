/* =================================
   A LITTLE BLOOM
   3D FLOWER EXPERIENCE
================================= */

import * as THREE from 'three';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';


/* =================================
   BASIC SETUP
================================= */

const container = document.getElementById('scene-container');
const canvas = document.getElementById('flower-canvas');
const loaderScreen = document.getElementById('loader');

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x050308);

const camera = new THREE.PerspectiveCamera(
    35,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 0, 6);


/* =================================
   RENDERER
================================= */

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.85;


/* =================================
   POST PROCESSING / BLOOM
================================= */

const composer = new EffectComposer(renderer);

const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(
        window.innerWidth,
        window.innerHeight
    ),
    0.25,
    0.4,
    0.8
);

composer.addPass(bloomPass);


/* =================================
   LIGHTING
================================= */

// Ambient light
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.65
);
scene.add(ambientLight);

// Main pink light
const pinkLight = new THREE.PointLight(
    0xff9adf,
    8,
    15
);
pinkLight.position.set(2, 3, 3);
scene.add(pinkLight);

// Purple back light
const purpleLight = new THREE.PointLight(
    0x9b48ff,
    12,
    20
);
purpleLight.position.set(-3, 1, -3);
scene.add(purpleLight);

// White soft light
const whiteLight = new THREE.DirectionalLight(
    0xffffff,
    1
);
whiteLight.position.set(0, 5, 5);
scene.add(whiteLight);


/* =================================
   FLOWER MODEL
================================= */

const flowerGroup = new THREE.Group();

scene.add(flowerGroup);

const gltfLoader = new GLTFLoader();

let flowerLoaded = false;

gltfLoader.load(
    './assets/lily_bouquet.glb',

    (gltf) => {

        const flower = gltf.scene;

        // Calculate model dimensions
        const box = new THREE.Box3().setFromObject(flower);

        const center = box.getCenter(new THREE.Vector3());

        const size = box.getSize(new THREE.Vector3());

        const maxDimension = Math.max(
            size.x,
            size.y,
            size.z
        );

        // Center the model
        flower.position.sub(center);

        // Normalize model scale
        const targetSize = 3.2;

        const scale = targetSize / maxDimension;

        flower.scale.setScalar(scale);

        // Add flower to scene
        flowerGroup.add(flower);
        flowerGroup.rotation.x = Math.PI / 2;

        // Adjust camera according to model size
        camera.position.set(0, 0, 6);

        camera.lookAt(0, 0, 0);

        flowerLoaded = true;

        // Hide loading screen
        setTimeout(() => {
            loaderScreen.classList.add('hidden');
        }, 500);

        console.log('Lily bouquet loaded successfully 🌸');
    },

    (progress) => {

        if (progress.total > 0) {
            const percentage =
                (progress.loaded / progress.total) * 100;

 console.log("Loading flower: " + Math.round(percentage) + "%");
        }

    },

    (error) => {
        console.error('Error loading flower:', error);

        const loadingText = document.querySelector('.loader-text');

        if (loadingText) {
            loadingText.textContent =
                'Unable to load the flower. Check the model path.';
        }

        loaderScreen.classList.add('hidden');
    }
);


/* =================================
   STARS / PARTICLES
================================= */

const starCount = 1800;

const starGeometry = new THREE.BufferGeometry();

const starPositions = new Float32Array(
    starCount * 3
);

const starColors = new Float32Array(
    starCount * 3
);

for (let i = 0; i < starCount; i++) {

    const i3 = i * 3;

    starPositions[i3] =
        (Math.random() - 0.5) * 30;

    starPositions[i3 + 1] =
        (Math.random() - 0.5) * 20;

    starPositions[i3 + 2] =
        (Math.random() - 0.5) * 20;

    const color = new THREE.Color();

    color.setHSL(
        0.78 + Math.random() * 0.12,
        0.4,
        0.65 + Math.random() * 0.35
    );

    starColors[i3] = color.r;
    starColors[i3 + 1] = color.g;
    starColors[i3 + 2] = color.b;
}

starGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(starPositions, 3)
);

starGeometry.setAttribute(
    'color',
    new THREE.BufferAttribute(starColors, 3)
);

const starMaterial = new THREE.PointsMaterial({
    size: 0.035,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    depthWrite: false
});

const stars = new THREE.Points(
    starGeometry,
    starMaterial
);

scene.add(stars);


/* =================================
   MOUSE / TOUCH DRAG INTERACTION
================================= */

let isDragging = false;
let previousPointerX = 0;
let previousPointerY = 0;

canvas.style.cursor = 'grab';
canvas.style.touchAction = 'none';

canvas.addEventListener('pointerdown', (event) => {
    if (!flowerLoaded) return;

    isDragging = true;
    previousPointerX = event.clientX;
    previousPointerY = event.clientY;

    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
    if (!isDragging || !flowerLoaded) return;

    const deltaX = event.clientX - previousPointerX;
    const deltaY = event.clientY - previousPointerY;

    flowerGroup.rotation.y += deltaX * 0.01;
    flowerGroup.rotation.x += deltaY * 0.01;

    previousPointerX = event.clientX;
    previousPointerY = event.clientY;
});

function stopDragging() {
    isDragging = false;
    canvas.style.cursor = 'grab';
}

canvas.addEventListener('pointerup', stopDragging);
canvas.addEventListener('pointercancel', stopDragging);
canvas.addEventListener('lostpointercapture', stopDragging);


/* =================================
   ANIMATION
================================= */

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // Flower stays where the user leaves it.
    // Keep only the gentle floating movement.
    if (flowerLoaded) {
        flowerGroup.position.y =
            Math.sin(elapsedTime * 0.7) * 0.06;
    }
    // Subtle star movement
    stars.rotation.y = elapsedTime * 0.008;
    stars.rotation.x = Math.sin(elapsedTime * 0.1) * 0.025;

    composer.render();
}

animate();


/* =================================
   RESPONSIVE
================================= */

window.addEventListener('resize', () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    composer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});