import * as THREE from "three";

export function createStarField(scene) {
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

export function createPlanets(scene) {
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

export function createDebrisField(scene, count) {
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

export function createMeteors(scene, count) {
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

export function createHazards(scene, count) {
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

export function resetMovingObject(mesh, zNear, zFar, yMin, yMax) {
    mesh.position.set(
        (Math.random() - 0.5) * 90,
        yMin + Math.random() * (yMax - yMin),
        -zNear - Math.random() * zFar
    );
}
