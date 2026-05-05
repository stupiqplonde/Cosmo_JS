import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x03060d, 0.0055);

const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 2200);
camera.position.set(0, 3, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.35, 0.45, 0.72));

const ship = createShip();
scene.add(ship);

createStarField();
const planets = createPlanets();
const debris = createDebrisField(250);
const meteors = createMeteors(22);
const hazards = createHazards(26);

addLighting(ship);

const clock = new THREE.Clock();
const camLookAt = new THREE.Vector3();

function createShip() {
    const group = new THREE.Group();

    const hullMat = new THREE.MeshStandardMaterial({
        color: 0xa8b5cb,
        metalness: 0.88,
        roughness: 0.22
    });
    const darkHullMat = new THREE.MeshStandardMaterial({
        color: 0x354257,
        metalness: 0.7,
        roughness: 0.38
    });
    const glowMat = new THREE.MeshStandardMaterial({
        color: 0x9dd4ff,
        emissive: 0x56c6ff,
        emissiveIntensity: 1.4,
        metalness: 0.2,
        roughness: 0.1
    });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.6, 7.2, 24), hullMat);
    body.rotation.z = Math.PI / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.92, 24, 20), darkHullMat);
    cockpit.position.set(2.2, 0.2, 0);
    cockpit.scale.set(1.05, 0.72, 0.9);
    cockpit.castShadow = true;
    group.add(cockpit);

    const wingGeometry = new THREE.BoxGeometry(3.1, 0.18, 1.7);
    const wingLeft = new THREE.Mesh(wingGeometry, hullMat);
    wingLeft.position.set(-0.4, 0.78, 0);
    wingLeft.castShadow = true;
    group.add(wingLeft);

    const wingRight = wingLeft.clone();
    wingRight.position.y = -0.78;
    group.add(wingRight);

    const engineGeo = new THREE.CylinderGeometry(0.28, 0.33, 0.7, 16);
    for (let i = 0; i < 3; i += 1) {
        const engine = new THREE.Mesh(engineGeo, glowMat);
        engine.rotation.z = Math.PI / 2;
        engine.position.set(-3.38, (i - 1) * 0.55, 0);
        group.add(engine);
    }

    const finGeo = new THREE.ConeGeometry(0.34, 0.95, 12);
    const finTop = new THREE.Mesh(finGeo, darkHullMat);
    finTop.rotation.z = Math.PI / 2;
    finTop.position.set(-1.2, 1.15, 0);
    group.add(finTop);

    const finBottom = finTop.clone();
    finBottom.position.y = -1.15;
    group.add(finBottom);

    return group;
}

function createStarField() {
    const starsGeo = new THREE.BufferGeometry();
    const starsCount = 3000;
    const positions = new Float32Array(starsCount * 3);
    const colors = new Float32Array(starsCount * 3);
    const color = new THREE.Color();

    for (let i = 0; i < starsCount; i += 1) {
        const i3 = i * 3;
        positions[i3 + 0] = (Math.random() - 0.5) * 2200;
        positions[i3 + 1] = (Math.random() - 0.5) * 1600;
        positions[i3 + 2] = (Math.random() - 0.5) * 2200;

        color.setHSL(0.56 + Math.random() * 0.1, 0.8, 0.78 + Math.random() * 0.22);
        colors[i3 + 0] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
    }

    starsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starsGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const stars = new THREE.Points(
        starsGeo,
        new THREE.PointsMaterial({
            size: 1.2,
            sizeAttenuation: true,
            vertexColors: true,
            transparent: true,
            opacity: 0.9
        })
    );

    scene.add(stars);
}

function createPlanets() {
    const planetConfigs = [
        { radius: 4.7, dist: 150, height: 28, color: 0x1f5dff, emissive: 0x0c2f8a },
        { radius: 3.1, dist: -120, height: -38, color: 0xff9548, emissive: 0x80380f },
        { radius: 2.4, dist: 210, height: -60, color: 0x8f84ff, emissive: 0x3a3280 }
    ];

    return planetConfigs.map((cfg, index) => {
        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.radius, 28, 24),
            new THREE.MeshStandardMaterial({
                color: cfg.color,
                emissive: cfg.emissive,
                emissiveIntensity: 0.5,
                metalness: 0.05,
                roughness: 0.9
            })
        );

        mesh.position.set(cfg.dist, cfg.height, -250 - index * 180);
        scene.add(mesh);
        return mesh;
    });
}

