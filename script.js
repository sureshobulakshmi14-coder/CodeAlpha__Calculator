// ============================================================
// CodeAlpha Calculator – Main Script
// Handles all calculations, keyboard support, and UI updates
// ============================================================

// ----- DOM Elements -----
const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const buttons = document.querySelectorAll('.btn');

// ----- State Variables -----
let currentInput = '0';          // The number currently being typed
let previousInput = '';         // The stored operand
let operator = null;            // The pending operator (+, -, ×, ÷)
let resetNextInput = false;     // Flag to reset current input after an operation
let errorState = false;         // Flag to indicate an error (e.g., division by zero)

// ----- Helper Functions -----

/**
 * Updates the display with the current expression and preview result.
 * @param {string} expression - The full expression to show in small text
 * @param {string} result - The main result to show in large text
 */
function updateDisplay(expression, result) {
  expressionEl.textContent = expression;
  resultEl.textContent = result;
}

/**
 * Formats a number for display, avoiding unnecessary trailing zeros.
 * @param {number|string} value - The value to format
 * @returns {string} Formatted string
 */
function formatNumber(value) {
  if (value === '' || value === null) return '0';
  const num = parseFloat(value);
  if (isNaN(num)) return value;
  // For integers, show without decimal
  if (Number.isInteger(num)) return num.toString();
  // Otherwise, round to 10 decimal places and remove trailing zeros
  return parseFloat(num.toFixed(10)).toString();
}

/**
 * Resets the calculator to its initial state.
 */
function resetCalculator() {
  currentInput = '0';
  previousInput = '';
  operator = null;
  resetNextInput = false;
  errorState = false;
  updateDisplay('', '0');
}

/**
 * Displays an error message (e.g., division by zero).
 * @param {string} message - The error message to display
 */
function showError(message) {
  errorState = true;
  updateDisplay('', message);
  currentInput = '0';
  previousInput = '';
  operator = null;
  resetNextInput = false;
}

/**
 * Performs the calculation based on the stored operator.
 * @param {number} a - First operand
 * @param {number} b - Second operand
 * @param {string} op - Operator symbol
 * @returns {number|string} Result or error message string
 */
function calculate(a, b, op) {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      if (b === 0) {
        return 'Error: Division by zero';
      }
      return a / b;
    default:
      return b;
  }
}

// ----- Core Logic -----

/**
 * Handles number input (digits and decimal point).
 * @param {string} digit - The digit or '.' to append
 */
function handleNumber(digit) {
  // If in error state, reset everything first
  if (errorState) {
    resetCalculator();
  }

  // Prevent multiple decimal points in the current input
  if (digit === '.' && currentInput.includes('.')) {
    return;
  }

  // If resetNextInput is true, start a new number
  if (resetNextInput) {
    currentInput = digit === '.' ? '0.' : digit;
    resetNextInput = false;
  } else {
    // Append digit, but prevent leading zeros (except for "0." and single "0")
    if (currentInput === '0' && digit !== '.') {
      currentInput = digit;
    } else if (currentInput === '0' && digit === '.') {
      currentInput = '0.';
    } else {
      currentInput += digit;
    }
  }

  // Update display
  const expr = previousInput ? `${previousInput} ${operator || ''} ${currentInput}` : currentInput;
  updateDisplay(expr, currentInput);
}

/**
 * Handles operator input (+, -, ×, ÷, =).
 * @param {string} op - The operator symbol or '='
 */
function handleOperator(op) {
  // If in error state, do nothing
  if (errorState) return;

  const inputValue = parseFloat(currentInput);

  // If there's a previous input and an operator, calculate the intermediate result
  if (previousInput !== '' && operator !== null && !resetNextInput) {
    const result = calculate(parseFloat(previousInput), inputValue, operator);
    if (typeof result === 'string') {
      // Error occurred (e.g., division by zero)
      showError(result);
      return;
    }
    previousInput = formatNumber(result);
    currentInput = previousInput;
  } else if (previousInput === '' || resetNextInput) {
    // First operator or chaining after equals
    previousInput = currentInput;
  }

  // If the operator is '=', we finalize the calculation
  if (op === '=') {
    if (previousInput !== '' && operator !== null) {
      const result = calculate(parseFloat(previousInput), inputValue, operator);
      if (typeof result === 'string') {
        showError(result);
        return;
      }
      const formattedResult = formatNumber(result);
      updateDisplay('', formattedResult);
      currentInput = formattedResult;
      previousInput = '';
      operator = null;
      resetNextInput = true;
    } else {
      // No operator, just show current input
      updateDisplay('', currentInput);
      resetNextInput = true;
    }
    return;
  }

  // Set the new operator
  operator = op;
  resetNextInput = true;

  // Update the display with the expression
  const expr = `${previousInput} ${operator}`;
  updateDisplay(expr, currentInput);
}

