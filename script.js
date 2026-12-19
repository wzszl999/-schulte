const gridEl = document.getElementById("grid");
const timeEl = document.getElementById("time");
const bestEl = document.getElementById("best");
const restartBtn = document.getElementById("restart");
const sizeEl = document.getElementById("size");
const customWrap = document.getElementById("customWrap");
const customSizeEl = document.getElementById("customSize");
const boardEl = document.getElementById("board");
const boardEmptyEl = document.getElementById("boardEmpty");
const boardSizeEl = document.getElementById("boardSize");

const MIN_SIZE = 2;
const MAX_SIZE = 10;
const MAX_RANK = 10;

let size = 5;
let next = 1;
let startTime = 0;
let timer = null;
let playing = false;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function format(ms) {
  return (ms / 1000).toFixed(2);
}

function bestKey() {
  return "schulte-best-" + size;
}

function boardKey() {
  return "schulte-board-" + size;
}

function loadBest() {
  const v = localStorage.getItem(bestKey());
  bestEl.textContent = v ? format(Number(v)) : "--";
}

function loadBoard() {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(boardKey()) || "[]");
  } catch (e) {
    list = [];
  }
  if (!Array.isArray(list)) list = [];
  list.sort((a, b) => a - b);
  list = list.slice(0, MAX_RANK);

  boardSizeEl.textContent = size + "×" + size;
  boardEl.innerHTML = "";
  if (list.length === 0) {
    boardEmptyEl.classList.remove("hidden");
    return;
  }
  boardEmptyEl.classList.add("hidden");
  list.forEach((ms, i) => {
    const li = document.createElement("li");
    if (i === 0) li.className = "top1";
    li.innerHTML = `<span class="rank">${i + 1}</span><span class="score">${format(ms)} 秒</span>`;
    boardEl.appendChild(li);
  });
}

function saveScore(ms) {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(boardKey()) || "[]");
  } catch (e) {
    list = [];
  }
  if (!Array.isArray(list)) list = [];
  list.push(ms);
  list.sort((a, b) => a - b);
  list = list.slice(0, MAX_RANK);
  localStorage.setItem(boardKey(), JSON.stringify(list));
  loadBoard();
}

function cellSize() {
  const maxPx = 92;
  const minPx = 40;
  const px = Math.floor(480 / size) - 8;
  return Math.max(minPx, Math.min(maxPx, px));
}

function start() {
  clearInterval(timer);
  playing = false;
  next = 1;
  timeEl.textContent = "0.00";
  gridEl.innerHTML = "";

  const px = cellSize();
  gridEl.style.gridTemplateColumns = `repeat(${size}, ${px}px)`;
  gridEl.style.gridTemplateRows = `repeat(${size}, ${px}px)`;
  gridEl.style.fontSize = Math.round(px * 0.34) + "px";

  const nums = shuffle(Array.from({ length: size * size }, (_, i) => i + 1));
  nums.forEach(n => {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.textContent = n;
    cell.addEventListener("click", () => onClick(cell, n));
    gridEl.appendChild(cell);
  });
}

function onClick(cell, n) {
  if (cell.classList.contains("done")) return;

  if (!playing) {
    playing = true;
    startTime = Date.now();
    timer = setInterval(() => {
      timeEl.textContent = format(Date.now() - startTime);
    }, 30);
  }

  if (n === next) {
    cell.classList.add("done");
    next++;
    if (next > size * size) finish();
  } else {
    cell.classList.add("wrong");
    setTimeout(() => cell.classList.remove("wrong"), 200);
  }
}

function finish() {
  clearInterval(timer);
  playing = false;
  const used = Date.now() - startTime;
  timeEl.textContent = format(used);

  const old = Number(localStorage.getItem(bestKey()) || 0);
  if (!old || used < old) {
    localStorage.setItem(bestKey(), used);
    loadBest();
  }
  saveScore(used);
}

function applySize() {
  if (sizeEl.value === "custom") {
    customWrap.classList.remove("hidden");
    let v = Number(customSizeEl.value);
    if (!Number.isFinite(v)) v = 8;
    v = Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(v)));
    customSizeEl.value = v;
    size = v;
  } else {
    customWrap.classList.add("hidden");
    size = Number(sizeEl.value);
  }
  loadBest();
  loadBoard();
  start();
}

restartBtn.addEventListener("click", start);
sizeEl.addEventListener("change", applySize);
customSizeEl.addEventListener("change", applySize);

applySize();
