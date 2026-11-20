/* =====================================================================
   TIC TAC TOE - game logic
   The human player is 'X'. The computer is 'O'.
   The player goes first in the first game, then the player and the
   computer take turns going first each time "Play Again" is used.
   The computer wins if it can, blocks the player if it has to, and
   otherwise picks a random empty square.
   The board can be played with a mouse, a finger, or the keyboard.
   ===================================================================== */

/* ---------------------------------------------------------------------
   SETTINGS
   --------------------------------------------------------------------- */

// How long (in milliseconds) the computer "thinks" before it plays.
// 500 = half a second. Change this number to speed it up or slow it down.
const COMPUTER_DELAY = 500;

/* ---------------------------------------------------------------------
   GAME STATE
   --------------------------------------------------------------------- */

// The 9 squares of the board, numbered 0-8 from top-left to bottom-right:
//   0 | 1 | 2
//   3 | 4 | 5
//   6 | 7 | 8
// An empty string means the square is open; otherwise it holds 'X' or 'O'.
let board = ['', '', '', '', '', '', '', '', ''];

// Whose turn it is right now ('X' = player, 'O' = computer).
let currentPlayer = 'X';

// Who goes first in the CURRENT game. This flips every time "Play Again" is used,
// so the player and the computer take turns starting. 'Reset Scores' sets it
// back to 'X' (the player) for a fresh start.
let startingPlayer = 'X';

// The square (0-8) that the Tab key lands on. Only one square is a Tab stop at a
// time (see setActiveCell), so keyboard users aren't forced to Tab through all nine.
let activeCell = 0;

// Running totals shown on the scoreboard (kept until "Reset Scores" is used).
let playerScore = 0;
let computerScore = 0;
let ties = 0;

// True while the computer is "thinking". Clicks are ignored during this time.
let isComputerThinking = false;

// Remembers the computer's pending move so it can be cancelled if the
// player resets the game while the computer is still thinking.
let computerTimer = null;

// Every possible way to win, as a set of three square numbers.
const winningCombos = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
];

/* ---------------------------------------------------------------------
   GAME RULES
   --------------------------------------------------------------------- */

// Looks for three matching squares in a row.
// Returns the winning combo (e.g. [0, 1, 2]) or null if nobody has won yet.
function findWinningCombo() {
    for (let combo of winningCombos) {
        // A combo wins if its first square is filled and all three squares match.
        if (board[combo[0]] !== '' &&
            board[combo[0]] === board[combo[1]] &&
            board[combo[0]] === board[combo[2]]) {
            return combo;
        }
    }
    return null;
}

// Looks at the board and reports the result:
//   'X' or 'O' -> that player has three in a row
//   'tie'      -> the board is full and nobody won
//   null       -> the game is still going
function checkWinner() {
    const combo = findWinningCombo();
    if (combo) return board[combo[0]]; // the letter in the winning row

    // No winner. If there are no empty squares left, it's a tie.
    if (!board.includes('')) return 'tie';
    return null; // game still in progress
}

/* ---------------------------------------------------------------------
   COMPUTER "AI"
   --------------------------------------------------------------------- */

// Looks for a row/column/diagonal where 'mark' already has two squares and
// the third square is empty. Returns that empty square number, or null.
// (Used to find a winning move for the computer, or a move the player needs blocked.)
function findCompletingMove(mark) {
    for (let combo of winningCombos) {
        const marks = combo.filter(i => board[i] === mark);   // squares in this line owned by 'mark'
        const empties = combo.filter(i => board[i] === '');   // open squares in this line
        if (marks.length === 2 && empties.length === 1) {
            return empties[0];
        }
    }
    return null;
}

