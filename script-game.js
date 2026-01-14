// Selektiranje elemenata
const cells = document.querySelectorAll('.cell');
const currentPlayerSpan = document.getElementById('currentPlayer');
const turnStatus = document.querySelector('.turn-status-score');
const scoreXSpan = document.getElementById('scoreX');
const scoreOSpan = document.getElementById('scoreY');
const timerText = document.getElementById('timer');
const removeSound = document.getElementById('removeSound');
const undoSound = document.getElementById('undoSound');
const winSound = document.getElementById("winSound")
const clickSound = document.getElementById("clickSound")
const undoBtn = document.getElementById('undoBtn');
const pauseBtn = document.getElementById('pauseBtn');
const boardOverlay = document.getElementById('boardOverlay');
const TURN_TIME = 10;

const maxWinsSelect = document.getElementById('maxWins');
maxWinsSelect.addEventListener('change', e => {
    maxWins = parseInt(e.target.value);
    showPopup("Promijenjen je broj pobjeda potreban za osvajanje igre.Krećemo ispočetka!");
    popup.dataset.action = "game";
});

// Popup elementi
const popup = document.getElementById('popup');
const popupMessage = document.getElementById('popupMessage');
const closePopupBtn = document.getElementById('closePopup');

let board = Array(9).fill('');
let currentPlayer = 'X';
let score = { X: 0, O: 0 };
let movesX = [];
let movesO = [];
let moveHistory = [];
let removedIndex = null;
let maxWins = 3;
let timeLeft = TURN_TIME;
let timer = null;
let isPaused = false;

const winningCombinations = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

// Popup funkcije
function showPopup(message){
    stopTimer();
    popupMessage.textContent = message;
    popup.classList.add('show');
    popup.style.display = 'flex';
}

closePopupBtn.addEventListener('click', () => {
    popup.classList.remove('show');
    setTimeout(() => popup.style.display = 'none', 300);   
    startTimer();
    
    if (popup.dataset.action === "game") {
        resetGame();
    } else if (popup.dataset.action === "round") {
        resetBoard();
        startTimer();
    }
});

// Ažuriranje igrača i boje
function updateTurn(){
    turnStatus.classList.remove('x-player','o-player');
    if(currentPlayer==='X') turnStatus.classList.add('x-player');
    else turnStatus.classList.add('o-player');
    currentPlayerSpan.textContent = currentPlayer;
    
}

// Promjena igrača
function switchPlayer(){
    currentPlayer = currentPlayer==='X'?'O':'X';
    updateTurn();
    startTimer();
}

// Klik na ćeliju
function handleCellClick(e){
    const index = parseInt(e.target.getAttribute('data-index'));
    if(board[index]) return;

    playSound(clickSound);

    let movesArray = currentPlayer==='X'?movesX:movesO;
    if (movesArray.length === 3) {
        removedIndex = movesArray.shift(); 
        board[removedIndex] = '';          
        const oldestCell = cells[removedIndex];

        oldestCell.classList.add('blink');

        setTimeout(() => {
            oldestCell.classList.remove('blink');
            oldestCell.textContent = '';
        }, 600);

        playSound(removeSound);
    }

    board[index] = currentPlayer;
    e.target.textContent = currentPlayer;
    e.target.classList.add('animate-move');
    setTimeout(()=>e.target.classList.remove('animate-move'),300);
    movesArray.push(index);

    moveHistory.push({
        player: currentPlayer,
        index: index,
        removedIndex: removedIndex
    });

    // Provjera pobjednika runde
    if(checkWinner()){
        highlightWinner();
        score[currentPlayer]++;
        updateScore();
        if(score[currentPlayer] >= maxWins){
            launchConfetti();
            playSound(winSound);

            showPopup(`Igrač ${currentPlayer} je pobjednik igre!`);
            popup.dataset.action = "game";  
            //
        } else {
            showPopup(`Pobjednik runde je ${currentPlayer}!`);
            popup.dataset.action = "round";

            //
        }
        return;
    }
    if(!board.includes('')){
        showPopup('Runda je neriješena!');
        //
        return;
    }
    switchPlayer();
}