function createDebrisField(count) {
    const items = [];
    for (let i = 0; i < count; i += 1) {
        const size = 0.15 + Math.random() * 0.85;
        const geometry = Math.random() > 0.5
            ? new THREE.DodecahedronGeometry(size, 0)
            : new THREE.BoxGeometry(size * 1.2, size * 0.8, size * 0.9);
        const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(0.08 + Math.random() * 0.08, 0.2, 0.28 + Math.random() * 0.36),
            metalness: 0.25 + Math.random() * 0.45,
            roughness: 0.35 + Math.random() * 0.45
        });
        const mesh = new THREE.Mesh(geometry, material);

        resetMovingObject(mesh, 30, 70, -40, 40);
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);

        items.push({
            mesh,
            speed: 8 + Math.random() * 18,
            spin: new THREE.Vector3(
                (Math.random() - 0.5) * 1.8,
                (Math.random() - 0.5) * 1.8,
                (Math.random() - 0.5) * 1.8
            )
        });
    }
    return items;
}

function createMeteors(count) {
    const items = [];
    for (let i = 0; i < count; i += 1) {
        const geometry = new THREE.IcosahedronGeometry(0.65 + Math.random() * 1.4, 0);
        const material = new THREE.MeshStandardMaterial({
            color: 0x5e4a3a,
            emissive: 0x2f1707,
            emissiveIntensity: 0.35,
            roughness: 0.95,
            metalness: 0.05
        });
        const meteor = new THREE.Mesh(geometry, material);

        resetMovingObject(meteor, 45, 90, -55, 55);
        meteor.position.x += (Math.random() > 0.5 ? 1 : -1) * 10;
        meteor.castShadow = true;
        scene.add(meteor);

        items.push({
            mesh: meteor,
            speed: 18 + Math.random() * 26,
            driftX: (Math.random() - 0.5) * 7,
            spin: new THREE.Vector3(
                (Math.random() - 0.5) * 2.4,
                (Math.random() - 0.5) * 2.4,
                (Math.random() - 0.5) * 2.4
            )
        });
    }
    return items;
}

function createHazards(count) {
    const group = [];
    const glowMat = new THREE.MeshStandardMaterial({
        color: 0x51a2ff,
        emissive: 0x2e8aff,
        emissiveIntensity: 1.8,
        transparent: true,
        opacity: 0.85,
        roughness: 0.1,
        metalness: 0.2
    });

    for (let i = 0; i < count; i += 1) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24 + Math.random() * 0.4, 12, 12), glowMat);
        resetMovingObject(orb, 50, 95, -35, 35);
        scene.add(orb);

        group.push({
            mesh: orb,
            speed: 24 + Math.random() * 26,
            pulseSpeed: 1.6 + Math.random() * 2.4
        });
    }

    return group;
}

function resetMovingObject(mesh, zNear, zFar, yMin, yMax) {
    mesh.position.set(
        (Math.random() - 0.5) * 90,
        yMin + Math.random() * (yMax - yMin),
        -zNear - Math.random() * zFar
    );
}

