import * as THREE from "three";
import { resetMovingObject } from "../objects/environment.js";

export function updateScene(state, elapsed, delta) {
    const { ship, planets, debris, meteors, hazards, camera, camLookAt, controls, flightControls } = state;

    const idleX = Math.sin(elapsed * 0.6) * 0.45;
    const idleY = Math.sin(elapsed * 1.65) * 0.5;

    if (flightControls) {
        const axisX = (flightControls.keys.ArrowRight ? 1 : 0) - (flightControls.keys.ArrowLeft ? 1 : 0);
        const axisY = (flightControls.keys.ArrowUp ? 1 : 0) - (flightControls.keys.ArrowDown ? 1 : 0);

        flightControls.velocity.x += axisX * flightControls.acceleration * delta;
        flightControls.velocity.y += axisY * flightControls.acceleration * delta;
        flightControls.velocity.multiplyScalar(flightControls.damping);
        flightControls.velocity.clampLength(0, flightControls.maxSpeed);

        flightControls.drift.x += flightControls.velocity.x * delta;
        flightControls.drift.y += flightControls.velocity.y * delta;
        flightControls.drift.x = THREE.MathUtils.clamp(
            flightControls.drift.x,
            -flightControls.bounds.x,
            flightControls.bounds.x
        );
        flightControls.drift.y = THREE.MathUtils.clamp(
            flightControls.drift.y,
            -flightControls.bounds.y,
            flightControls.bounds.y
        );
    }

    const driftX = flightControls ? flightControls.drift.x : 0;
    const driftY = flightControls ? flightControls.drift.y : 0;

    ship.position.x = idleX + driftX;
    ship.position.y = idleY + driftY;
    ship.rotation.z = Math.sin(elapsed * 1.9) * 0.08 - driftX * 0.06;
    ship.rotation.x = Math.sin(elapsed * 1.1) * 0.04 - driftY * 0.05;
    ship.rotation.y = Math.sin(elapsed * 0.75) * 0.12 + driftX * 0.03;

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
    camLookAt.set(ship.position.x * 0.35, ship.position.y * 0.3, cameraTargetZ);

    if (controls) {
        controls.target.lerp(camLookAt, 0.09);
        return;
    }

    camera.position.lerp(
        new THREE.Vector3(ship.position.x * 1.4, 3.1 + ship.position.y * 0.8, 19.5 + Math.sin(elapsed * 0.9) * 0.5),
        0.05
    );
    camera.lookAt(camLookAt);
}
