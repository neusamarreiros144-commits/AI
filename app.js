const state = {
  current: "0",
  previous: null,
  operator: null,
  waitingForOperand: false,
};

const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");
const keysEl = document.querySelector(".keys");

const OP_SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function formatNumber(value) {
  if (!isFinite(value)) return "错误";
  const str = Number(value).toPrecision(12);
  return parseFloat(str).toString();
}

function render() {
  currentEl.textContent = state.current;
  if (state.previous !== null && state.operator) {
    historyEl.textContent = `${state.previous} ${OP_SYMBOLS[state.operator]}`;
  } else {
    historyEl.textContent = "";
  }
  document.querySelectorAll(".op").forEach((btn) => {
    const op = btn.dataset.op;
    btn.classList.toggle(
      "active",
      !!op && op === state.operator && state.waitingForOperand
    );
  });
}

function inputDigit(digit) {
  if (state.waitingForOperand) {
    state.current = digit;
    state.waitingForOperand = false;
  } else {
    state.current = state.current === "0" ? digit : state.current + digit;
  }
}

function inputDecimal() {
  if (state.waitingForOperand) {
    state.current = "0.";
    state.waitingForOperand = false;
    return;
  }
  if (!state.current.includes(".")) {
    state.current += ".";
  }
}

function clearAll() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.waitingForOperand = false;
}

function toggleSign() {
  if (state.current === "0") return;
  state.current = state.current.startsWith("-")
    ? state.current.slice(1)
    : "-" + state.current;
}

function percent() {
  const value = parseFloat(state.current) / 100;
  state.current = formatNumber(value);
}

function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
  }
}

function applyOperator(nextOp) {
  const value = parseFloat(state.current);
  if (state.previous !== null && state.operator && !state.waitingForOperand) {
    const result = compute(parseFloat(state.previous), value, state.operator);
    state.current = formatNumber(result);
    state.previous = state.current;
  } else {
    state.previous = state.current;
  }
  state.operator = nextOp;
  state.waitingForOperand = true;
}

function equals() {
  if (state.previous === null || state.operator === null) return;
  const result = compute(
    parseFloat(state.previous),
    parseFloat(state.current),
    state.operator
  );
  state.current = formatNumber(result);
  state.previous = null;
  state.operator = null;
  state.waitingForOperand = true;
}

keysEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { action, digit, op } = btn.dataset;
  switch (action) {
    case "digit": inputDigit(digit); break;
    case "decimal": inputDecimal(); break;
    case "clear": clearAll(); break;
    case "sign": toggleSign(); break;
    case "percent": percent(); break;
    case "operator": applyOperator(op); break;
    case "equals": equals(); break;
  }
  render();
});

document.addEventListener("keydown", (e) => {
  const k = e.key;
  if (/^[0-9]$/.test(k)) inputDigit(k);
  else if (k === ".") inputDecimal();
  else if (["+", "-", "*", "/"].includes(k)) applyOperator(k);
  else if (k === "Enter" || k === "=") { e.preventDefault(); equals(); }
  else if (k === "Escape") clearAll();
  else if (k === "%") percent();
  else if (k === "Backspace") {
    state.current = state.current.length > 1 ? state.current.slice(0, -1) : "0";
  } else return;
  render();
});

render();
