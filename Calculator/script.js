class Calculator {
    constructor() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = null;
        this.shouldResetScreen = false;
        this.memory = 0;
        this.history = JSON.parse(localStorage.getItem('calcHistory')) || [];
        this.waitingForSecondOperand = false;

        this.currentOperandEl = document.getElementById('currentOperand');
        this.previousOperandEl = document.getElementById('previousOperand');
        this.historyList = document.getElementById('historyList');

        this.init();
    }

    init() {
        // Button click handlers
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', () => {
                this.handleAction(button.dataset.action);
                this.addRipple(button);
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Clear history button
        document.getElementById('clearHistory').addEventListener('click', () => {
            this.history = [];
            localStorage.removeItem('calcHistory');
            this.renderHistory();
        });

        // Render saved history
        this.renderHistory();
        this.updateDisplay();
    }

    addRipple(button) {
        button.classList.add('clicked');
        setTimeout(() => button.classList.remove('clicked'), 150);
    }

    handleAction(action) {
        // Numbers
        if (/^[0-9]$/.test(action)) {
            this.inputNumber(action);
        }
        // Decimal
        else if (action === 'decimal') {
            this.inputDecimal();
        }
        // Operators
        else if (['add', 'subtract', 'multiply', 'divide', 'power'].includes(action)) {
            this.handleOperator(action);
        }
        // Equals
        else if (action === 'equals') {
            this.calculate();
        }
        // Clear
        else if (action === 'clear') {
            this.clear();
        }
        // Delete
        else if (action === 'delete') {
            this.delete();
        }
        // Percent
        else if (action === 'percent') {
            this.percent();
        }
        // Toggle sign
        else if (action === 'toggle-sign') {
            this.toggleSign();
        }
        // Scientific functions
        else if (action === 'sqrt') {
            this.scientificFunction('sqrt');
        }
        else if (action === 'square') {
            this.scientificFunction('square');
        }
        else if (action === 'cube') {
            this.scientificFunction('cube');
        }
        else if (action === 'inverse') {
            this.scientificFunction('inverse');
        }
        else if (action === 'sin') {
            this.scientificFunction('sin');
        }
        else if (action === 'cos') {
            this.scientificFunction('cos');
        }
        else if (action === 'tan') {
            this.scientificFunction('tan');
        }
        else if (action === 'log') {
            this.scientificFunction('log');
        }
        else if (action === 'ln') {
            this.scientificFunction('ln');
        }
        // Constants
        else if (action === 'pi') {
            this.currentOperand = Math.PI.toString();
            this.shouldResetScreen = true;
        }
        else if (action === 'e') {
            this.currentOperand = Math.E.toString();
            this.shouldResetScreen = true;
        }
        // Memory
        else if (action === 'mc') {
            this.memory = 0;
        }
        else if (action === 'mr') {
            this.currentOperand = this.memory.toString();
            this.shouldResetScreen = true;
        }
        else if (action === 'm-plus') {
            this.memory += parseFloat(this.currentOperand) || 0;
        }
        else if (action === 'm-minus') {
            this.memory -= parseFloat(this.currentOperand) || 0;
        }

        this.updateDisplay();
    }

    inputNumber(num) {
        if (this.currentOperand === 'Error') {
            this.currentOperand = num;
            return;
        }
        if (this.shouldResetScreen) {
            this.currentOperand = num;
            this.shouldResetScreen = false;
            return;
        }
        if (this.currentOperand === '0' && num !== '0') {
            this.currentOperand = num;
        } else if (this.currentOperand === '0' && num === '0') {
            return;
        } else {
            if (this.currentOperand.replace(/[^0-9]/g, '').length >= 15) return;
            this.currentOperand += num;
        }
    }

    inputDecimal() {
        if (this.shouldResetScreen) {
            this.currentOperand = '0.';
            this.shouldResetScreen = false;
            return;
        }
        if (this.currentOperand.includes('.')) return;
        this.currentOperand += '.';
    }

    handleOperator(op) {
        if (this.currentOperand === 'Error') return;

        const operatorSymbols = {
            add: ' + ',
            subtract: ' − ',
            multiply: ' × ',
            divide: ' ÷ ',
            power: ' ^ '
        };

        if (this.operation !== null && !this.shouldResetScreen) {
            this.calculate(false);
        }

        this.operation = op;
        this.previousOperand = this.currentOperand + operatorSymbols[op];
        this.shouldResetScreen = true;

        // Highlight active operator
        document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`[data-action="${op}"]`);
        if (activeBtn) activeBtn.classList.add('active');
    }

    calculate(addToHistory = true) {
        if (this.operation === null) return;
        if (this.currentOperand === 'Error') return;

        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        let result;
        const expression = this.previousOperand + this.currentOperand;

        switch (this.operation) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = null;
                    this.shouldResetScreen = true;
                    this.updateDisplay();
                    return;
                }
                result = prev / current;
                break;
            case 'power':
                result = Math.pow(prev, current);
                break;
            default:
                return;
        }

        // Handle floating point precision
        result = this.roundResult(result);

        if (addToHistory) {
            this.addHistory(expression, result.toString());
        }

        this.currentOperand = result.toString();
        this.previousOperand = '';
        this.operation = null;
        this.shouldResetScreen = true;

        // Remove active operator highlight
        document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
    }

    roundResult(num) {
        if (Number.isInteger(num)) return num;
        // Round to 10 decimal places to avoid floating point issues
        return parseFloat(num.toPrecision(12));
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = null;
        this.shouldResetScreen = false;
        document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.shouldResetScreen) return;
        this.currentOperand = this.currentOperand.slice(0, -1);
        if (this.currentOperand === '' || this.currentOperand === '-') {
            this.currentOperand = '0';
        }
    }

    percent() {
        if (this.currentOperand === 'Error') return;
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = this.roundResult(current / 100).toString();
    }

    toggleSign() {
        if (this.currentOperand === 'Error' || this.currentOperand === '0') return;
        if (this.currentOperand.startsWith('-')) {
            this.currentOperand = this.currentOperand.slice(1);
        } else {
            this.currentOperand = '-' + this.currentOperand;
        }
    }

    scientificFunction(func) {
        if (this.currentOperand === 'Error') return;
        const num = parseFloat(this.currentOperand);
        if (isNaN(num)) return;

        let result;
        let expression;

        switch (func) {
            case 'sqrt':
                if (num < 0) {
                    this.currentOperand = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = Math.sqrt(num);
                expression = `√(${num})`;
                break;
            case 'square':
                result = num * num;
                expression = `(${num})²`;
                break;
            case 'cube':
                result = num * num * num;
                expression = `(${num})³`;
                break;
            case 'inverse':
                if (num === 0) {
                    this.currentOperand = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = 1 / num;
                expression = `1/(${num})`;
                break;
            case 'sin':
                result = Math.sin(num * Math.PI / 180); // degrees
                expression = `sin(${num}°)`;
                break;
            case 'cos':
                result = Math.cos(num * Math.PI / 180);
                expression = `cos(${num}°)`;
                break;
            case 'tan':
                result = Math.tan(num * Math.PI / 180);
                expression = `tan(${num}°)`;
                break;
            case 'log':
                if (num <= 0) {
                    this.currentOperand = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = Math.log10(num);
                expression = `log(${num})`;
                break;
            case 'ln':
                if (num <= 0) {
                    this.currentOperand = 'Error';
                    this.updateDisplay();
                    return;
                }
                result = Math.log(num);
                expression = `ln(${num})`;
                break;
            default:
                return;
        }

        result = this.roundResult(result);
        this.addHistory(expression, result.toString());
        this.currentOperand = result.toString();
        this.shouldResetScreen = true;
    }

    updateDisplay() {
        const displayValue = this.currentOperand;

        // Shrink font for long numbers
        if (displayValue.length > 12) {
            this.currentOperandEl.classList.add('shrink');
        } else {
            this.currentOperandEl.classList.remove('shrink');
        }

        // Error state
        if (displayValue === 'Error') {
            this.currentOperandEl.classList.add('error');
        } else {
            this.currentOperandEl.classList.remove('error');
        }

        // Format number for display
        if (displayValue !== 'Error') {
            this.currentOperandEl.textContent = this.formatNumber(displayValue);
        } else {
            this.currentOperandEl.textContent = 'Error';
        }

        this.previousOperandEl.textContent = this.previousOperand;
    }

    formatNumber(numStr) {
        if (numStr.includes('e')) return numStr; // scientific notation
        
        const parts = numStr.split('.');
        const intPart = parts[0];
        const decPart = parts[1];

        // Add commas to integer part
        const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

        if (decPart !== undefined) {
            return formatted + '.' + decPart;
        }
        return formatted;
    }

    addHistory(expression, result) {
        const item = { expression, result, timestamp: Date.now() };
        this.history.unshift(item);
        if (this.history.length > 50) this.history.pop(); // limit
        localStorage.setItem('calcHistory', JSON.stringify(this.history));
        this.renderHistory();
    }

    renderHistory() {
        this.historyList.innerHTML = '';
        this.history.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">= ${this.formatNumber(item.result)}</div>
            `;
            div.addEventListener('click', () => {
                this.currentOperand = item.result;
                this.shouldResetScreen = true;
                this.updateDisplay();
            });
            this.historyList.appendChild(div);
        });
    }

    handleKeyboard(e) {
        e.preventDefault();

        if (e.key >= '0' && e.key <= '9') this.handleAction(e.key);
        else if (e.key === '.') this.handleAction('decimal');
        else if (e.key === '+') this.handleAction('add');
        else if (e.key === '-') this.handleAction('subtract');
        else if (e.key === '*') this.handleAction('multiply');
        else if (e.key === '/') this.handleAction('divide');
        else if (e.key === 'Enter' || e.key === '=') this.handleAction('equals');
        else if (e.key === 'Backspace') this.handleAction('delete');
        else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') this.handleAction('clear');
        else if (e.key === '%') this.handleAction('percent');
        else if (e.key === '^') this.handleAction('power');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});