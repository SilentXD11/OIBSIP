/*
 * Calculator: OIBSIP Web Development Level 2, Task 1
 *
 * The expression is kept as a list of tokens, for example
 *   ["5", "+", "3", "×", "2"]
 * Numbers are stored as strings while they are being typed so that
 * inputs like "0." or "12.50" show exactly as entered.
 *
 * Evaluation does not use eval(). It walks the tokens twice:
 *   1. resolve × and ÷ from left to right
 *   2. resolve + and − from left to right
 * so 5 + 3 × 2 = 11, following normal operator precedence.
 */

(function () {
  "use strict";

  const OPERATORS = ["+", "−", "×", "÷"];
  const MAX_DIGITS = 15;
  const DIVIDE_BY_ZERO = "Cannot divide by zero";

  const expressionEl = document.getElementById("expression");
  const resultEl = document.getElementById("result");
  const keysEl = document.getElementById("keys");
  const themeToggle = document.getElementById("themeToggle");

  const state = {
    tokens: [],          // the expression being built
    lastExpression: "",  // shown above the answer after "="
    justEvaluated: false,
    error: null,
  };

  /* ---------- helpers ---------- */

  const isOperator = (token) => OPERATORS.includes(token);
  const lastToken = () => state.tokens[state.tokens.length - 1];
  const lastIsNumber = () => state.tokens.length > 0 && !isOperator(lastToken());

  function digitCount(numberString) {
    return numberString.replace(/[^0-9]/g, "").length;
  }

  // Round away floating point noise such as 0.1 + 0.2 = 0.30000000000000004
  function tidy(value) {
    return parseFloat(value.toPrecision(12));
  }

  function formatNumber(value) {
    if (!Number.isFinite(value)) return "Error";
    const abs = Math.abs(value);
    if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) {
      return value.toExponential(6).replace(/\.?0+e/, "e");
    }
    return String(tidy(value));
  }

  // Adds thousands separators for display, keeping whatever was typed after "."
  function prettify(numberString) {
    if (numberString.includes("e")) return numberString;
    const negative = numberString.startsWith("-");
    const body = negative ? numberString.slice(1) : numberString;
    const [intPart, decPart] = body.split(".");
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const joined = decPart !== undefined ? grouped + "." + decPart : grouped;
    return negative ? "−" + joined : joined;
  }

  function tokensToText(tokens) {
    return tokens
      .map((t) => (isOperator(t) ? " " + t + " " : prettify(t)))
      .join("")
      .trim();
  }

  /* ---------- evaluation (no eval) ---------- */

  function applyOperator(a, operator, b) {
    switch (operator) {
      case "+":
        return a + b;
      case "−":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        if (b === 0) throw new Error(DIVIDE_BY_ZERO);
        return a / b;
      default:
        throw new Error("Unknown operator " + operator);
    }
  }

  function evaluate(tokens) {
    const list = tokens.slice();
    // Drop a trailing operator, e.g. "5 + " becomes "5"
    while (list.length && isOperator(list[list.length - 1])) list.pop();
    if (list.length === 0) return 0;

    // Pass 1: × and ÷
    const firstPass = [parseFloat(list[0])];
    for (let i = 1; i < list.length; i += 2) {
      const operator = list[i];
      const next = parseFloat(list[i + 1]);
      if (operator === "×" || operator === "÷") {
        const left = firstPass.pop();
        firstPass.push(applyOperator(left, operator, next));
      } else {
        firstPass.push(operator, next);
      }
    }

    // Pass 2: + and −
    let total = firstPass[0];
    for (let i = 1; i < firstPass.length; i += 2) {
      total = applyOperator(total, firstPass[i], firstPass[i + 1]);
    }
    return tidy(total);
  }

  /* ---------- input handlers ---------- */

  // After "=" or an error, typing a digit starts a new calculation
  function startFreshIfNeeded() {
    if (state.error || state.justEvaluated) {
      state.tokens = [];
      state.lastExpression = "";
      state.error = null;
      state.justEvaluated = false;
    }
  }

  // After "=", an operator continues from the answer
  function continueFromResult() {
    if (state.error) {
      state.tokens = [];
      state.error = null;
    }
    state.justEvaluated = false;
    state.lastExpression = "";
  }

  function inputDigit(digit) {
    startFreshIfNeeded();
    if (lastIsNumber()) {
      const current = lastToken();
      if (digitCount(current) >= MAX_DIGITS) return;
      if (current === "0") state.tokens[state.tokens.length - 1] = digit;
      else if (current === "-0") state.tokens[state.tokens.length - 1] = "-" + digit;
      else state.tokens[state.tokens.length - 1] = current + digit;
    } else {
      state.tokens.push(digit);
    }
  }

  function inputDecimal() {
    startFreshIfNeeded();
    if (lastIsNumber()) {
      const current = lastToken();
      if (current.includes(".") || current.includes("e")) return;
      state.tokens[state.tokens.length - 1] = current + ".";
    } else {
      state.tokens.push("0.");
    }
  }

  function inputOperator(operator) {
    continueFromResult();
    if (state.tokens.length === 0) {
      // Allow starting with a minus sign to type a negative number
      if (operator === "−") {
        state.tokens.push("-0");
        return;
      }
      state.tokens.push("0");
    }
    if (isOperator(lastToken())) {
      // Pressing a second operator replaces the first one
      state.tokens[state.tokens.length - 1] = operator;
      return;
    }
    // Clean up a dangling "." such as "5."
    const current = lastToken();
    if (current.endsWith(".")) state.tokens[state.tokens.length - 1] = current.slice(0, -1);
    state.tokens.push(operator);
  }

  function negate() {
    if (state.error) return;
    if (state.justEvaluated) continueFromResult();
    if (!lastIsNumber()) {
      state.tokens.push("-0");
      return;
    }
    const current = lastToken();
    state.tokens[state.tokens.length - 1] = current.startsWith("-") ? current.slice(1) : "-" + current;
  }

  function percent() {
    if (state.error || !lastIsNumber()) return;
    if (state.justEvaluated) continueFromResult();
    const value = parseFloat(lastToken()) / 100;
    state.tokens[state.tokens.length - 1] = formatNumber(value);
  }

  function backspace() {
    if (state.error) {
      clearAll();
      return;
    }
    if (state.justEvaluated) {
      // Edit the answer instead of the old expression
      state.justEvaluated = false;
      state.lastExpression = "";
    }
    if (state.tokens.length === 0) return;

    const current = lastToken();
    if (isOperator(current) || current.length <= 1 || current.includes("e")) {
      state.tokens.pop();
    } else {
      const shorter = current.slice(0, -1);
      if (shorter === "-" || shorter === "") state.tokens.pop();
      else state.tokens[state.tokens.length - 1] = shorter;
    }
  }

  function clearAll() {
    state.tokens = [];
    state.lastExpression = "";
    state.justEvaluated = false;
    state.error = null;
  }

  function equals() {
    if (state.error || state.tokens.length === 0) return;
    if (state.justEvaluated) return;

    const cleaned = state.tokens.slice();
    while (cleaned.length && isOperator(cleaned[cleaned.length - 1])) cleaned.pop();
    if (cleaned.length === 0) return;

    try {
      const value = evaluate(cleaned);
      state.lastExpression = tokensToText(cleaned) + " =";
      state.tokens = [formatNumber(value)];
      state.justEvaluated = true;
    } catch (err) {
      state.lastExpression = tokensToText(cleaned);
      state.error = err.message === DIVIDE_BY_ZERO ? DIVIDE_BY_ZERO : "Error";
      state.tokens = [];
    }
  }

  /* ---------- rendering ---------- */

  function setResultSize(text) {
    resultEl.classList.remove("is-medium", "is-small");
    if (text.length > 14) resultEl.classList.add("is-small");
    else if (text.length > 10) resultEl.classList.add("is-medium");
  }

  function highlightOperator() {
    const active = isOperator(lastToken()) && !state.error ? lastToken() : null;
    keysEl.querySelectorAll(".key-op").forEach((key) => {
      key.classList.toggle("is-active", key.dataset.operator === active);
    });
  }

  function render() {
    resultEl.classList.remove("is-error", "is-preview");

    if (state.error) {
      expressionEl.textContent = state.lastExpression;
      resultEl.textContent = state.error;
      resultEl.classList.add("is-error");
      highlightOperator();
      return;
    }

    if (state.justEvaluated) {
      expressionEl.textContent = state.lastExpression;
      const text = prettify(state.tokens[0]);
      resultEl.textContent = text;
      setResultSize(text);
      highlightOperator();
      return;
    }

    // While typing: the whole expression on top, the current number or a
    // live preview of the answer underneath.
    expressionEl.textContent = tokensToText(state.tokens);

    let main;
    if (state.tokens.length === 0) {
      main = "0";
    } else if (lastIsNumber() && state.tokens.length === 1) {
      main = prettify(lastToken());
    } else {
      try {
        main = prettify(formatNumber(evaluate(state.tokens)));
        resultEl.classList.add("is-preview");
      } catch (err) {
        main = lastIsNumber() ? prettify(lastToken()) : "";
      }
    }
    resultEl.textContent = main;
    setResultSize(main);
    expressionEl.scrollLeft = expressionEl.scrollWidth;
    highlightOperator();
  }

  /* ---------- events ---------- */

  function handleKey(button) {
    const { digit, operator, action } = button.dataset;
    if (digit !== undefined) inputDigit(digit);
    else if (operator !== undefined) inputOperator(operator);
    else {
      switch (action) {
        case "decimal":
          inputDecimal();
          break;
        case "clear":
          clearAll();
          break;
        case "backspace":
          backspace();
          break;
        case "negate":
          negate();
          break;
        case "percent":
          percent();
          break;
        case "equals":
          equals();
          break;
        default:
          return;
      }
    }
    render();
  }

  // One listener per button, attached in JavaScript (no inline onclick)
  keysEl.querySelectorAll(".key").forEach((button) => {
    button.addEventListener("click", () => handleKey(button));
  });

  // Physical keyboard support
  const KEY_MAP = {
    "+": '[data-operator="+"]',
    "-": '[data-operator="−"]',
    "*": '[data-operator="×"]',
    x: '[data-operator="×"]',
    "/": '[data-operator="÷"]',
    ".": '[data-action="decimal"]',
    ",": '[data-action="decimal"]',
    "%": '[data-action="percent"]',
    Enter: '[data-action="equals"]',
    "=": '[data-action="equals"]',
    Backspace: '[data-action="backspace"]',
    Delete: '[data-action="clear"]',
    Escape: '[data-action="clear"]',
    c: '[data-action="clear"]',
    C: '[data-action="clear"]',
  };

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const selector = /^[0-9]$/.test(event.key) ? `[data-digit="${event.key}"]` : KEY_MAP[event.key];
    if (!selector) return;
    const button = keysEl.querySelector(selector);
    if (!button) return;
    event.preventDefault();
    button.classList.add("is-pressed");
    setTimeout(() => button.classList.remove("is-pressed"), 100);
    handleKey(button);
  });

  // Light / dark theme, remembered between visits
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.querySelector(".theme-icon").textContent = theme === "light" ? "☾" : "☀";
  }

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    applyTheme(next);
    try {
      localStorage.setItem("calc-theme", next);
    } catch (err) {
      /* storage can be blocked; the toggle still works for this visit */
    }
  });

  let savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("calc-theme") || "dark";
  } catch (err) {
    /* ignore */
  }
  applyTheme(savedTheme);
  render();
})();