function addLighting(shipGroup) {
    scene.add(new THREE.AmbientLight(0x88a8ff, 0.4));

    const keyLight = new THREE.DirectionalLight(0xffd5a1, 2.15);
    keyLight.position.set(26, 22, 18);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 120;
    keyLight.shadow.camera.left = -28;
    keyLight.shadow.camera.right = 28;
    keyLight.shadow.camera.top = 28;
    keyLight.shadow.camera.bottom = -28;
    scene.add(keyLight);

    const fill = new THREE.PointLight(0x5d9bff, 2.1, 240, 2);
    fill.position.set(-24, -8, 20);
    scene.add(fill);

    const rim = new THREE.SpotLight(0xbe74ff, 1.8, 240, Math.PI / 6, 0.4, 1.2);
    rim.position.set(0, 16, -36);
    rim.target = shipGroup;
    scene.add(rim);
    scene.add(rim.target);

    const sunGlow = new THREE.PointLight(0xffaf68, 2.7, 380, 2);
    sunGlow.position.set(62, 14, -200);
    scene.add(sunGlow);

    const topAccent = new THREE.PointLight(0x8ad0ff, 1.5, 180, 2);
    topAccent.position.set(0, 28, -20);
    scene.add(topAccent);

    const bottomAccent = new THREE.PointLight(0x5973ff, 1.2, 160, 2);
    bottomAccent.position.set(0, -24, 10);
    scene.add(bottomAccent);

    const leftAccent = new THREE.SpotLight(0x7ec8ff, 1.6, 210, Math.PI / 7, 0.35, 1.3);
    leftAccent.position.set(-26, 4, 18);
    leftAccent.target = shipGroup;
    scene.add(leftAccent);
    scene.add(leftAccent.target);

    const rightAccent = new THREE.SpotLight(0xffb98d, 1.5, 210, Math.PI / 7, 0.35, 1.3);
    rightAccent.position.set(24, -3, 20);
    rightAccent.target = shipGroup;
    scene.add(rightAccent);
    scene.add(rightAccent.target);

    const shipHeadLight = new THREE.SpotLight(0xb9dcff, 3.4, 190, Math.PI / 6, 0.32, 1.5);
    shipHeadLight.position.set(2.5, 0.15, 0);
    shipHeadLight.target.position.set(35, 0, -40);
    shipGroup.add(shipHeadLight);
    shipGroup.add(shipHeadLight.target);

    const shipFillLeft = new THREE.PointLight(0x89beff, 1.7, 24, 2);
    shipFillLeft.position.set(0.2, 1.2, 1.4);
    shipGroup.add(shipFillLeft);

    const shipFillRight = new THREE.PointLight(0x89beff, 1.7, 24, 2);
    shipFillRight.position.set(0.2, -1.2, 1.4);
    shipGroup.add(shipFillRight);

    const shipRim = new THREE.PointLight(0xff9f6d, 2.2, 28, 2);
    shipRim.position.set(-3.8, 0, 0);
    shipGroup.add(shipRim);

    const shipTopLight = new THREE.PointLight(0xc79dff, 1.6, 20, 2);
    shipTopLight.position.set(0.2, 1.8, 0.4);
    shipGroup.add(shipTopLight);

    const shipBottomLight = new THREE.PointLight(0x5ec2ff, 1.45, 20, 2);
    shipBottomLight.position.set(0.2, -1.8, 0.4);
    shipGroup.add(shipBottomLight);

    const shipNoseAccent = new THREE.PointLight(0xe7f3ff, 1.4, 16, 2);
    shipNoseAccent.position.set(3.15, 0, 0);
    shipGroup.add(shipNoseAccent);

    const pulseLights = [topAccent, bottomAccent, leftAccent, rightAccent];
    shipGroup.userData.pulseLights = pulseLights;
}

function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const delta = Math.min(clock.getDelta(), 0.04);

    ship.position.y = Math.sin(elapsed * 1.65) * 0.5;
    ship.position.x = Math.sin(elapsed * 0.6) * 0.45;
    ship.rotation.z = Math.sin(elapsed * 1.9) * 0.08;
    ship.rotation.x = Math.sin(elapsed * 1.1) * 0.04;
    ship.rotation.y = Math.sin(elapsed * 0.75) * 0.12;

    const pulseLights = ship.userData.pulseLights ?? [];
    for (let i = 0; i < pulseLights.length; i += 1) {
        const light = pulseLights[i];
        const base = 1.2 + i * 0.08;
        light.intensity = base + Math.sin(elapsed * (1.4 + i * 0.35)) * 0.35;
    }

    for (const planet of planets) {
        planet.rotation.y += delta * 0.22;
    }

    for (const item of debris) {
        item.mesh.position.z += item.speed * delta;
        item.mesh.rotation.x += item.spin.x * delta;
        item.mesh.rotation.y += item.spin.y * delta;
        item.mesh.rotation.z += item.spin.z * delta;

        if (item.mesh.position.z > 26) {
            resetMovingObject(item.mesh, 240, 1000, -42, 42);
        }
    }

    for (const meteor of meteors) {
        meteor.mesh.position.z += meteor.speed * delta;
        meteor.mesh.position.x += meteor.driftX * delta * 0.2;
        meteor.mesh.rotation.x += meteor.spin.x * delta;
        meteor.mesh.rotation.y += meteor.spin.y * delta;
        meteor.mesh.rotation.z += meteor.spin.z * delta;

        if (meteor.mesh.position.z > 30) {
            resetMovingObject(meteor.mesh, 260, 1100, -58, 58);
            meteor.mesh.position.x += (Math.random() > 0.5 ? 1 : -1) * 14;
        }
    }

    for (const hazard of hazards) {
        hazard.mesh.position.z += hazard.speed * delta;
        const pulse = 0.8 + Math.sin(elapsed * hazard.pulseSpeed) * 0.2;
        hazard.mesh.scale.setScalar(pulse);

        if (hazard.mesh.position.z > 24) {
            resetMovingObject(hazard.mesh, 280, 1300, -36, 36);
        }
    }

    const cameraTargetZ = ship.position.z - 10;
    camera.position.lerp(
        new THREE.Vector3(ship.position.x * 1.4, 3.1 + ship.position.y * 0.8, 19.5 + Math.sin(elapsed * 0.9) * 0.5),
        0.05
    );
    camLookAt.set(ship.position.x * 0.35, ship.position.y * 0.3, cameraTargetZ);
    camera.lookAt(camLookAt);

    composer.render();
}

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});

animate();