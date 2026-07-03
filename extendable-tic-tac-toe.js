let board = []
let currentPlayer = 'X';
let turns = 0;
let status = "ongoing"; // "ongoing", "win", "draw"
let winCondition = 3;

function startGame(n, m) {
    board = Array(n).fill(null).map(() => Array(n).fill(null));
    currentPlayer = 'X';
    turns = 0;
    status = "ongoing";
    winCondition = m;
    drawBoard(n);
}

function drawBoard(boardSize){
    const boardContainer = document.getElementById('boardContainer');
    boardContainer.style.gridTemplateColumns = `repeat(${boardSize}, 1fr)`;
    boardContainer.style.gridTemplateRows = `repeat(${boardSize}, 1fr)`;
    const boardHeight = boardSize * 10;
    const boardWidth = boardSize * 10;
    boardContainer.style.width = `${boardWidth}vmin`
    boardContainer.style.height = `${boardHeight}vmin`
    for (let i = 0; i < boardSize; i++) {
        for (let j = 0; j < boardSize; j++){
            const square = document.createElement("div");
            square.className = "square";
            square.dataset.row = i;
            square.dataset.col = j;
            square.addEventListener('click', () => onSquareClick(parseInt(square.dataset.row), parseInt(square.dataset.col)));
            boardContainer.appendChild(square)
        }
    }
}

function onSquareClick(row, col) {
    const piecePlayed = currentPlayer;
    const ret = makeMove(row, col);
    if (!ret.success) {
        return;
    }

    const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    square.textContent = piecePlayed;

    const statusHeader = document.getElementById("status");
    const subtitleHeader = document.getElementById("subtitle");

    if (ret.winner) {
        statusHeader.textContent = "Game Over";
        subtitleHeader.textContent = `${ret.winner} wins!`;
    } else if (status === "draw") {
        statusHeader.textContent = "Game Over";
        subtitleHeader.textContent = "Draw, nobody wins!";
    } else {
        statusHeader.textContent = "Ongoing";
        subtitleHeader.textContent = `${currentPlayer}'s turn`;
    }
}

function makeMove(row, col) {
    if (status !== "ongoing") {
        return { error: "Game has already ended." };
    }
    if (board[row][col] !== null) {
        return { error: "Invalid move. Position already occupied." };
    }
    board[row][col] = currentPlayer;
    turns++;

    const winner = checkWin(board, row, col, currentPlayer, winCondition, board.length);
    if (winner) {
        status = "win";
        return { success: true, winner };
    }

    if (turns === board.length ** 2) {
        status = "draw";
        return { success: true, winner: null };
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    return { success: true };
}

function checkWin(board, row, col, piece, winCondition, boardSize) {
    const directionPairs = [
        [[0, 1], [0, -1]],   // horizontal
        [[1, 0], [-1, 0]],   // vertical
        [[1, 1], [-1, -1]],  // diagonal
        [[1, -1], [-1, 1]]   // anti-diagonal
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

startGame(8,4);