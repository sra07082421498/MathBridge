```javascript
// ==========================================
// MathBridge
// LaTeX → Hangul Equation Converter
// Version 0.2
// ==========================================

const HWP_SYMBOLS = {
    // 연산 기호
    "\\pm": "+-",
    "\\mp": "-+",
    "\\times": "times",
    "\\cdot": "cdot",
    "\\div": "div",
    "\\ast": "ast",
    "\\star": "star",
    "\\circ": "circ",
    "\\bullet": "bullet",

    // 비교 기호
    "\\neq": "!=",
    "\\ne": "!=",
    "\\leq": "<=",
    "\\le": "<=",
    "\\geq": ">=",
    "\\ge": ">=",
    "\\approx": "approx",
    "\\equiv": "equiv",
    "\\propto": "propto",
    "\\sim": "sim",
    "\\simeq": "simeq",

    // 집합
    "\\in": "in",
    "\\notin": "notin",
    "\\subset": "subset",
    "\\supset": "supset",
    "\\subseteq": "subseteq",
    "\\supseteq": "supseteq",
    "\\cup": "cup",
    "\\cap": "cap",
    "\\emptyset": "emptyset",
    "\\varnothing": "emptyset",

    // 논리
    "\\forall": "forall",
    "\\exists": "exists",
    "\\nexists": "nexists",
    "\\land": "and",
    "\\lor": "or",
    "\\neg": "not",
    "\\therefore": "therefore",
    "\\because": "because",

    // 화살표
    "\\rightarrow": "->",
    "\\to": "->",
    "\\leftarrow": "<-",
    "\\gets": "<-",
    "\\Rightarrow": "=>",
    "\\Leftarrow": "<=",
    "\\Leftrightarrow": "<=>",
    "\\leftrightarrow": "<->",
    "\\uparrow": "uparrow",
    "\\downarrow": "downarrow",

    // 기타 수학 기호
    "\\infty": "infty",
    "\\partial": "partial",
    "\\nabla": "nabla",
    "\\hbar": "hbar",
    "\\ell": "ell",
    "\\Re": "Re",
    "\\Im": "Im",
    "\\angle": "angle",
    "\\perp": "perp",
    "\\parallel": "parallel",
    "\\degree": "degree",
    "\\prime": "prime",

    // 그리스 문자 소문자
    "\\alpha": "alpha",
    "\\beta": "beta",
    "\\gamma": "gamma",
    "\\delta": "delta",
    "\\epsilon": "epsilon",
    "\\varepsilon": "varepsilon",
    "\\zeta": "zeta",
    "\\eta": "eta",
    "\\theta": "theta",
    "\\vartheta": "vartheta",
    "\\iota": "iota",
    "\\kappa": "kappa",
    "\\lambda": "lambda",
    "\\mu": "mu",
    "\\nu": "nu",
    "\\xi": "xi",
    "\\pi": "pi",
    "\\varpi": "varpi",
    "\\rho": "rho",
    "\\varrho": "varrho",
    "\\sigma": "sigma",
    "\\varsigma": "varsigma",
    "\\tau": "tau",
    "\\upsilon": "upsilon",
    "\\phi": "phi",
    "\\varphi": "varphi",
    "\\chi": "chi",
    "\\psi": "psi",
    "\\omega": "omega",

    // 그리스 문자 대문자
    "\\Gamma": "GAMMA",
    "\\Delta": "DELTA",
    "\\Theta": "THETA",
    "\\Lambda": "LAMBDA",
    "\\Xi": "XI",
    "\\Pi": "PI",
    "\\Sigma": "SIGMA",
    "\\Upsilon": "UPSILON",
    "\\Phi": "PHI",
    "\\Psi": "PSI",
    "\\Omega": "OMEGA"
};


// ==========================================
// 수식 그룹 분석
// ==========================================

function readGroup(text, start) {

    if (text[start] !== "{") {
        return {
            value: text[start] || "",
            end: start + 1
        };
    }

    let depth = 1;
    let i = start + 1;

    while (i < text.length && depth > 0) {

        if (text[i] === "\\") {
            i += 2;
            continue;
        }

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


// ==========================================
// 대괄호 그룹 분석
// ==========================================

function readOptionalGroup(text, start) {

    if (text[start] !== "[") {
        return null;
    }

    let depth = 1;
    let i = start + 1;

    while (i < text.length && depth > 0) {

        if (text[i] === "[") depth++;
        if (text[i] === "]") depth--;

        i++;
    }

    if (depth !== 0) {
        throw new Error("대괄호가 닫히지 않았습니다.");
    }

    return {
        value: text.slice(start + 1, i - 1),
        end: i
    };
}


// ==========================================
// LaTeX → 한글 수식 변환
// ==========================================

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

            // 알파벳 명령어
            while (
                j < text.length &&
                /[a-zA-Z]/.test(text[j])
            ) {
                j++;
            }

            const command = text.slice(i, j);

            // 분수
            if (
                command === "\\frac" ||
                command === "\\dfrac" ||
                command === "\\tfrac"
            ) {

                const numerator = readGroup(text, j);

                const denominator = readGroup(
                    text,
                    numerator.end
                );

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

                let position = j;
                const degree = readOptionalGroup(text, position);

                if (degree) {
                    position = degree.end;
                }

                const group = readGroup(text, position);

                if (degree) {
                    result += "root "
                        + convertLatex(degree.value)
                        + " of {"
                        + convertLatex(group.value)
                        + "}";
                } else {
                    result += "sqrt{"
                        + convertLatex(group.value)
                        + "}";
                }

                i = group.end;
                continue;
            }

            // 함수 및 연산자
            const functions = [
                "\\sin", "\\cos", "\\tan",
                "\\cot", "\\sec", "\\csc",
                "\\arcsin", "\\arccos", "\\arctan",
                "\\sinh", "\\cosh", "\\tanh",
                "\\coth", "\\log", "\\ln",
                "\\lg", "\\exp", "\\lim",
                "\\limsup", "\\liminf",
                "\\max", "\\min", "\\sup",
                "\\inf", "\\det", "\\dim",
                "\\ker", "\\gcd", "\\Pr"
            ];

            if (functions.includes(command)) {

                result += command.slice(1);
                i = j;
                continue;
            }

            // 합산 및 적분
            const operators = [
                "\\sum", "\\prod",
                "\\int", "\\iint",
                "\\iiint", "\\oint",
                "\\bigcup", "\\bigcap"
            ];

            if (operators.includes(command)) {

                const operatorNames = {
                    "\\sum": "sum",
                    "\\prod": "prod",
                    "\\int": "int",
                    "\\iint": "iint",
                    "\\iiint": "iiint",
                    "\\oint": "oint",
                    "\\bigcup": "bigcup",
                    "\\bigcap": "bigcap"
                };

                result += operatorNames[command];

                i = j;
                continue;
            }

            // 기호 사전
            if (HWP_SYMBOLS[command]) {

                result += HWP_SYMBOLS[command];

                i = j;
                continue;
            }

            // 괄호 크기 지정
            if (
                command === "\\left" ||
                command === "\\right" ||
                command === "\\big" ||
                command === "\\Big" ||
                command === "\\bigg" ||
                command === "\\Bigg"
            ) {
                i = j;
                continue;
            }

            // 텍스트 명령어
            if (
                command === "\\text" ||
                command === "\\mathrm" ||
                command === "\\mathbf" ||
                command === "\\mathit" ||
                command === "\\operatorname"
            ) {

                const group = readGroup(text, j);

                result += group.value;

                i = group.end;
                continue;
            }

            // LaTeX 공백 명령
            if ([
                "\\quad",
                "\\qquad"
            ].includes(command)) {

                result += " ";
                i = j;
                continue;
            }

            // 줄바꿈
            if (text.slice(i, i + 2) === "\\\\") {

                result += "\n";
                i += 2;
                continue;
            }

            // 백슬래시로 시작하는 단일 기호
            if (j === i + 1) {

                const symbol = text[j];

                const escapedSymbols = {
                    "{": "{",
                    "}": "}",
                    "%": "%",
                    "$": "$",
                    "#": "#",
                    "&": "&",
                    "_": "_",
                    " ": " "
                };

                if (escapedSymbols[symbol] !== undefined) {
                    result += escapedSymbols[symbol];
                } else {
                    result += symbol;
                }

                i = j + 1;
                continue;
            }

            // 지원하지 않는 명령어
            result += command;

            i = j;
            continue;
        }

        // 중괄호 그룹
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


// ==========================================
// 외부에서 사용할 함수
// ==========================================

window.MathBridgeConverter = {

    latexToHwp: convertLatex,

    getVersion: function() {
        return "0.2";
    }

};
```
