import * as THREE from "three";

export function addLighting(scene, shipGroup) {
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

    const rim = new THREE.DirectionalLight(0xbe74ff, 1.8, 240, Math.PI / 6, 0.4, 1.2);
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

    const shipRim = new THREE.DirectionalLight(0xff9f6d, 2.2, 28, 2);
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

    shipGroup.userData.pulseLights = [topAccent, bottomAccent, leftAccent, rightAccent];
}
