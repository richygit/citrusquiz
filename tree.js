// Fruit emoji mapping
const fruitEmojis = {
    'Orange': '🍊',
    'Grapefruit': '🍈',
    'Lemon': '🍋',
    'Lime': '🍋',
    'Tangerine': '🍊',
    'Clementine': '🍊',
    'Blood Orange': '🍊',
    'Yuzu': '🍋',
    'Kumquat': '🍊',
    'Calamondin': '🍊',
    'Tangelo': '🍊',
    'Ugli Fruit': '🍊',
    'Mandarin': '🍊',
    'Pomelo': '🍈',
    'Citron': '🍋',
    'Key Lime': '🍋',
    'Sour Orange': '🍊',
    'Sweet Orange': '🍊',
    'Ichang Papeda': '🍋',
    'Fortunella': '🍊'
};

// Helper function to get fruit emoji
function getFruitEmoji(fruitName) {
    return fruitEmojis[fruitName] || '🍊';
}

// Citrus fruit data (same as quiz.js)
const citrusData = [
    { name: 'Orange', parents: ['Mandarin', 'Pomelo'], isBase: false },
    { name: 'Grapefruit', parents: ['Sweet Orange', 'Pomelo'], isBase: false },
    { name: 'Lemon', parents: ['Sour Orange', 'Citron'], isBase: false },
    { name: 'Lime', parents: ['Key Lime', 'Lemon'], isBase: false },
    { name: 'Tangerine', parents: ['Mandarin', 'Sweet Orange'], isBase: false },
    { name: 'Clementine', parents: ['Mandarin', 'Sweet Orange'], isBase: false },
    { name: 'Blood Orange', parents: ['Sweet Orange', 'Pomelo'], isBase: false },
    { name: 'Yuzu', parents: ['Ichang Papeda', 'Mandarin'], isBase: false },
    { name: 'Kumquat', parents: ['Fortunella', 'Mandarin'], isBase: false },
    { name: 'Calamondin', parents: ['Kumquat', 'Mandarin'], isBase: false },
    { name: 'Tangelo', parents: ['Tangerine', 'Grapefruit'], isBase: false },
    { name: 'Ugli Fruit', parents: ['Tangerine', 'Grapefruit'], isBase: false },
    { name: 'Mandarin', parents: [], isBase: true },
    { name: 'Pomelo', parents: [], isBase: true },
    { name: 'Citron', parents: [], isBase: true },
    { name: 'Key Lime', parents: [], isBase: true },
    { name: 'Sour Orange', parents: ['Mandarin', 'Pomelo'], isBase: false },
    { name: 'Sweet Orange', parents: ['Mandarin', 'Pomelo'], isBase: false },
    { name: 'Ichang Papeda', parents: [], isBase: true },
    { name: 'Fortunella', parents: [], isBase: true }
];

// Node positions for graph layout
const nodePositions = new Map();
const nodeElements = new Map();

// Calculate node positions in a hierarchical layout
function calculatePositions() {
    const baseFruits = citrusData.filter(fruit => fruit.isBase);
    const allFruits = new Map(citrusData.map(f => [f.name, f]));
    
    // Build dependency graph to determine levels
    const levels = [];
    const processed = new Set();
    
    // Level 0: Base fruits
    levels.push(baseFruits);
    baseFruits.forEach(f => processed.add(f.name));
    
    // Build subsequent levels
    let currentLevel = 0;
    while (true) {
        const nextLevel = citrusData.filter(fruit => {
            if (processed.has(fruit.name)) return false;
            if (fruit.parents.length === 0) return false;
            return fruit.parents.every(parent => processed.has(parent));
        });
        
        if (nextLevel.length === 0) break;
        
        levels.push(nextLevel);
        nextLevel.forEach(f => processed.add(f.name));
        currentLevel++;
    }
    
    // Calculate positions
    const nodeWidth = 220;
    const nodeHeight = 110;
    const horizontalSpacing = 20;
    const verticalSpacing = 150;
    const startX = 50;
    let currentY = 50;
    
    levels.forEach((level, levelIndex) => {
        const levelWidth = level.length * nodeWidth + (level.length - 1) * horizontalSpacing;
        const startXLevel = startX + (1300 - levelWidth) / 2; // Center the level
        
        level.forEach((fruit, index) => {
            const x = startXLevel + index * (nodeWidth + horizontalSpacing);
            const y = currentY;
            nodePositions.set(fruit.name, { x, y, width: nodeWidth, height: nodeHeight });
        });
        
        currentY += nodeHeight + verticalSpacing;
    });
    
    return levels;
}

