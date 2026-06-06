import * as THREE from 'three';

// Car Simulator with Advanced AI
class CarSimulator {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.car = null;
        this.road = null;
        this.obstacles = [];
        this.aiEnabled = false;
        this.engineRunning = false;
        
        // Car physics
        this.speed = 0;
        this.maxSpeed = 200;
        this.acceleration = 0.5;
        this.braking = 1.2;
        this.friction = 0.98;
        this.steeringAngle = 0;
        this.maxSteering = 0.04;
        
        // Game state
        this.distance = 0;
        this.startTime = 0;
        this.keys = {};
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }
    
    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 100, 500);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 5, -10);
        this.camera.lookAt(0, 0, 10);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: document.getElementById('gameCanvas'),
            antialias: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(50, 100, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // Create environment
        this.createRoad();
        this.createCar();
        this.createEnvironment();
        this.generateObstacles();
    }
    
    createRoad() {
        // Main road
        const roadGeometry = new THREE.PlaneGeometry(20, 1000);
        const roadMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x333333,
            roughness: 0.8
        });
        this.road = new THREE.Mesh(roadGeometry, roadMaterial);
        this.road.rotation.x = -Math.PI / 2;
        this.road.receiveShadow = true;
        this.scene.add(this.road);
        
        // Road markings
        const markingGeometry = new THREE.PlaneGeometry(0.5, 1000);
        const markingMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
        
        for (let i = -2; i <= 2; i += 2) {
            const marking = new THREE.Mesh(markingGeometry, markingMaterial);
            marking.rotation.x = -Math.PI / 2;
            marking.position.set(i * 5, 0.01, 0);
            this.scene.add(marking);
        }
        
        // Grass on sides
        const grassGeometry = new THREE.PlaneGeometry(200, 1000);
        const grassMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x228b22,
            roughness: 1
        });
        
        const leftGrass = new THREE.Mesh(grassGeometry, grassMaterial);
        leftGrass.rotation.x = -Math.PI / 2;
        leftGrass.position.set(-110, -0.1, 0);
        this.scene.add(leftGrass);
        
        const rightGrass = new THREE.Mesh(grassGeometry, grassMaterial);
        rightGrass.rotation.x = -Math.PI / 2;
        rightGrass.position.set(110, -0.1, 0);
        this.scene.add(rightGrass);
    }
    
    createCar() {
        const carGroup = new THREE.Group();
        
        // Car body
        const bodyGeometry = new THREE.BoxGeometry(2, 1, 4);
        const bodyMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xff0000,
            metalness: 0.7,
            roughness: 0.3
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.5;
        body.castShadow = true;
        carGroup.add(body);
        
        // Car cabin
        const cabinGeometry = new THREE.BoxGeometry(1.8, 0.8, 2.5);
        const cabinMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x333333,
            metalness: 0.9,
            roughness: 0.1
        });
        const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
        cabin.position.set(0, 1.2, -0.2);
        cabin.castShadow = true;
        carGroup.add(cabin);
        
        // Wheels
        const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
        const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x111111 });
        
        const wheelPositions = [
            [-1.1, 0.4, 1.2],
            [1.1, 0.4, 1.2],
            [-1.1, 0.4, -1.2],
            [1.1, 0.4, -1.2]
        ];
        
        wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(...pos);
            wheel.castShadow = true;
            carGroup.add(wheel);
        });
        
        // Headlights
        const headlightGeometry = new THREE.SphereGeometry(0.2, 8, 8);
        const headlightMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xffff00,
            emissive: 0xffff00,
            emissiveIntensity: 0.5
        });
        
        const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        leftHeadlight.position.set(-0.7, 0.6, 2);
        carGroup.add(leftHeadlight);
        
        const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        rightHeadlight.position.set(0.7, 0.6, 2);
        carGroup.add(rightHeadlight);
        
        this.car = carGroup;
        this.scene.add(this.car);
    }
    
    createEnvironment() {
        // Trees
        for (let i = 0; i < 50; i++) {
            const tree = this.createTree();
            const side = Math.random() > 0.5 ? 1 : -1;
            const x = side * (30 + Math.random() * 70);
            const z = (Math.random() - 0.5) * 800;
            tree.position.set(x, 0, z);
            this.scene.add(tree);
        }
        
        // Buildings in distance
        for (let i = 0; i < 20; i++) {
            const building = this.createBuilding();
            const side = Math.random() > 0.5 ? 1 : -1;
            const x = side * (80 + Math.random() * 50);
            const z = (Math.random() - 0.5) * 600;
            building.position.set(x, 0, z);
            this.scene.add(building);
        }
    }
    
    createTree() {
        const treeGroup = new THREE.Group();
        
        // Trunk
        const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.8, 3, 8);
        const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 1.5;
        trunk.castShadow = true;
        treeGroup.add(trunk);
        
        // Foliage
        const foliageGeometry = new THREE.SphereGeometry(2, 8, 8);
        const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x228b22 });
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
        foliage.position.y = 4;
        foliage.castShadow = true;
        treeGroup.add(foliage);
        
        return treeGroup;
    }
    
    createBuilding() {
        const height = 10 + Math.random() * 30;
        const geometry = new THREE.BoxGeometry(10, height, 10);
        const material = new THREE.MeshStandardMaterial({ 
            color: Math.random() * 0xffffff,
            metalness: 0.5,
            roughness: 0.7
        });
        const building = new THREE.Mesh(geometry, material);
        building.position.y = height / 2;
        building.castShadow = true;
        return building;
    }
    
    generateObstacles() {
        // Generate traffic cars
        for (let i = 0; i < 15; i++) {
            const obstacle = this.createObstacle();
            const lane = (Math.floor(Math.random() * 3) - 1) * 5;
            const z = 50 + i * 80 + Math.random() * 40;
            obstacle.position.set(lane, 0, z);
            obstacle.userData = {
                speed: 5 + Math.random() * 10,
                lane: lane
            };
            this.obstacles.push(obstacle);
            this.scene.add(obstacle);
        }
    }
    
    createObstacle() {
        const obstacleGroup = new THREE.Group();
        
        // Simple car shape for obstacles
        const bodyGeometry = new THREE.BoxGeometry(2, 1, 4);
        const colors = [0x0066ff, 0x00cc00, 0xff6600, 0xcc00cc, 0x666666];
        const color = colors[Math.floor(Math.random() * colors.length)];
        const bodyMaterial = new THREE.MeshStandardMaterial({ color });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.5;
        body.castShadow = true;
        obstacleGroup.add(body);
        
        return obstacleGroup;
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.code] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.code] = false;
        });
        
        // Button controls
        document.getElementById('startBtn').addEventListener('click', () => {
            this.toggleEngine();
        });
        
        document.getElementById('aiBtn').addEventListener('click', () => {
            this.toggleAI();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    toggleEngine() {
        this.engineRunning = !this.engineRunning;
        const btn = document.getElementById('startBtn');
        if (this.engineRunning) {
            btn.textContent = 'Stop Engine';
            btn.classList.add('active');
            this.startTime = Date.now();
        } else {
            btn.textContent = 'Start Engine';
            btn.classList.remove('active');
            this.speed = 0;
        }
    }
    
    toggleAI() {
        this.aiEnabled = !this.aiEnabled;
        const btn = document.getElementById('aiBtn');
        const status = document.getElementById('aiStatus');
        
        if (this.aiEnabled) {
            btn.textContent = 'Disable AI';
            btn.classList.add('active');
            status.innerHTML = '<div class="status-indicator" style="background: #00ff88;"></div><span>AI: Active</span>';
        } else {
            btn.textContent = 'Enable AI';
            btn.classList.remove('active');
            status.innerHTML = '<div class="status-indicator"></div><span>AI: Manual Mode</span>';
        }
    }
    
    resetGame() {
        this.speed = 0;
        this.distance = 0;
        this.car.position.set(0, 0, 0);
        this.car.rotation.set(0, 0, 0);
        this.steeringAngle = 0;
        
        // Reset obstacles
        this.obstacles.forEach(obs => this.scene.remove(obs));
        this.obstacles = [];
        this.generateObstacles();
        
        if (this.engineRunning) {
            this.startTime = Date.now();
        }
    }
    
    updatePhysics() {
        if (!this.engineRunning) return;
        
        if (this.aiEnabled) {
            this.updateAI();
        } else {
            // Manual control
            if (this.keys['w'] || this.keys['arrowup']) {
                this.speed += this.acceleration;
            }
            if (this.keys['s'] || this.keys['arrowdown']) {
                this.speed -= this.braking;
            }
            if (this.keys['a'] || this.keys['arrowleft']) {
                this.steeringAngle = Math.min(this.steeringAngle + 0.002, this.maxSteering);
            } else if (this.keys['d'] || this.keys['arrowright']) {
                this.steeringAngle = Math.max(this.steeringAngle - 0.002, -this.maxSteering);
            } else {
                this.steeringAngle *= 0.9;
            }
        }
        
        // Apply friction
        this.speed *= this.friction;
        
        // Clamp speed
        this.speed = Math.max(0, Math.min(this.speed, this.maxSpeed));
        
        // Update car position
        this.car.position.z += this.speed * 0.01;
        this.car.rotation.y = this.steeringAngle;
        
        // Update distance
        this.distance += this.speed * 0.00001;
        
        // Move obstacles relative to car
        this.obstacles.forEach(obs => {
            obs.position.z -= this.speed * 0.01 - obs.userData.speed * 0.01;
            
            // Loop obstacles
            if (obs.position.z < -50) {
                obs.position.z = 800;
                obs.userData.speed = 5 + Math.random() * 10;
            }
        });
        
        // Move environment
        this.road.position.z = this.car.position.z;
        
        // Camera follow
        this.camera.position.z = this.car.position.z - 10;
        this.camera.position.x = this.car.position.x * 0.3;
        this.camera.lookAt(
            this.car.position.x * 0.5,
            this.car.position.y + 2,
            this.car.position.z + 10
        );
    }
    
    updateAI() {
        // Advanced AI behavior
        let targetSpeed = this.maxSpeed * 0.7;
        let avoidDirection = 0;
        
        // Check for obstacles ahead
        const detectionRange = 50;
        const carLane = Math.round(this.car.position.x / 5) * 5;
        
        this.obstacles.forEach(obs => {
            const distZ = obs.position.z - this.car.position.z;
            const distX = Math.abs(obs.position.x - this.car.position.x);
            
            if (distZ > 0 && distZ < detectionRange && distX < 3) {
                // Obstacle detected
                targetSpeed = this.maxSpeed * 0.3;
                
                // Determine avoidance direction
                if (obs.position.x > this.car.position.x) {
                    avoidDirection = -1;
                } else {
                    avoidDirection = 1;
                }
            }
        });
        
        // Adjust speed
        if (this.speed < targetSpeed) {
            this.speed += this.acceleration * 0.5;
        } else {
            this.speed -= this.braking * 0.3;
        }
        
        // Steering
        if (avoidDirection !== 0) {
            this.steeringAngle = avoidDirection * this.maxSteering;
        } else {
            // Return to center lane
            const laneCenter = carLane;
            if (Math.abs(this.car.position.x - laneCenter) > 0.5) {
                this.steeringAngle = (laneCenter - this.car.position.x) * 0.01;
            } else {
                this.steeringAngle *= 0.9;
            }
        }
        
        this.steeringAngle = Math.max(-this.maxSteering, Math.min(this.maxSteering, this.steeringAngle));
    }
    
    updateHUD() {
        // Speed
        document.getElementById('speedValue').textContent = Math.floor(this.speed * 3.6);
        
        // Gear
        let gear = 'N';
        if (this.speed > 0) {
            if (this.speed < 30) gear = '1';
            else if (this.speed < 60) gear = '2';
            else if (this.speed < 90) gear = '3';
            else if (this.speed < 120) gear = '4';
            else if (this.speed < 150) gear = '5';
            else gear = '6';
        }
        document.getElementById('gearIndicator').textContent = gear;
        
        // Distance
        document.getElementById('distanceValue').textContent = this.distance.toFixed(1) + ' km';
        
        // Time
        if (this.engineRunning) {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const seconds = (elapsed % 60).toString().padStart(2, '0');
            document.getElementById('timeValue').textContent = `${minutes}:${seconds}`;
        }
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.updatePhysics();
        this.updateHUD();
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the simulator when page loads
window.addEventListener('load', () => {
    new CarSimulator();
});
