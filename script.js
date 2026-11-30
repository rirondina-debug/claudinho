const display = document.querySelector('#display');
const expressionEl = document.querySelector('#expression');

let expression = '';
let memory = 0;
let justEvaluated = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return 'Erro';
  const rounded = Math.abs(value) < 1e-12 ? 0 : Number.parseFloat(value.toPrecision(12));
  return String(rounded).replace('-', '−');
}

function updateDisplay(value = expression) {
  display.value = value ? value.replaceAll('*', '×').replaceAll('/', '÷').replaceAll('-', '−') : '0';
}

function calculate(input) {
  if (!/^[-+*/().\d\s]+$/.test(input)) throw new Error('Entrada inválida');
  const result = Function(`"use strict"; return (${input})`)();
  if (!Number.isFinite(result)) throw new Error('Resultado inválido');
  return result;
}

function appendValue(value) {
  if (justEvaluated) {
    expression = ['+', '-', '*', '/'].includes(value) ? expression : '';
    justEvaluated = false;
  }

  if (['+', '-', '*', '/'].includes(value)) {
    if (!expression) {
      if (value === '-') expression = '-';
    } else if (/[-+*/]$/.test(expression)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  } else if (value === '.') {
    const segment = expression.split(/[-+*/]/).pop();
    if (!segment.includes('.')) expression += expression && /[-+*/]$/.test(expression) ? '0.' : '.';
  } else {
    expression += value;
  }

  updateDisplay();
}

function clearAll() {
  expression = '';
  justEvaluated = false;
  expressionEl.textContent = '';
  updateDisplay();
}

function backspace() {
  if (justEvaluated) clearAll();
  else {
    expression = expression.slice(0, -1);
    updateDisplay();
  }
}

function equals() {
  if (!expression) return;
  try {
    const original = expression;
    const result = calculate(expression);
    const formatted = formatNumber(result);
    expressionEl.textContent = `${original.replaceAll('*', '×').replaceAll('/', '÷').replaceAll('-', '−')} =`;
    expression = String(result);
    updateDisplay(formatted);
    justEvaluated = true;
  } catch {
    expressionEl.textContent = '';
    updateDisplay('Erro');
    expression = '';
  }
}

function toggleSign() {
  if (!expression) return;
  try {
    const result = -calculate(expression);
    expression = String(result);
    updateDisplay(formatNumber(result));
  } catch {
    updateDisplay('Erro');
  }
}

function percent() {
  if (!expression) return;
  try {
    const result = calculate(expression) / 100;
    expression = String(result);
    updateDisplay(formatNumber(result));
  } catch {
    updateDisplay('Erro');
  }
}

function getCurrentValue() {
  try { return expression ? calculate(expression) : Number(display.value.replace('−', '-')) || 0; }
  catch { return 0; }
}

function handleAction(action) {
  if (action === 'clear') clearAll();
  if (action === 'backspace') backspace();
  if (action === 'equals') equals();
  if (action === 'toggle-sign') toggleSign();
  if (action === 'percent') percent();
  if (action === 'memory-clear') memory = 0;
  if (action === 'memory-recall') {
    expression = String(memory);
    justEvaluated = false;
    updateDisplay(formatNumber(memory));
  }
  if (action === 'memory-add') memory += getCurrentValue();
  if (action === 'memory-subtract') memory -= getCurrentValue();
}

document.querySelectorAll('[data-value]').forEach(button => {
  button.addEventListener('click', () => appendValue(button.dataset.value));
});

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => handleAction(button.dataset.action));
});

document.addEventListener('keydown', event => {
  const key = event.key;
  if (/^[0-9.]$/.test(key)) appendValue(key);
  else if (['+', '-', '*', '/'].includes(key)) appendValue(key);
  else if (key === 'Enter' || key === '=') equals();
  else if (key === 'Backspace') backspace();
  else if (key === 'Escape') clearAll();
  else if (key === '%') percent();

  const visualKey = document.querySelector(`[data-value="${key}"]`) ||
    (key === 'Enter' ? document.querySelector('[data-action="equals"]') : null);
  if (visualKey) {
    visualKey.classList.add('active');
    setTimeout(() => visualKey.classList.remove('active'), 100);
  }
});
