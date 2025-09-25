// --- Cài đặt trò chơi ---
const ROWS = 10;
const COLS = 10;
const MINES = 10;
// -------------------------

const boardElement = document.getElementById('board');
const resetButton = document.getElementById('reset-button');
const minesLeftElement = document.getElementById('mines-left');
const messageElement = document.getElementById('message');

let board = [];
let isGameOver = false;
let flagsPlaced = 0;
let cellsOpened = 0;

// Thiết lập kích thước lưới CSS
boardElement.style.gridTemplateColumns = `repeat(${COLS}, var(--cell-size))`;

// --- Khởi tạo và Đặt mìn ---

function createBoard() {
    board = [];
    isGameOver = false;
    flagsPlaced = 0;
    cellsOpened = 0;
    boardElement.innerHTML = '';
    messageElement.textContent = '';
    minesLeftElement.textContent = `Mìn còn lại: ${MINES}`;
    resetButton.textContent = '🙂 Khởi động lại'; // Đặt lại biểu tượng mặt cười

    // 1. Tạo ma trận ô và phần tử DOM
    for (let r = 0; r < ROWS; r++) {
        board[r] = [];
        for (let c = 0; c < COLS; c++) {
            board[r][c] = {
                isMine: false,
                isOpened: false,
                isFlagged: false,
                neighborMines: 0,
                element: null // Tham chiếu đến phần tử DOM
            };

            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            // THIẾT LẬP SỰ KIỆN TƯƠNG TÁC
            cell.addEventListener('click', handleLeftClick);
            cell.addEventListener('contextmenu', handleRightClick);

            board[r][c].element = cell;
            boardElement.appendChild(cell);
        }
    }

    // 2. Đặt mìn ngẫu nhiên
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        const r = Math.floor(Math.random() * ROWS);
        const c = Math.floor(Math.random() * COLS);

        if (!board[r][c].isMine) {
            board[r][c].isMine = true;
            minesPlaced++;
        }
    }

    // 3. Tính số mìn lân cận
    calculateNeighborMines();
}

// Hàm hỗ trợ tính số mìn lân cận
function calculateNeighborMines() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (!board[r][c].isMine) {
                let count = 0;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;

                        const nr = r + dr;
                        const nc = c + dc;

                        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                            if (board[nr][nc].isMine) {
                                count++;
                            }
                        }
                    }
                }
                board[r][c].neighborMines = count;
            }
        }
    }
}

// --- Logic Mở ô Đệ Quy ---

function openCell(r, c) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return; // Kiểm tra biên

    const cellData = board[r][c];
    if (cellData.isOpened || cellData.isMine || cellData.isFlagged) return; // Điều kiện dừng

    cellData.isOpened = true;
    cellsOpened++;
    
    const cellElement = cellData.element;
    cellElement.classList.add('opened');
    
    if (cellData.neighborMines > 0) {
        // Hiện số mìn lân cận
        cellElement.textContent = cellData.neighborMines;
        cellElement.classList.add(`number-${cellData.neighborMines}`);
        return; // Dừng đệ quy ở ô có số
    }

    // Ô trống (neighborMines === 0): tiếp tục mở 8 ô lân cận
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            // Không cần kiểm tra dr===0 && dc===0 ở đây vì nó sẽ bị dừng ở điều kiện cellData.isOpened
            openCell(r + dr, c + dc);
        }
    }
}

// --- Xử lý sự kiện Click ---

function handleLeftClick(event) {
    if (isGameOver) return;

    const r = parseInt(this.dataset.row);
    const c = parseInt(this.dataset.col);
    const cellData = board[r][c];

    if (cellData.isFlagged) return; // Không mở ô đang cắm cờ

    if (cellData.isMine) {
        // Kích nổ mìn
        cellData.element.classList.add('exploded');
        cellData.element.textContent = '💣';
        gameOver(false);
        return;
    }

    // Mở ô không phải mìn
    openCell(r, c);

    // Kiểm tra thắng
    if (cellsOpened === (ROWS * COLS) - MINES) {
        gameOver(true);
    }
}

function handleRightClick(event) {
    event.preventDefault(); // Ngăn menu ngữ cảnh mặc định của trình duyệt

    if (isGameOver) return;

    // Lấy thông tin ô từ chính phần tử DOM
    const r = parseInt(this.dataset.row);
    const c = parseInt(this.dataset.col);
    const cellData = board[r][c];

    if (cellData.isOpened) return;

    if (cellData.isFlagged) {
        // Bỏ cờ
        cellData.isFlagged = false;
        cellData.element.classList.remove('flagged');
        cellData.element.textContent = '';
        flagsPlaced--;
    } else if (flagsPlaced < MINES) {
        // Cắm cờ
        cellData.isFlagged = true;
        cellData.element.classList.add('flagged');
        cellData.element.textContent = '🚩';
        flagsPlaced++;
    }

    minesLeftElement.textContent = `Mìn còn lại: ${MINES - flagsPlaced}`;
}

// --- Kết thúc trò chơi ---

function gameOver(isWin) {
    isGameOver = true;
    
    // Hiển thị tất cả mìn
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cellData = board[r][c];
            const cellElement = cellData.element;
            
            // Xóa sự kiện tương tác sau khi game kết thúc
            cellElement.removeEventListener('click', handleLeftClick);
            cellElement.removeEventListener('contextmenu', handleRightClick);

            if (cellData.isMine) {
                // Thắng: Đánh dấu mìn bằng cờ (nếu chưa nổ)
                if (isWin && !cellElement.classList.contains('exploded')) {
                    cellElement.classList.add('flagged');
                    cellElement.textContent = '🚩';
                } 
                // Thua: Hiện mìn (trừ ô đã nổ)
                else if (!isWin && !cellElement.classList.contains('exploded')) {
                    cellElement.classList.add('mine');
                    cellElement.textContent = '💣';
                }
            } else if (cellData.isFlagged && !cellData.isMine) {
                // Thua: Hiển thị cờ sai
                cellElement.textContent = '❌';
                cellElement.style.backgroundColor = 'pink';
            }
        }
    }

    if (isWin) {
        messageElement.textContent = '🎉 CHÚC MỪNG! BẠN ĐÃ THẮNG! 🎉';
        messageElement.style.color = 'green';
        resetButton.textContent = '😎 Chơi lại';
    } else {
        messageElement.textContent = '💥 GAME OVER! Bạn đã dẫm phải mìn! 💥';
        messageElement.style.color = 'red';
        resetButton.textContent = '😵 Chơi lại';
    }
}

// --- Khởi động ---

// Thiết lập sự kiện cho nút khởi động lại
resetButton.addEventListener('click', createBoard);

// Khởi tạo trò chơi lần đầu
createBoard();