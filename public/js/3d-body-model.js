// 3D Body Model with Three.js
class BodyModel3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.bodyMesh = null;
        this.muscles = new Map();
        this.selectedMuscle = null;
        this.isInitialized = false;
        
        this.init();
    }

    init() {
        const container = document.getElementById('body-3d-container');
        if (!container) return;

        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf0f0f0);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(75, 400/600, 0.1, 1000);
        this.camera.position.set(0, 0, 5);

        // Renderer setup
        const canvas = document.getElementById('body-3d-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(400, 600);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Lighting
        this.setupLighting();

        // Create body model
        this.createBodyModel();

        // Controls
        this.setupControls();

        // Start render loop
        this.animate();

        this.isInitialized = true;
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);

        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        this.scene.add(directionalLight);

        // Point light for highlights
        const pointLight = new THREE.PointLight(0xffffff, 0.5);
        pointLight.position.set(-10, 10, 10);
        this.scene.add(pointLight);
    }

    createBodyModel() {
        // Create simplified human body using basic geometries
        const bodyGroup = new THREE.Group();

        // Head
        const headGeometry = new THREE.SphereGeometry(0.4, 16, 16);
        const headMaterial = new THREE.MeshLambertMaterial({ color: 0xfdbcb4 });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 2.2;
        bodyGroup.add(head);

        // Torso
        const torsoGeometry = new THREE.CylinderGeometry(0.6, 0.8, 1.8, 8);
        const torsoMaterial = new THREE.MeshLambertMaterial({ color: 0xfdbcb4 });
        const torso = new THREE.Mesh(torsoGeometry, torsoMaterial);
        torso.position.y = 0.5;
        bodyGroup.add(torso);

        // Arms
        this.createArm(bodyGroup, -1.2, 1.2, 'left');
        this.createArm(bodyGroup, 1.2, 1.2, 'right');

        // Legs
        this.createLeg(bodyGroup, -0.4, -0.8, 'left');
        this.createLeg(bodyGroup, 0.4, -0.8, 'right');

        // Create muscle overlays
        this.createMuscleOverlays(bodyGroup);

        this.scene.add(bodyGroup);
        this.bodyMesh = bodyGroup;
    }

    createArm(parent, x, y, side) {
        // Upper arm
        const upperArmGeometry = new THREE.CylinderGeometry(0.15, 0.18, 0.8, 8);
        const armMaterial = new THREE.MeshLambertMaterial({ color: 0xfdbcb4 });
        const upperArm = new THREE.Mesh(upperArmGeometry, armMaterial);
        upperArm.position.set(x, y - 0.2, 0);
        parent.add(upperArm);

        // Forearm
        const forearmGeometry = new THREE.CylinderGeometry(0.12, 0.15, 0.7, 8);
        const forearm = new THREE.Mesh(forearmGeometry, armMaterial);
        forearm.position.set(x, y - 0.8, 0);
        parent.add(forearm);

        // Hand
        const handGeometry = new THREE.SphereGeometry(0.12, 8, 8);
        const hand = new THREE.Mesh(handGeometry, armMaterial);
        hand.position.set(x, y - 1.3, 0);
        parent.add(hand);
    }

    createLeg(parent, x, y, side) {
        // Thigh
        const thighGeometry = new THREE.CylinderGeometry(0.18, 0.22, 1.0, 8);
        const legMaterial = new THREE.MeshLambertMaterial({ color: 0xfdbcb4 });
        const thigh = new THREE.Mesh(thighGeometry, legMaterial);
        thigh.position.set(x, y - 0.3, 0);
        parent.add(thigh);

        // Calf
        const calfGeometry = new THREE.CylinderGeometry(0.15, 0.18, 0.8, 8);
        const calf = new THREE.Mesh(calfGeometry, legMaterial);
        calf.position.set(x, y - 1.0, 0);
        parent.add(calf);

        // Foot
        const footGeometry = new THREE.BoxGeometry(0.3, 0.1, 0.6);
        const foot = new THREE.Mesh(footGeometry, legMaterial);
        foot.position.set(x, y - 1.5, 0.2);
        parent.add(foot);
    }

    createMuscleOverlays(parent) {
        const muscles = [
            { name: 'Chest', position: [0, 1.2, 0.4], size: [0.8, 0.4, 0.2], color: 0xff6b6b },
            { name: 'Shoulders', position: [0, 1.6, 0], size: [1.8, 0.3, 0.3], color: 0x4ecdc4 },
            { name: 'Biceps', position: [1.2, 0.8, 0.2], size: [0.3, 0.6, 0.3], color: 0x45b7d1 },
            { name: 'Triceps', position: [1.2, 0.8, -0.2], size: [0.3, 0.6, 0.3], color: 0x96ceb4 },
            { name: 'Abs', position: [0, 0.8, 0.4], size: [0.6, 0.8, 0.2], color: 0xfeca57 },
            { name: 'Quadriceps', position: [0, -0.8, 0.2], size: [0.8, 1.0, 0.4], color: 0xff9ff3 },
            { name: 'Hamstrings', position: [0, -0.8, -0.2], size: [0.8, 1.0, 0.4], color: 0x54a0ff },
            { name: 'Calves', position: [0, -1.4, 0], size: [0.6, 0.6, 0.4], color: 0x5f27cd }
        ];

        muscles.forEach(muscle => {
            const geometry = new THREE.BoxGeometry(...muscle.size);
            const material = new THREE.MeshLambertMaterial({ 
                color: muscle.color, 
                transparent: true, 
                opacity: 0.3,
                visible: false
            });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(...muscle.position);
            mesh.userData = { muscleName: muscle.name };
            
            parent.add(mesh);
            this.muscles.set(muscle.name, mesh);
        });
    }

    setupControls() {
        const canvas = document.getElementById('body-3d-canvas');
        
        // Mouse interaction
        canvas.addEventListener('click', (event) => this.onMouseClick(event));
        canvas.addEventListener('mousemove', (event) => this.onMouseMove(event));

        // Control buttons
        document.getElementById('rotate-left')?.addEventListener('click', () => {
            this.bodyMesh.rotation.y += Math.PI / 4;
        });

        document.getElementById('rotate-right')?.addEventListener('click', () => {
            this.bodyMesh.rotation.y -= Math.PI / 4;
        });

        document.getElementById('reset-view')?.addEventListener('click', () => {
            this.bodyMesh.rotation.set(0, 0, 0);
            this.camera.position.set(0, 0, 5);
        });
    }

    onMouseClick(event) {
        const rect = event.target.getBoundingClientRect();
        const mouse = new THREE.Vector2();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);

        const intersects = raycaster.intersectObjects(Array.from(this.muscles.values()));
        
        if (intersects.length > 0) {
            const muscleName = intersects[0].object.userData.muscleName;
            this.selectMuscle(muscleName);
        }
    }

    onMouseMove(event) {
        const rect = event.target.getBoundingClientRect();
        const mouse = new THREE.Vector2();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);

        const intersects = raycaster.intersectObjects(Array.from(this.muscles.values()));
        
        // Reset all muscle opacities
        this.muscles.forEach(muscle => {
            if (muscle !== this.selectedMuscle) {
                muscle.material.opacity = 0.3;
            }
        });

        // Highlight hovered muscle
        if (intersects.length > 0) {
            const hoveredMuscle = intersects[0].object;
            if (hoveredMuscle !== this.selectedMuscle) {
                hoveredMuscle.material.opacity = 0.6;
            }
            document.body.style.cursor = 'pointer';
        } else {
            document.body.style.cursor = 'default';
        }
    }

    selectMuscle(muscleName) {
        // Reset previous selection
        if (this.selectedMuscle) {
            this.selectedMuscle.material.opacity = 0.3;
            this.selectedMuscle.material.visible = false;
        }

        // Select new muscle
        const muscle = this.muscles.get(muscleName);
        if (muscle) {
            this.selectedMuscle = muscle;
            muscle.material.visible = true;
            muscle.material.opacity = 0.8;

            // Trigger muscle selection in main app
            const muscleDropdown = document.getElementById('muscle-dropdown');
            if (muscleDropdown) {
                muscleDropdown.value = muscleName;
                muscleDropdown.dispatchEvent(new Event('change'));
            }

            // Show muscle label
            this.showMuscleLabel(muscleName);
        }
    }

    showMuscleLabel(muscleName) {
        const labelsContainer = document.getElementById('muscle-labels');
        labelsContainer.innerHTML = `<div class="muscle-label active">${muscleName}</div>`;
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Auto-rotate when not interacting
        if (this.bodyMesh && !this.selectedMuscle) {
            this.bodyMesh.rotation.y += 0.005;
        }

        this.renderer.render(this.scene, this.camera);
    }

    resize() {
        if (this.renderer && this.camera) {
            this.renderer.setSize(400, 600);
            this.camera.aspect = 400 / 600;
            this.camera.updateProjectionMatrix();
        }
    }
}

// Initialize 3D body model when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Three.js to load
    setTimeout(() => {
        if (typeof THREE !== 'undefined') {
            new BodyModel3D();
        }
    }, 100);
});
