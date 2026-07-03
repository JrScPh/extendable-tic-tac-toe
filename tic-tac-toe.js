const statusHeader = document.getElementById("status");
const subtitleHeader = document.getElementById("subtitle");
const setupDialog = document.getElementById("setup-dialog");
const xButton = document.getElementById("x");
const oButton = document.getElementById("o");
xButton.addEventListener('click', () => {
    startGame("X");
    setupDialog.classList.add("hidden");
});
oButton.addEventListener('click', () => {
    startGame("O");
    setupDialog.classList.add("hidden");
})

let board = [];
let boardSize = 3;
let currentPlayer = 'X';
let turns = 0;
let status = "ongoing";
let winCondition = 3;

function startGame(playerPiece) {
    board = Array(boardSize).fill(null).map(() => Array(boardSize).fill(null));
    currentPlayer = 'X';
    turns = 0;
    status = "ongoing";
    statusHeader.textContent = status;
    subtitleHeader.textContent = "X to play";
    drawBoard();
    if (playerPiece === 'O') {
        const botMove = chooseBotMove('X');
        ret = makeMove(botMove[0], botMove[1]);
        updateStatus(ret, botMove[0], botMove[1], 'X');
    }
}

function drawBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    for (let i = 0; i < boardSize; i++) {
        for (let j = 0; j < boardSize; j++) {
            const square = document.createElement("div");
            square.className = "square";
            square.dataset.row = i;
            square.dataset.col = j;
            square.addEventListener('click', () => onSquareClick(parseInt(square.dataset.row), parseInt(square.dataset.col)));
            boardEl.appendChild(square);
        }
    }
}

function onSquareClick(row, col) {
    let piecePlayed = currentPlayer;
    let ret = makeMove(row, col);
    if (!ret.success) return;

    updateStatus(ret, row, col, piecePlayed);

    if (status === "ongoing") {
        piecePlayed = currentPlayer;
        const botMove = chooseBotMove(piecePlayed);
        ret = makeMove(botMove[0], botMove[1]);
        updateStatus(ret, botMove[0], botMove[1], piecePlayed);
    }

}

function updateStatus(ret, row, col, piecePlayed) {
    const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    square.textContent = piecePlayed;

    if (ret.winner) {
        statusHeader.textContent = "Game Over";
        subtitleHeader.textContent = `${ret.winner} wins!`;
        setupDialog.classList.remove("hidden");
    } else if (status === "draw") {
        statusHeader.textContent = "Game Over";
        subtitleHeader.textContent = "Draw, nobody wins!";
        setupDialog.classList.remove("hidden");
    } else {
        statusHeader.textContent = "Ongoing";
        subtitleHeader.textContent = `${currentPlayer}'s turn`;
    }
}

function makeMove(row, col) {
    if (status !== "ongoing") {
        return { success: false, error: "Game has already ended." };
    }
    if (board[row][col] !== null) {
        return { success: false, error: "Invalid move. Position already occupied." };
    }
    board[row][col] = currentPlayer;
    turns++;
    const winner = checkWin(board, row, col, currentPlayer);
    if (winner) {
        status = "win";
        return { success: true, winner };
    }
    if (turns === boardSize ** 2) {
        status = "draw";
        return { success: true, winner: null };
    }
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    return { success: true };
}

function checkWin(board, row, col, piece) {
    const directionPairs = [
        [[0, 1], [0, -1]],
        [[1, 0], [-1, 0]],
        [[1, 1], [-1, -1]],
        [[1, -1], [-1, 1]]
    ];
    for (const pair of directionPairs) {
        let count = 1;
        for (const [dr, dc] of pair) {
            let curRow = row + dr;
            let curCol = col + dc;
            while (
                curRow >= 0 && curRow < boardSize &&
                curCol >= 0 && curCol < boardSize &&
                board[curRow][curCol] === piece
            ) {
                count++;
                curRow += dr;
                curCol += dc;
            }
        }
        if (count >= winCondition) return piece;
    }
    return null;
}

function minimax(board, row, col, piecePlayed, botPiece, depth) {
    const result = checkWin(board, row, col, piecePlayed);
    if (result === botPiece) return 1;
    if (result !== null) return -1;
    if (depth === 0) return 0;

    const nextPiece = piecePlayed === 'X' ? 'O' : 'X';
    const isMaximizing = nextPiece === botPiece;
    let best = isMaximizing ? -Infinity : Infinity;

    for (let i = 0; i < boardSize; i++) {
        for (let j = 0; j < boardSize; j++) {
            if (board[i][j] === null) {
                board[i][j] = nextPiece;
                const score = minimax(board, i, j, nextPiece, botPiece, depth - 1);
                board[i][j] = null;

                if (isMaximizing) {
                    best = Math.max(best, score);
                    if (best === 1) return 1;
                } else {
                    best = Math.min(best, score);
                    if (best === -1) return -1;
                }
            }
        }
    }
    return best;
}

function chooseBotMove(botPiece) {
    let best = -Infinity;
    let bestMoves = [];

    for (let i = 0; i < boardSize; i++) {
        for (let j = 0; j < boardSize; j++) {
            if (board[i][j] === null) {
                board[i][j] = botPiece;
                const score = minimax(board, i, j, botPiece, botPiece, boardSize ** 2 - turns - 1);
                board[i][j] = null;

                if (score > best) {
                    best = score;
                    bestMoves = [[i, j]];
                } else if (score === best) {
                    bestMoves.push([i, j]);
                }
            }
        }
    }

    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

startGame();