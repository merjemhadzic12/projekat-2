window.addEventListener('DOMContentLoaded', () => {
    const infoCards = document.querySelectorAll('.info-card');
    infoCards.forEach(card => {
        card.addEventListener('click', () => {
            // Toggle klase "open"
            card.classList.toggle('open');
        });
    });
});


/*PREVIEW ANIMACIJA*/
const previewCells = document.querySelectorAll('#boardPreview .cell');

if (previewCells.length > 0) {
    const previewMoves = ["X","O","X","O","X","O","X"];
    let moveQueue = [];
    let previewIndex = 0;

    function animatePreview() {
        previewCells.forEach(cell => {
            cell.textContent = "";
            cell.style.opacity = 0;
            cell.style.transform = "scale(0.8)";
        });
        moveQueue = [];
        previewIndex = 0;

        const interval = setInterval(() => {
            if (previewIndex >= previewMoves.length) {
                clearInterval(interval);
                return;
            }

            const emptyCells = Array.from(previewCells).filter(c => c.textContent === "");
            if (emptyCells.length === 0) return;

            const cell = emptyCells[0];
            const move = previewMoves[previewIndex];

            cell.textContent = move;
            cell.style.opacity = 1;
            cell.style.transform = "scale(1)";
            moveQueue.push(cell);

            if (moveQueue.length > 3) {
                const firstCell = moveQueue.shift();
                firstCell.textContent = "";
                firstCell.style.opacity = 0;
                firstCell.style.transform = "scale(0.8)";
            }

            previewIndex++;
        }, 500);
    }

    window.addEventListener("load", animatePreview);

    function randomXO() {
        previewCells.forEach(cell => {
            const rand = Math.random();
            if (rand < 0.45) cell.textContent = 'X';
            else if (rand < 0.9) cell.textContent = 'O';
            else cell.textContent = '';
        });
    }
    randomXO();
    setInterval(randomXO, 1000); 
}

