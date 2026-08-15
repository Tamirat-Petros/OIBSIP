(function () {
  const expressionEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');

  // State
  let previousValue = null;      // number
  let currentOperator = null;    // '+', '−', '×', '÷', '%'
  let currentInput = '0';        // string being typed
  let justEvaluated = false;     // true right after "="
  let waitingForOperand = false; // true right after an operator is chosen
  let expressionHistory = '';    // display of the pending expression

  const MAX_DIGITS = 15;

  function formatNumber(num) {
    if (!isFinite(num)) return 'Error';
    if (Number.isInteger(num)) {
      const str = num.toString();
      return str.length > MAX_DIGITS ? num.toExponential(6) : str;
    }
    let str = num.toString();
    if (str.length > MAX_DIGITS) {
      str = num.toPrecision(10).replace(/\.?0+$/, '');
      if (str.length > MAX_DIGITS) str = num.toExponential(6);
    }
    return str;
  }

  function render() {
    expressionEl.textContent = expressionHistory;
    resultEl.classList.remove('error');
    resultEl.textContent = currentInput;
  }

  function showError(message) {
    resultEl.classList.add('error');
    resultEl.textContent = message;
    expressionEl.textContent = expressionHistory;
    previousValue = null;
    currentOperator = null;
    currentInput = '0';
    justEvaluated = true;
  }

  function inputNumber(digit) {
    if (justEvaluated) {
      currentInput = digit;
      expressionHistory = '';
      justEvaluated = false;
    } else if (waitingForOperand) {
      currentInput = digit;
      waitingForOperand = false;
    } else if (currentInput === '0') {
      currentInput = digit;
    } else if (currentInput.replace('-', '').replace('.', '').length < MAX_DIGITS) {
      currentInput += digit;
    }
    render();
  }

  function inputDecimal() {
    if (justEvaluated) {
      currentInput = '0.';
      expressionHistory = '';
      justEvaluated = false;
    } else if (waitingForOperand) {
      currentInput = '0.';
      waitingForOperand = false;
    } else if (!currentInput.includes('.')) {
      currentInput += '.';
    }
    render();
  }

  function backspace() {
    if (justEvaluated || waitingForOperand) return;
    if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
      currentInput = '0';
    } else {
      currentInput = currentInput.slice(0, -1);
    }
    render();
  }

  function clearAll() {
    previousValue = null;
    currentOperator = null;
    currentInput = '0';
    expressionHistory = '';
    justEvaluated = false;
    waitingForOperand = false;
    render();
  }

  function compute(a, op, b) {
    switch (op) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷':
        if (b === 0) return null; // signal division by zero
        return a / b;
      case '%': return a % b;
      default: return b;
    }
  }

  function chooseOperator(op) {
    // Operator pressed again before a new number was typed: just swap it,
    // don't touch previousValue or re-run the calculation.
    if (currentOperator && waitingForOperand) {
      currentOperator = op;
      expressionHistory = `${formatNumber(previousValue)} ${op}`;
      render();
      return;
    }

    const inputValue = parseFloat(currentInput);

    if (currentOperator && !justEvaluated && previousValue !== null) {
      // Chain: evaluate the pending operation first
      const outcome = compute(previousValue, currentOperator, inputValue);
      if (outcome === null) {
        showError('Cannot divide by 0');
        return;
      }
      previousValue = outcome;
      currentInput = formatNumber(outcome);
    } else {
      previousValue = inputValue;
    }

    currentOperator = op;
    justEvaluated = false;
    waitingForOperand = true;
    expressionHistory = `${formatNumber(previousValue)} ${op}`;
    render();
  }

  function equals() {
    if (currentOperator === null || previousValue === null) return;
    const inputValue = parseFloat(currentInput);
    const outcome = compute(previousValue, currentOperator, inputValue);

    if (outcome === null) {
      showError('Cannot divide by 0');
      return;
    }

    expressionHistory = `${formatNumber(previousValue)} ${currentOperator} ${formatNumber(inputValue)} =`;
    currentInput = formatNumber(outcome);
    previousValue = null;
    currentOperator = null;
    justEvaluated = true;
    waitingForOperand = false;
    render();
  }

  document.querySelectorAll('button[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.action;
      if (action === 'number') inputNumber(button.dataset.num);
      else if (action === 'decimal') inputDecimal();
      else if (action === 'operator') chooseOperator(button.dataset.op);
      else if (action === 'equals') equals();
      else if (action === 'clear') clearAll();
      else if (action === 'backspace') backspace();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') inputNumber(e.key);
    else if (e.key === '.') inputDecimal();
    else if (e.key === '+') chooseOperator('+');
    else if (e.key === '-') chooseOperator('−');
    else if (e.key === '*') chooseOperator('×');
    else if (e.key === '/') { e.preventDefault(); chooseOperator('÷'); }
    else if (e.key === '%') chooseOperator('%');
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); }
    else if (e.key === 'Backspace') backspace();
    else if (e.key === 'Escape') clearAll();
  });

  render();
})();
