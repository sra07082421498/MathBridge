// MathBridge
// LaTeX → Hangul Equation Converter

const HWP_SYMBOLS = {
    "\\pm": "+-",
    "\\times": "times",
    "\\cdot": "cdot",
    "\\div": "div",
    "\\neq": "!=",
    "\\leq": "<=",
    "\\geq": ">=",
    "\\approx": "approx",
    "\\infty": "infty",
    "\\pi": "pi",
    "\\alpha": "alpha",
    "\\beta": "beta",
    "\\gamma": "gamma",
    "\\delta": "delta",
    "\\theta": "theta",
    "\\lambda": "lambda",
    "\\mu": "mu",
    "\\sigma": "sigma",
    "\\omega": "omega",
    "\\Delta": "DELTA",
    "\\Omega": "OMEGA",
    "\\rightarrow": "->",
    "\\leftarrow": "<-",
    "\\Rightarrow": "=>"
};

function readGroup(text, start) {
    if (text[start] !== "{") {
        return { value: text[start] || "", end: start + 1 };
    }

    let depth = 1;
    let i = start + 1;

    while (i < text.length && depth > 0) {
        if (text[i] === "{") depth++;
        if (text[i] === "}") depth--;
        i++;
    }

    if (depth !== 0) {
        throw new Error("중괄호가 닫히지 않았습니다.");
    }

    return {
        value: text.slice(start + 1, i - 1),
        end: i
    };
}

function convertLatex(text) {
    let result = "";
    let i = 0;

    while (i < text.length) {

        const char = text[i];

        // 공백
        if (/\s/.test(char)) {
            result += " ";
            i++;
            continue;
        }

        // LaTeX 명령어
        if (char === "\\") {

            let j = i + 1;

            while (j < text.length && /[a-zA-Z]/.test(text[j])) {
                j++;
            }

            const command = text.slice(i, j);

            // 분수
            if (command === "\\frac") {
                const numerator = readGroup(text, j);
                const denominator = readGroup(text, numerator.end);

                result += "{"
                    + convertLatex(numerator.value)
                    + "} over {"
                    + convertLatex(denominator.value)
                    + "}";

                i = denominator.end;
                continue;
            }

            // 제곱근
            if (command === "\\sqrt") {
                const group = readGroup(text, j);

                result += "sqrt{"
                    + convertLatex(group.value)
                    + "}";

                i = group.end;
                continue;
            }

            // 일반 기호
            if (HWP_SYMBOLS[command]) {
                result += HWP_SYMBOLS[command];
                i = j;
                continue;
            }

            // 괄호 크기 지정 명령
            if (command === "\\left" || command === "\\right") {
                i = j;
                continue;
            }

            // 공백 및 줄바꿈 명령
            if (["\\,", "\\;", "\\!", "\\quad", "\\qquad"].includes(command)) {
                result += " ";
                i = command.length === 2 ? i + 2 : j;
                continue;
            }

            // 지원하지 않는 명령어
            result += command;
            i = j;
            continue;
        }

        // 중괄호
        if (char === "{") {
            const group = readGroup(text, i);

            result += "{"
                + convertLatex(group.value)
                + "}";

            i = group.end;
            continue;
        }

        // 일반 문자
        result += char;
        i++;
    }

    return result;
}

// 전역 함수
window.MathBridgeConverter = {
    latexToHwp: convertLatex
};
