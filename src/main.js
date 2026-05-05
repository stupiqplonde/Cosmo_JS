import * as THREE from "three";
import { createCore, handleResize } from "./core/setup.js";
import { createShip } from "./objects/ship.js";
import {
    createStarField,
    createPlanets,
    createDebrisField,
    createMeteors,
    createHazards
} from "./objects/environment.js";
import { addLighting } from "./lighting/lights.js";
import { updateScene } from "./animation/updateScene.js";

const { scene, camera, renderer, composer } = createCore();
const clock = new THREE.Clock();
const camLookAt = new THREE.Vector3();

const ship = createShip();
scene.add(ship);

createStarField(scene);
const planets = createPlanets(scene);
const debris = createDebrisField(scene, 250);
const meteors = createMeteors(scene, 22);
const hazards = createHazards(scene, 26);

addLighting(scene, ship);

const flightControls = {
    keys: {
        ArrowLeft: false,
        ArrowRight: false,
        ArrowUp: false,
        ArrowDown: false
    },
    velocity: new THREE.Vector2(),
    drift: new THREE.Vector2(),
    acceleration: 16,
    damping: 0.9,
    maxSpeed: 7.5,
    bounds: {
        x: 8,
        y: 5
    }
};

const state = { ship, planets, debris, meteors, hazards, camera, camLookAt, flightControls };

function updateKeyState(event, isPressed) {
    if (!(event.key in flightControls.keys)) {
        return;
    }

    event.preventDefault();
    flightControls.keys[event.key] = isPressed;
}

window.addEventListener("keydown", (event) => updateKeyState(event, true));
window.addEventListener("keyup", (event) => updateKeyState(event, false));

function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const delta = Math.min(clock.getDelta(), 0.04);

    updateScene(state, elapsed, delta);
    composer.render();
}

window.addEventListener("resize", () => {
    handleResize(camera, renderer, composer);
});

animate();