/**
 * Handles the percentage operation (divides current input by 100).
 */
function handlePercent() {
  if (errorState) return;

  const value = parseFloat(currentInput);
  if (isNaN(value)) return;

  const percentValue = value / 100;
  currentInput = formatNumber(percentValue);

  // Update display
  if (previousInput && operator) {
    updateDisplay(`${previousInput} ${operator} ${currentInput}`, currentInput);
  } else {
    updateDisplay('', currentInput);
  }
}

/**
 * Handles the negation (+/-) operation.
 */
function handleNegate() {
  if (errorState) return;

  // Toggle the sign
  if (currentInput.startsWith('-')) {
    currentInput = currentInput.slice(1);
  } else if (currentInput !== '0') {
    currentInput = '-' + currentInput;
  }

  // Update display
  if (previousInput && operator) {
    updateDisplay(`${previousInput} ${operator} ${currentInput}`, currentInput);
  } else {
    updateDisplay('', currentInput);
  }
}

/**
 * Handles the delete (DEL) operation – removes the last character.
 */
function handleDelete() {
  if (errorState) {
    resetCalculator();
    return;
  }

  // If resetNextInput is true, do nothing or reset to '0'
  if (resetNextInput) {
    currentInput = '0';
    resetNextInput = false;
  } else {
    // Remove last character
    if (currentInput.length > 1) {
      currentInput = currentInput.slice(0, -1);
    } else {
      currentInput = '0';
    }
  }

  // Update display
  if (previousInput && operator) {
    updateDisplay(`${previousInput} ${operator} ${currentInput}`, currentInput);
  } else {
    updateDisplay('', currentInput);
  }
}

// ----- Event Listeners for Buttons -----

buttons.forEach(button => {
  button.addEventListener('click', () => {
    // Determine the action/number from data attributes
    const action = button.dataset.action;
    const number = button.dataset.number;

    // Number buttons
    if (number !== undefined) {
      handleNumber(number);
      return;
    }

    // Action buttons
    switch (action) {
      case 'clear':
        resetCalculator();
        break;
      case 'delete':
        handleDelete();
        break;
      case 'percent':
        handlePercent();
        break;
      case 'negate':
        handleNegate();
        break;
      case 'add':
      case 'subtract':
      case 'multiply':
      case 'divide':
      case 'equal': {
        // Map action to operator symbol
        let op;
        if (action === 'add') op = '+';
        else if (action === 'subtract') op = '-';
        else if (action === 'multiply') op = '×';
        else if (action === 'divide') op = '÷';
        else if (action === 'equal') op = '=';
        handleOperator(op);
        break;
      }
      default:
        break;
    }
  });
});

// ----- Keyboard Support -----

document.addEventListener('keydown', (event) => {
  const key = event.key;

  // Prevent default behavior for keys that might scroll or trigger browser actions
  if (['+', '-', '*', '/', '%', 'Enter', 'Backspace', 'Escape', '.'].includes(key)) {
    event.preventDefault();
  }

  // Numbers and decimal point
  if (/^[0-9]$/.test(key)) {
    handleNumber(key);
    return;
  }
  if (key === '.') {
    handleNumber('.');
    return;
  }

  // Operators
  if (key === '+') {
    handleOperator('+');
    return;
  }
  if (key === '-') {
    handleOperator('-');
    return;
  }
  if (key === '*') {
    handleOperator('×');
    return;
  }
  if (key === '/') {
    handleOperator('÷');
    return;
  }
  if (key === '%') {
    handlePercent();
    return;
  }

  // Equal / Enter
  if (key === 'Enter' || key === '=') {
    handleOperator('=');
    return;
  }

  // Backspace / Delete
  if (key === 'Backspace') {
    handleDelete();
    return;
  }

  // Escape to clear all
  if (key === 'Escape') {
    resetCalculator();
    return;
  }

  // Toggle sign with 'n' or 'N' (optional)
  if (key === 'n' || key === 'N') {
    handleNegate();
  }
});

// ----- Initialize Display on Load -----
updateDisplay('', '0');