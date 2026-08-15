const display = document.getElementById("display");

const numberButtons = document.querySelectorAll(".number");
const operatorButtons = document.querySelectorAll(".operator");

const clearButton = document.getElementById("clear");
const backspaceButton = document.getElementById("backspace");
const equalsButton = document.getElementById("equals");

let currentNumber = "";
let previousNumber = "";
let currentOperator = "";
let shouldResetDisplay = false;


// --------------------
// Number buttons
// --------------------

numberButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const number = button.textContent;

        if (shouldResetDisplay) {
            currentNumber = "";
            shouldResetDisplay = false;
        }

        // Prevent multiple decimal points
        if (number === "." && currentNumber.includes(".")) {
            return;
        }

        // Don't allow multiple leading zeros
        if (currentNumber === "0" && number !== ".") {
            currentNumber = "";
        }

        currentNumber += number;

        display.value = currentNumber;
    });
});


// --------------------
// Operator buttons
// --------------------

operatorButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const selectedOperator = button.textContent;

        if (currentNumber === "" && previousNumber === "") {
            return;
        }

        // If the user presses another operator,
        // calculate the previous operation first.
        if (previousNumber !== "" && currentNumber !== "") {

            const result = calculate(
                parseFloat(previousNumber),
                parseFloat(currentNumber),
                currentOperator
            );

            if (result === "Error") {
                display.value = "Error";
                resetCalculator();
                return;
            }

            previousNumber = result.toString();
            display.value = previousNumber;
            currentNumber = "";
        }

        else if (currentNumber !== "") {
            previousNumber = currentNumber;
            currentNumber = "";
        }

        currentOperator = selectedOperator;
        shouldResetDisplay = false;
    });
});


// --------------------
// Equals
// --------------------

equalsButton.addEventListener("click", function() {

    if (
        previousNumber === "" ||
        currentNumber === "" ||
        currentOperator === ""
    ) {
        return;
    }

    const result = calculate(
        parseFloat(previousNumber),
        parseFloat(currentNumber),
        currentOperator
    );

    if (result === "Error") {
        display.value = "Cannot divide by zero";
        resetCalculator();
        return;
    }

    display.value = result;

    currentNumber = result.toString();
    previousNumber = "";
    currentOperator = "";
    shouldResetDisplay = true;
});


// --------------------
// Calculation function
// --------------------

function calculate(number1, number2, operator) {

    if (operator === "+") {
        return number1 + number2;
    }

    if (operator === "-") {
        return number1 - number2;
    }

    if (operator === "×") {
        return number1 * number2;
    }

    if (operator === "÷") {

        if (number2 === 0) {
            return "Error";
        }

        return number1 / number2;
    }

    return number2;
}


// --------------------
// Clear
// --------------------

clearButton.addEventListener("click", function() {

    resetCalculator();
    display.value = "";
});


// --------------------
// Backspace
// --------------------

backspaceButton.addEventListener("click", function() {

    if (shouldResetDisplay) {
        return;
    }

    currentNumber = currentNumber.slice(0, -1);

    display.value = currentNumber;
});


// --------------------
// Reset
// --------------------

function resetCalculator() {

    currentNumber = "";
    previousNumber = "";
    currentOperator = "";
    shouldResetDisplay = false;
}


// --------------------
// Keyboard support
// --------------------

document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (
        (key >= "0" && key <= "9") ||
        key === "."
    ) {

        const button = Array.from(numberButtons).find(
            function(button) {
                return button.textContent === key;
            }
        );

        if (button) {
            button.click();
        }
    }

    else if (
        key === "+" ||
        key === "-" ||
        key === "*" ||
        key === "/"
    ) {

        let operator = key;

        if (key === "*") {
            operator = "×";
        }

        if (key === "/") {
            operator = "÷";
        }

        const button = Array.from(operatorButtons).find(
            function(button) {
                return button.textContent === operator;
            }
        );

        if (button) {
            button.click();
        }
    }

    else if (key === "Enter" || key === "=") {
        equalsButton.click();
    }

    else if (key === "Backspace") {
        backspaceButton.click();
    }

    else if (key === "Escape") {
        clearButton.click();
    }
});