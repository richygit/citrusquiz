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

// Helper function to get fruit with emoji
function getFruitWithEmoji(fruitName) {
    const emoji = fruitEmojis[fruitName] || '🍊';
    return `${emoji} ${fruitName}`;
}

// Citrus fruit data with parentage information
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

// Quiz state
let score = 0;
let total = 0;
let currentQuestion = null;
let selectedAnswer = null;

// Initialize quiz
function initQuiz() {
    loadQuestion();
    updateScore();
}

// Load a new question
function loadQuestion() {
    // Filter to only hybrid fruits (non-base)
    const hybridFruits = citrusData.filter(fruit => !fruit.isBase && fruit.parents.length === 2);
    
    if (hybridFruits.length === 0) {
        document.getElementById('questionText').textContent = 'No more questions available!';
        return;
    }

    // Select a random hybrid fruit
    const randomIndex = Math.floor(Math.random() * hybridFruits.length);
    currentQuestion = hybridFruits[randomIndex];

    // Display the question with emojis
    document.getElementById('parent1').innerHTML = getFruitWithEmoji(currentQuestion.parents[0]);
    document.getElementById('parent2').innerHTML = getFruitWithEmoji(currentQuestion.parents[1]);

    // Generate options (correct answer + 2 random wrong answers = 3 total)
    const options = [currentQuestion.name];
    const otherFruits = citrusData
        .filter(fruit => fruit.name !== currentQuestion.name)
        .map(fruit => fruit.name);
    
    // Shuffle and pick 2 random wrong answers
    const shuffled = otherFruits.sort(() => 0.5 - Math.random());
    options.push(...shuffled.slice(0, 2));
    
    // Shuffle options
    const finalOptions = options.sort(() => 0.5 - Math.random());

    // Display options
    displayOptions(finalOptions);
    
    // Clear feedback and hide next button
    const feedback = document.getElementById('feedback');
    feedback.textContent = '';
    feedback.className = 'feedback';
    
    const nextButton = document.getElementById('nextButton');
    if (nextButton) {
        nextButton.style.display = 'none';
    }
    
    selectedAnswer = null;
}

// Display options as buttons
function displayOptions(options) {
    const optionsSection = document.getElementById('optionsSection');
    optionsSection.innerHTML = '';

    options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-button';
        button.innerHTML = getFruitWithEmoji(option);
        button.onclick = () => selectAnswer(option);
        optionsSection.appendChild(button);
    });
}

// Handle answer selection
function selectAnswer(answer) {
    if (selectedAnswer !== null) return; // Already answered
    
    selectedAnswer = answer;
    const buttons = document.querySelectorAll('.option-button');
    const feedback = document.getElementById('feedback');
    
    buttons.forEach(button => {
        button.classList.add('disabled');
        // Extract fruit name from button (remove emoji)
        const buttonText = button.textContent.trim();
        const buttonFruitName = buttonText.replace(/^[^\w\s]+/, '').trim();
        if (buttonFruitName === currentQuestion.name) {
            button.classList.add('correct');
        } else if (buttonFruitName === answer) {
            button.classList.add('incorrect');
        }
    });

    // Show feedback
    if (answer === currentQuestion.name) {
        feedback.textContent = '✓ Correct! Well done!';
        feedback.className = 'feedback correct';
        score++;
    } else {
        feedback.innerHTML = `✗ Incorrect! The correct answer is ${getFruitWithEmoji(currentQuestion.name)}.`;
        feedback.className = 'feedback incorrect';
    }

    total++;
    updateScore();

    // Show Next button
    showNextButton();
}

// Show Next button
function showNextButton() {
    const optionsSection = document.getElementById('optionsSection');
    const existingNext = document.getElementById('nextButton');
    
    if (existingNext) {
        existingNext.style.display = 'block';
        return;
    }
    
    const nextButton = document.createElement('button');
    nextButton.id = 'nextButton';
    nextButton.className = 'next-button';
    nextButton.textContent = 'Next Question →';
    nextButton.onclick = () => {
        nextButton.style.display = 'none';
        loadQuestion();
    };
    optionsSection.appendChild(nextButton);
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('total').textContent = total;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
    document.getElementById('accuracy').textContent = accuracy + '%';
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initQuiz);