// Render graph with SVG
function renderTree() {
    const treeVisualization = document.getElementById('treeVisualization');
    treeVisualization.innerHTML = '';
    
    // Create SVG container
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', '0 0 1300 2000');
    svg.style.overflow = 'visible';
    
    const levels = calculatePositions();
    nodeElements.clear();
    
    // First, draw all the connecting lines
    const lineGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    lineGroup.setAttribute('class', 'connection-lines');
    
    citrusData.forEach(fruit => {
        if (fruit.parents.length === 2) {
            const childPos = nodePositions.get(fruit.name);
            if (!childPos) return;
            
            fruit.parents.forEach((parentName, index) => {
                const parentPos = nodePositions.get(parentName);
                if (!parentPos) return;
                
                // Calculate connection points
                const childX = childPos.x + childPos.width / 2;
                const childY = childPos.y;
                const parentX = parentPos.x + parentPos.width / 2;
                const parentY = parentPos.y + parentPos.height;
                
                // Create line
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', parentX);
                line.setAttribute('y1', parentY);
                line.setAttribute('x2', childX);
                line.setAttribute('y2', childY);
                line.setAttribute('stroke', '#667eea');
                line.setAttribute('stroke-width', '2');
                line.setAttribute('opacity', '0.5');
                lineGroup.appendChild(line);
            });
        }
    });
    
    svg.appendChild(lineGroup);
    
    // Then, draw all the nodes
    citrusData.forEach(fruit => {
        const pos = nodePositions.get(fruit.name);
        if (!pos) return;
        
        // Create group for this node
        const fruitNodeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        fruitNodeGroup.setAttribute('class', `citrus-node-group ${fruit.isBase ? 'base' : 'hybrid'}`);
        fruitNodeGroup.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
        
        // Create rectangle background
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('width', pos.width);
        rect.setAttribute('height', pos.height);
        rect.setAttribute('rx', '10');
        rect.setAttribute('fill', fruit.isBase ? '#e8f5e9' : '#fff3e0');
        rect.setAttribute('stroke', fruit.isBase ? '#4caf50' : '#ff9800');
        rect.setAttribute('stroke-width', '2');
        fruitNodeGroup.appendChild(rect);
        
        // Create text for name with emoji
        const nameText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        nameText.setAttribute('x', pos.width / 2);
        nameText.setAttribute('y', 30);
        nameText.setAttribute('text-anchor', 'middle');
        nameText.setAttribute('font-size', '16');
        nameText.setAttribute('font-weight', 'bold');
        nameText.setAttribute('fill', '#333');
        nameText.textContent = `${getFruitEmoji(fruit.name)} ${fruit.name}`;
        fruitNodeGroup.appendChild(nameText);
        
        // Create text for parents
        const parentText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        parentText.setAttribute('x', pos.width / 2);
        parentText.setAttribute('y', 60);
        parentText.setAttribute('text-anchor', 'middle');
        parentText.setAttribute('font-size', '11');
        parentText.setAttribute('fill', '#666');
        parentText.setAttribute('font-style', 'italic');
        
        if (fruit.parents.length > 0) {
            // For long parent names, use a shorter format
            const parent1Short = fruit.parents[0].length > 12 ? fruit.parents[0].substring(0, 10) + '...' : fruit.parents[0];
            const parent2Short = fruit.parents[1].length > 12 ? fruit.parents[1].substring(0, 10) + '...' : fruit.parents[1];
            parentText.textContent = `${getFruitEmoji(fruit.parents[0])} ${parent1Short} × ${getFruitEmoji(fruit.parents[1])} ${parent2Short}`;
        } else {
            parentText.textContent = 'Base Species';
        }
        fruitNodeGroup.appendChild(parentText);
        
        nodeElements.set(fruit.name, fruitNodeGroup);
        svg.appendChild(fruitNodeGroup);
    });
    
    treeVisualization.appendChild(svg);
}

// Initialize tree when page loads
document.addEventListener('DOMContentLoaded', renderTree);
