let currentInput = '0';
let operator = null;
let previousInput = null;
let expression = '';
let scientificMode = false;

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
    document.getElementById('expression').textContent = expression;
}

function toggleMode() {
    scientificMode = !scientificMode;
    const panel = document.getElementById('scientificPanel');
    const btn = document.getElementById('modeBtn');
    
    if (scientificMode) {
        panel.classList.add('active');
        btn.textContent = 'Basic';
    } else {
        panel.classList.remove('active');
        btn.textContent = 'Scientific';
    }
}

function appendNumber(num) {
    if (currentInput === '0' || currentInput === 'Error') {
        currentInput = num;
    } else if (currentInput.length < 15) {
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
    expression = `${previousInput} ${op}`;
    currentInput = '0';
    updateDisplay();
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
        
        currentInput = formatResult(result);
    } catch (error) {
        currentInput = 'Error';
    }
    
    expression = '';
    operator = null;
    previousInput = null;
    updateDisplay();
}

function formatResult(num) {
    if (isNaN(num) || !isFinite(num)) return 'Error';
    let result = num.toString();
    if (result.length > 12) {
        result = parseFloat(num).toExponential(6);
    }
    return result;
}

function clearDisplay() {
    currentInput = '0';
    operator = null;
    previousInput = null;
    expression = '';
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

function toggleSign() {
    if (currentInput !== '0' && currentInput !== 'Error') {
        currentInput = (parseFloat(currentInput) * -1).toString();
        updateDisplay();
    }
}

function scientificFunc(func) {
    const num = parseFloat(currentInput);
    let result;
    
    try {
        switch(func) {
            case 'sin':
                result = Math.sin(num * Math.PI / 180);
                break;
            case 'cos':
                result = Math.cos(num * Math.PI / 180);
                break;
            case 'tan':
                result = Math.tan(num * Math.PI / 180);
                break;
            case 'log':
                if (num <= 0) throw new Error('Invalid input');
                result = Math.log10(num);
                break;
            case 'ln':
                if (num <= 0) throw new Error('Invalid input');
                result = Math.log(num);
                break;
            case 'sqrt':
                if (num < 0) throw new Error('Invalid input');
                result = Math.sqrt(num);
                break;
            case 'pow':
                result = Math.pow(num, 2);
                break;
            case 'cube':
                result = Math.pow(num, 3);
                break;
            case 'exp':
                result = Math.exp(num);
                break;
            case 'abs':
                result = Math.abs(num);
                break;
            case 'factorial':
                if (num < 0 || !Number.isInteger(num)) throw new Error('Invalid input');
                result = factorial(num);
                break;
            case 'inverse':
                if (num === 0) throw new Error('Division by zero');
                result = 1 / num;
                break;
        }
        
        currentInput = formatResult(result);
    } catch (error) {
        currentInput = 'Error';
    }
    
    updateDisplay();
}

function factorial(n) {
    if (n > 170) throw new Error('Number too large');
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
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
