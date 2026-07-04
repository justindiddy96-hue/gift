// ============ PAGE NAVIGATION ============
function goToPage(id){
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0,0);
  if(id === 'page3'){
    refreshJerseyImage();
    startPage3Audio();
  }
}

document.getElementById('toPage2').addEventListener('click', () => goToPage('page2'));
document.getElementById('toPage3').addEventListener('click', () => goToPage('page3'));
document.getElementById('toPage4').addEventListener('click', () => {
  goToPage('page4');
  initPuzzle();
});

// jersey image fallback: hide broken-image icon if jersey.png missing
const jerseyImg = document.getElementById('jerseyImg');
const jerseyFallback = document.getElementById('jerseyFallback');

function refreshJerseyImage(){
  jerseyImg.style.display = '';
  jerseyFallback.style.display = 'none';
  const baseSrc = 'jersey.png';
  if(jerseyImg.naturalWidth === 0 || jerseyImg.src === '' || jerseyImg.src.includes('?reload=')){
    jerseyImg.src = `${baseSrc}?reload=${Date.now()}`;
  } else {
    jerseyImg.src = baseSrc;
  }
}

jerseyImg.addEventListener('error', () => {
  jerseyImg.style.display = 'none';
  jerseyFallback.style.display = 'flex';
});
jerseyImg.addEventListener('load', () => {
  jerseyFallback.style.display = 'none';
  jerseyImg.style.display = '';
});

// ============ AUDIO PLAYER ============
const bgAudio = document.getElementById('bgAudio');
const musicBars = document.getElementById('musicBars');
const readLetterBtn = document.getElementById('readLetterBtn');
const letterInner = document.querySelector('.letter-inner');
let isPlaying = false;

readLetterBtn?.addEventListener('click', () => {
  if(letterInner){
    letterInner.classList.remove('hidden');
  }
  const prompt = document.querySelector('.letter-prompt');
  if(prompt){
    prompt.style.display = 'none';
  }
});

function startPage3Audio(){
  if(isPlaying) return;
  const playPromise = bgAudio.play();
  if(playPromise !== undefined){
    playPromise.then(() => {
      isPlaying = true;
      musicBars.classList.add('playing');
      if(bgAudio.muted || bgAudio.volume < 0.5){
        alert('Volume is low. Please increase your device or browser volume to enjoy the song.');
      }
    }).catch(() => {
      alert('The song could not start automatically. Please enable sound or allow autoplay in your browser.');
    });
  }
}

// ============ PUZZLE (3x3 sliding-style swap puzzle) ============
const GRID = 3;
let puzzleState = []; // array of 0..8 representing which correct-tile is at each board position
let selectedIndex = null;
let puzzleSolvedAlready = false;

function initPuzzle(){
  if(puzzleSolvedAlready) return; // don't re-scramble if already solved & revealed
  const board = document.getElementById('puzzleBoard');
  board.innerHTML = '';

  // create correct order [0..8], then shuffle until it's not already solved
  puzzleState = [...Array(GRID*GRID).keys()];
  shuffle(puzzleState);
  // make sure it's not accidentally already solved
  while(isSolved()){
    shuffle(puzzleState);
  }

  renderBoard();
}

function shuffle(arr){
  for(let i = arr.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function renderBoard(){
  const board = document.getElementById('puzzleBoard');
  board.innerHTML = '';
  puzzleState.forEach((tileValue, boardPos) => {
    const piece = document.createElement('div');
    piece.className = 'piece';
    piece.dataset.boardPos = boardPos;

    const col = tileValue % GRID;
    const row = Math.floor(tileValue / GRID);
    piece.style.backgroundImage = "url('puzzle.png')";
    piece.style.backgroundPosition = `${(col * 100) / (GRID - 1)}% ${(row * 100) / (GRID - 1)}%`;

    piece.addEventListener('click', () => onPieceClick(boardPos, piece));
    board.appendChild(piece);
  });
}

function onPieceClick(boardPos, pieceEl){
  if(puzzleSolvedAlready) return;

  if(selectedIndex === null){
    selectedIndex = boardPos;
    pieceEl.classList.add('selected');
    return;
  }

  if(selectedIndex === boardPos){
    // deselect
    pieceEl.classList.remove('selected');
    selectedIndex = null;
    return;
  }

  // swap
  [puzzleState[selectedIndex], puzzleState[boardPos]] = [puzzleState[boardPos], puzzleState[selectedIndex]];
  selectedIndex = null;
  renderBoard();

  if(isSolved()){
    puzzleSolvedAlready = true;
    const board = document.getElementById('puzzleBoard');
    if(board){
      board.style.display = 'none';
    }
    document.getElementById('puzzleHint').textContent = "You solved it! 🎉";
    setTimeout(() => {
      goToPage('page5');
      startHeartsRise();
    }, 700);
  }
}

function isSolved(){
  return puzzleState.every((val, idx) => val === idx);
}

// ============ HEARTS RISING (page 5) ============
let heartsInterval = null;
function startHeartsRise(){
  if(heartsInterval) return;
  const container = document.getElementById('heartsRise');
  const hearts = ['💗','💕','💖','💓','❤️'];
  const imageCount = 10;

  heartsInterval = setInterval(() => {
    const isImage = Math.random() < 0.45;
    if(isImage){
      const imageIndex = Math.floor(Math.random() * imageCount) + 1;
      const particle = document.createElement('img');
      particle.className = 'floating-image';
      particle.alt = '';
      particle.style.left = (10 + Math.random() * 80) + '%';
      particle.style.setProperty('--drift', (Math.random() * 180 - 90) + 'px');
      particle.style.animationDuration = (4.2 + Math.random() * 2.2) + 's';
      particle.style.width = `${60 + Math.random() * 36}px`;
      particle.style.height = particle.style.width;
      particle.style.opacity = 1;
      particle.style.transform = 'translateY(0)';

      const tryLoadImage = (extension) => {
        particle.src = `image${imageIndex}.${extension}`;
      };

      particle.onload = () => {
        container.appendChild(particle);
        setTimeout(() => particle.remove(), 6500);
      };
      particle.onerror = () => {
        if(particle.src.endsWith('.jpg')){
          tryLoadImage('png');
        } else {
          particle.remove();
        }
      };

      tryLoadImage('jpg');
    } else {
      const heart = document.createElement('span');
      heart.className = 'heart-particle';
      heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
      heart.style.left = (10 + Math.random() * 80) + '%';
      heart.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
      heart.style.animationDuration = (4.6 + Math.random() * 2.0) + 's';
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 6500);
    }
  }, 220);
}
