let currentInput = '0';
let operator = null;
let previousInput = null;

// Three.js Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('scene-container').appendChild(renderer.domElement);

// Create floating geometric shapes
const geometry1 = new THREE.TorusGeometry(10, 3, 16, 100);
const geometry2 = new THREE.OctahedronGeometry(8);
const geometry3 = new THREE.IcosahedronGeometry(6);

const material = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.1,
    wireframe: true
});

const torus = new THREE.Mesh(geometry1, material);
const octahedron = new THREE.Mesh(geometry2, material);
const icosahedron = new THREE.Mesh(geometry3, material);

torus.position.set(-20, 10, -30);
octahedron.position.set(20, -10, -40);
icosahedron.position.set(0, 15, -35);

scene.add(torus);
scene.add(octahedron);
scene.add(icosahedron);

// Lighting
const light1 = new THREE.PointLight(0xffffff, 1, 100);
light1.position.set(10, 10, 10);
scene.add(light1);

const light2 = new THREE.PointLight(0xff00ff, 0.5, 100);
light2.position.set(-10, -10, 10);
scene.add(light2);

camera.position.z = 30;

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    torus.rotation.x += 0.005;
    torus.rotation.y += 0.005;
    
    octahedron.rotation.x += 0.003;
    octahedron.rotation.y += 0.007;
    
    icosahedron.rotation.x += 0.004;
    icosahedron.rotation.z += 0.004;
    
    renderer.render(scene, camera);
}

animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Calculator Functions
function updateDisplay() {
    document.getElementById('display').textContent = currentInput;
}

function appendNumber(num) {
    if (currentInput === '0' || currentInput === 'Error') {
        currentInput = num;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function appendOperator(op) {
    if (operator !== null) {
        calculate();
    }
    previousInput = parseFloat(currentInput);
    operator = op;
    currentInput = '0';
}

function calculate() {
    if (operator === null || previousInput === null) return;
    
    const current = parseFloat(currentInput);
    let result;
    
    try {
        switch(operator) {
            case '+':
                result = previousInput + current;
                break;
            case '-':
                result = previousInput - current;
                break;
            case '*':
                result = previousInput * current;
                break;
            case '/':
                if (current === 0) throw new Error('Division by zero');
                result = previousInput / current;
                break;
            case '%':
                result = previousInput % current;
                break;
        }
        
        currentInput = result.toString();
        if (currentInput.length > 12) {
            currentInput = parseFloat(currentInput).toExponential(6);
        }
    } catch (error) {
        currentInput = 'Error';
    }
    
    operator = null;
    previousInput = null;
    updateDisplay();
}

function clearDisplay() {
    currentInput = '0';
    operator = null;
    previousInput = null;
    updateDisplay();
}

function deleteLast() {
    if (currentInput.length > 1 && currentInput !== 'Error') {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === '.') appendNumber('.');
    if (e.key === '+') appendOperator('+');
    if (e.key === '-') appendOperator('-');
    if (e.key === '*') appendOperator('*');
    if (e.key === '/') { e.preventDefault(); appendOperator('/'); }
    if (e.key === '%') appendOperator('%');
    if (e.key === 'Enter') calculate();
    if (e.key === 'Escape') clearDisplay();
    if (e.key === 'Backspace') deleteLast();
});