// Decides which square the computer should play, in this order:
//   1. Win the game if it can.
//   2. Block the player if the player is about to win.
//   3. Otherwise, pick a random empty square.
function chooseComputerMove() {
    // 1. Can the computer ('O') win right now?
    let move = findCompletingMove('O');
    if (move !== null) return move;

    // 2. Is the player ('X') about to win? Block it.
    move = findCompletingMove('X');
    if (move !== null) return move;

    // 3. Nothing urgent - build a list of empty squares and pick one at random.
    let emptyCells = board.reduce((acc, cell, index) => {
        if (cell === '') acc.push(index);
        return acc;
    }, []);
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

/* ---------------------------------------------------------------------
   TAKING TURNS
   --------------------------------------------------------------------- */

// Runs when the player clicks/taps a square (cell = square number 0-8).
function playerMove(cell) {
    // Ignore the click if the computer is thinking, the square is taken,
    // or the game is already over.
    if (isComputerThinking || board[cell] !== '' || checkWinner()) return;

    board[cell] = currentPlayer;                          // place the X
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';    // switch turns
    updateBoard();                                        // redraw the board

    // Did that move end the game? If so, finish up. If not, it's the computer's turn.
    const winner = checkWinner();
    if (winner) {
        endGame(winner);
    } else {
        startComputerTurn();
    }
}

// Starts the computer's turn: shows a message, locks the board,
// and makes the computer wait a moment before it plays.
// (The message can be changed - e.g. when the computer goes first in a new game.)
function startComputerTurn(message = 'Computer is thinking...') {
    isComputerThinking = true;
    setBoardLocked(true);
    setStatus(message);
    computerTimer = setTimeout(computerMove, COMPUTER_DELAY);
}

// The computer's turn: picks a square and plays there.
function computerMove() {
    isComputerThinking = false;

    const move = chooseComputerMove();

    board[move] = currentPlayer;                          // place the O
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';    // switch back to the player
    updateBoard();                                        // redraw the board

    // Did the computer's move end the game? If not, hand control back to the player.
    const winner = checkWinner();
    if (winner) {
        endGame(winner);
    } else {
        setBoardLocked(false);
        setStatus('Your turn');
    }
}

/* ---------------------------------------------------------------------
   DISPLAY
   --------------------------------------------------------------------- */

// Redraws the 9 squares to match the board array.
// This function ONLY handles what's on screen - scoring happens in endGame().
function updateBoard() {
    // If someone has won, we highlight the three winning squares.
    const winningCombo = findWinningCombo();

    for (let i = 0; i < 9; i++) {
        const cell = document.getElementById(`cell${i}`);
        cell.textContent = board[i]; // show 'X', 'O', or nothing

        // Describe the square for screen readers, e.g. "Row 2, column 3, X".
        const row = Math.floor(i / 3) + 1;
        const column = (i % 3) + 1;
        cell.setAttribute('aria-label',
            `Row ${row}, column ${column}, ${board[i] === '' ? 'empty' : board[i]}`);

        // Clear old styling, then apply the right ones.
        cell.classList.remove('player-selected', 'computer-selected', 'winning');
        if (board[i] === 'X') {
            cell.classList.add('player-selected');     // blue
        } else if (board[i] === 'O') {
            cell.classList.add('computer-selected');   // coral
        }
        if (winningCombo && winningCombo.includes(i)) {
            cell.classList.add('winning');             // glowing outline
        }
    }
}

// Writes the current score numbers into the scoreboard on the page.
function updateScoreboard() {
    document.getElementById('playerScore').textContent = playerScore;
    document.getElementById('computerScore').textContent = computerScore;
    document.getElementById('ties').textContent = ties;
}

// Shows a message above the board. 'type' picks the color:
// 'win', 'lose', 'tie', or leave it out for the normal color.
function setStatus(message, type = '') {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = 'status' + (type ? ' ' + type : '');
}

// Locks or unlocks the board. While locked, squares don't react to hovering.
// (The actual click blocking is done in playerMove.)
function setBoardLocked(locked) {
    document.getElementById('board').classList.toggle('locked', locked);
}

/* ---------------------------------------------------------------------
   ENDING AND RESTARTING
   --------------------------------------------------------------------- */

// Called exactly once when a game finishes. 'winner' is 'X', 'O', or 'tie'.
// Adds the point, updates the scoreboard, shows the result on the page,
// and reveals the "Play Again" button.
function endGame(winner) {
    if (winner === 'X') {
        playerScore++;
        setStatus('You win!', 'win');
    } else if (winner === 'O') {
        computerScore++;
        setStatus('Computer wins!', 'lose');
    } else {
        ties++;
        setStatus('It\'s a tie!', 'tie');
    }
    updateScoreboard();

    setBoardLocked(true);                                    // no more moves this game
    const playAgainBtn = document.getElementById('playAgainBtn');
    playAgainBtn.hidden = false;                             // show "Play Again"
    playAgainBtn.focus({ preventScroll: true });             // so keyboard players can just press Enter
}

// Clears the board for a new game. Scores are NOT changed.
// Whoever is in 'startingPlayer' goes first.
function resetGame() {
    clearTimeout(computerTimer);   // cancel the computer's move if it was still thinking
    isComputerThinking = false;

    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = startingPlayer;

    setBoardLocked(false);
    document.getElementById('playAgainBtn').hidden = true;   // hide "Play Again"
    updateBoard();

    if (startingPlayer === 'O') {
        startComputerTurn('Computer goes first...');   // the computer opens this game
    } else {
        setStatus('Your turn');
    }
}

/* ---------------------------------------------------------------------
   KEYBOARD SUPPORT
   Tab moves onto the board, the arrow keys move between squares, and
   Enter or Space places a mark (buttons do that automatically).
   --------------------------------------------------------------------- */

// Makes ONE square the Tab stop (tabindex 0) and all the others skippable (-1).
function setActiveCell(index) {
    activeCell = index;
    for (let i = 0; i < 9; i++) {
        document.getElementById(`cell${i}`).tabIndex = (i === index) ? 0 : -1;
    }
}

// Moves keyboard focus to a square.
function focusCell(index) {
    setActiveCell(index);
    document.getElementById(`cell${index}`).focus();
}

// Handles arrow keys while a square is focused. 'i' is that square's number.
function handleCellKeydown(event, i) {
    const row = Math.floor(i / 3);
    const column = i % 3;
    let newRow = row;
    let newColumn = column;

    // Move one step in the direction of the arrow, stopping at the edges.
    if (event.key === 'ArrowUp')    newRow = Math.max(0, row - 1);
    else if (event.key === 'ArrowDown')  newRow = Math.min(2, row + 1);
    else if (event.key === 'ArrowLeft')  newColumn = Math.max(0, column - 1);
    else if (event.key === 'ArrowRight') newColumn = Math.min(2, column + 1);
    else return; // some other key - let the browser handle it normally

    event.preventDefault();               // stop the arrow key from scrolling the page
    focusCell(newRow * 3 + newColumn);
}

/* ---------------------------------------------------------------------
   SETUP - runs once when the page finishes loading
   --------------------------------------------------------------------- */
window.onload = function() {
    // Set up each of the 9 squares.
    for (let i = 0; i < 9; i++) {
        const cell = document.getElementById(`cell${i}`);
        cell.addEventListener('click', () => playerMove(i));                // click, tap, Enter or Space
        cell.addEventListener('focus', () => setActiveCell(i));             // remember the last square used
        cell.addEventListener('keydown', (event) => handleCellKeydown(event, i)); // arrow keys
    }

    // "Play Again" starts a new game and keeps the scores.
    // The starter switches each time: player, then computer, then player...
    document.getElementById('playAgainBtn').addEventListener('click', () => {
        startingPlayer = startingPlayer === 'X' ? 'O' : 'X';
        resetGame();
        focusCell(activeCell);   // the button just disappeared, so put keyboard focus back on the board
    });

    // "Reset Scores" starts a new game AND sets all scores back to zero.
    // The player goes first again, like a brand-new session.
    document.getElementById('resetBtn').addEventListener('click', () => {
        startingPlayer = 'X';
        resetGame();
        playerScore = 0;
        computerScore = 0;
        ties = 0;
        updateScoreboard();
    });

    // Draw the empty board and the starting message for the first time.
    resetGame();
};
