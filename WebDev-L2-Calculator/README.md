# Calculator (Web Development Level 2, Task 1)

A browser calculator built with plain HTML, CSS and JavaScript for the Oasis Infobyte Summer Internship Program (OIBSIP), track **Web Development & Designing**, Level 2, Task 1.

![Calculator showing 5 + 3 × 2 = 11](screenshots/02-operator-chaining.png)

## Features

| Requirement from the task card | How it is done |
| --- | --- |
| Display shows the current input and result | Two-line display: the full expression on top, the current number or answer below. While typing, a grey live preview of the answer is shown. |
| Numeric buttons 0–9 and a decimal point | Digit keys plus `.`; a second decimal point in the same number is ignored and leading zeros are tidied. |
| Operators + − × ÷ | Four operator keys. Pressing a second operator in a row replaces the first. The active operator is outlined. |
| Equals (=) | Evaluates the expression and shows it above the answer, e.g. `5 + 3 × 2 =` / `11`. |
| Clear (C) | Resets everything. |
| Backspace | `⌫` removes the last character (digit, point or operator). |
| Division by zero | Shows **"Cannot divide by zero"** in red instead of `Infinity` or crashing. The next key press starts fresh. |
| Operator chaining | Expressions like `5 + 3 × 2` can be typed in one go and follow normal precedence (× and ÷ before + and −), so the answer is 11. Pressing an operator after `=` keeps going from the answer. |
| CSS Grid button layout | `.keys { display: grid; grid-template-columns: repeat(4, 1fr); }` |
| Event listeners, no inline `onclick` | Every button gets a listener with `addEventListener` in `script.js`; the HTML has no inline handlers. |
| No `eval()` | The expression is stored as a list of tokens and evaluated by hand in two passes (× ÷ first, then + −) with a `switch` and `parseFloat()`. |

Extras:

- Keyboard support: digits, `+ - * /`, `.`, `%`, `Enter` or `=`, `Backspace`, `Esc` or `Delete`
- `±` (change sign) and `%` (divide the current number by 100)
- Floating point clean-up, so `0.1 + 0.2` shows `0.3`
- Thousands separators, and the font shrinks for long numbers
- Light and dark theme toggle, remembered with `localStorage`
- Responsive layout for phones and desktops

## Tech stack

- HTML5
- CSS3 (Grid, Flexbox, custom properties)
- Vanilla JavaScript (no libraries)

## Run it locally

No build step or install is needed.

1. Clone the repository: `git clone https://github.com/SilentXD11/OIBSIP.git`
2. Open `OIBSIP/WebDev-L2-Calculator/index.html` in any modern browser (double-click it).

Or serve the folder, for example with the VS Code **Live Server** extension, or:

```bash
cd OIBSIP/WebDev-L2-Calculator
python3 -m http.server 8000
# then open http://localhost:8000
```

## Project structure

```
WebDev-L2-Calculator/
├── index.html      # markup: display and button grid
├── style.css       # layout, Grid, themes, responsive rules
├── script.js       # calculator logic and event listeners
├── screenshots/    # images used below
└── README.md
```

## Screenshots

| Start | Operator chaining (live preview) | Result |
| --- | --- | --- |
| ![Start](screenshots/01-home.png) | ![Chaining](screenshots/02-operator-chaining.png) | ![Result](screenshots/03-result.png) |

| Division by zero | Light theme | Mobile |
| --- | --- | --- |
| ![Divide by zero](screenshots/04-divide-by-zero.png) | ![Light theme](screenshots/05-light-theme.png) | ![Mobile](screenshots/06-mobile.png) |

## How the evaluation works

1. Each key press updates a token list such as `["5", "+", "3", "×", "2"]`.
2. On `=`, a trailing operator is dropped, then:
   - **Pass 1** walks the list and immediately resolves every `×` and `÷`, giving `[5, "+", 6]`.
   - **Pass 2** resolves `+` and `−` from left to right, giving `11`.
3. Division checks for a zero divisor and throws, which the UI shows as "Cannot divide by zero".
4. The answer is rounded to 12 significant digits to hide floating point noise.

---

Made by Sahil as part of the Oasis Infobyte internship. #oasisinfobyte
