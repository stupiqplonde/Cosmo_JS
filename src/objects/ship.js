import * as THREE from "three";

export function createShip() {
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