// Provjera pobjednika
function checkWinner(){
    return winningCombinations.some(comb=>comb.every(i=>board[i]===currentPlayer));
}

// Highlight pobjedničkih polja
function highlightWinner(){
    const winnerCombo = winningCombinations.find(comb=>comb.every(i=>board[i]===currentPlayer));
    if(winnerCombo) winnerCombo.forEach(i=>cells[i].classList.add('winner'));
}

// Ažuriranje score-a
function updateScore(){
    scoreXSpan.textContent = score.X;
    scoreOSpan.textContent = score.O;
}

// Reset ploče
function resetBoard(){
    board.fill('');
    movesX = [];
    movesO = [];
    cells.forEach(cell=>{
        cell.textContent='';
        cell.classList.remove('winner');
    });
    currentPlayer='X';
    updateTurn();
}

// Reset cijele igre
function resetGame(){
    resetBoard();
    score={X:0,O:0};
    updateScore();
    isPaused = false;
    pauseBtn.textContent = "Pauza";
    boardOverlay.classList.add("hidden");
    startTimer();

}
cells.forEach(cell=>cell.addEventListener('click',handleCellClick));

// Tajmer
function startTimer() {
    stopTimer();
    timeLeft = TURN_TIME;
    updateTimer();

    timer = setInterval(() => {
        timeLeft--;
        updateTimer();

        if (timeLeft <= 0) {
            stopTimer();
            switchPlayer();
        }
    }, 1000);
}

function stopTimer() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
    timerText.classList.remove("urgent");
}

function updateTimer() {
    timerText.textContent = `Vrijeme (${currentPlayer}): ${timeLeft}s`;

    if (timeLeft <= 3) {
        timerText.classList.add("urgent");
    } else {
        timerText.classList.remove("urgent");
    }
}
updateTurn();
startTimer();

// Undo dugme
function undoMove() {
    if (moveHistory.length === 0) return; 
    const lastMove = moveHistory.pop();

    currentPlayer = lastMove.player;
    updateTurn();

    board[lastMove.index] = '';
    cells[lastMove.index].textContent = '';
    const movesArray = currentPlayer === 'X' ? movesX : movesO;
    if (movesArray.length > 0) movesArray.pop();

    playSound(undoSound);
    startTimer();
    updateUndoButton();
}
// Dugme undo
undoBtn.addEventListener('click', undoMove);

// Funkcija koja omogućava ili onemogućava undo dugme
function updateUndoButton() {
    if (moveHistory.length > 0) {
        undoBtn.classList.add('undo-available');
        undoBtn.disabled = false;
    } else {
        undoBtn.classList.remove('undo-available');
        undoBtn.disabled = true;
    }
}

cells.forEach(cell => cell.addEventListener('click', () => {
    setTimeout(updateUndoButton, 0);
}));


// KONFETE FUNKCIJA
function launchConfetti() {
    const colors = ['#F7F4D5', '#839958', '#D3968C', '#105666', '#0A3323']; 
    const total = 150; // broj konfeta

    for (let i = 0; i < total; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti');

        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';

        document.body.appendChild(confetti);

        setTimeout(() => {
            confetti.remove();
        }, 4000);
    }
}


pauseBtn.addEventListener('click', () => {
    if (!isPaused) {
        stopTimer();
        isPaused = true;
        pauseBtn.textContent = "Nastavi";
        undoBtn.disabled = true;
        boardOverlay.textContent = "PAUZA";
        boardOverlay.classList.remove("hidden");
    } else {
        startTimer();
        isPaused = false;
        pauseBtn.textContent = "Pauza";
        updateUndoButton();
        boardOverlay.classList.add("hidden");
    }
});