// ==========================================
// MathBridge 0.4
// LaTeX to Hangul Equation Converter
// ==========================================


// ==========================================
// 1. 기호 사전
// ==========================================

const HWP_SYMBOLS = {

    // 연산 기호
    "\\pm": "+-",
    "\\mp": "-+",
    "\\times": "times",
    "\\cdot": "·",
    "\\div": "div",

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

    // 집합 기호
    "\\in": "in",
    "\\notin": "notin",
    "\\subset": "⊂",
    "\\supset": "⊃",
    "\\subseteq": "⊆",
    "\\supseteq": "⊇",
    "\\cup": "UNION",
    "\\cap": "INTER",
    "\\emptyset": "∅",

    // 논리 기호
    "\\forall": "∀",
    "\\exists": "∃",
    "\\nexists": "∄",
    "\\land": "∧",
    "\\lor": "∨",
    "\\neg": "¬",

    // 화살표
    "\\rightarrow": "→",
    "\\to": "→",
    "\\leftarrow": "←",
    "\\gets": "←",
    "\\Rightarrow": "⇒",
    "\\Leftarrow": "⇐",
    "\\Leftrightarrow": "⇔",
    "\\leftrightarrow": "↔",

    // 기타 기호
    "\\infty": "∞",
    "\\partial": "∂",
    "\\nabla": "∇",
    "\\hbar": "ℏ",
    "\\ell": "ℓ",
    "\\Re": "Re",
    "\\Im": "Im",
    "\\angle": "∠",
    "\\perp": "⊥",
    "\\parallel": "∥",
    "\\therefore": "∴",
    "\\because": "∵",

    // 그리스 문자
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
    "\\rho": "rho",
    "\\sigma": "sigma",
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
    "\\Phi": "PHI",
    "\\Psi": "PSI",
    "\\Omega": "OMEGA"
};


// ==========================================
// 2. 그룹 분석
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
// 3. 인수 분석
// ==========================================

function readArgument(text, start) {

    while (/\s/.test(text[start] || "")) {
        start++;
    }

    if (text[start] === "{") {
        return readGroup(text, start);
    }

    if (text[start] === "\\") {

        let end = start + 1;

        while (/[a-zA-Z]/.test(text[end] || "")) {
            end++;
        }

        return {
            value: text.slice(start, end),
            end: end
        };
    }

    return {
        value: text[start] || "",
        end: start + 1
    };
}


// ==========================================
// 4. LaTeX 변환 엔진
// ==========================================

function convertLatex(text) {

    let result = "";
    let i = 0;

    while (i < text.length) {

        const char = text[i];


        // ----------------------------------
        // 일반 공백
        // ----------------------------------

        if (/\s/.test(char)) {

            result += " ";
            i++;

            continue;
        }


        // ----------------------------------
        // 백슬래시 명령어
        // ----------------------------------

        if (char === "\\") {


            // 줄바꿈
            if (text.slice(i, i + 2) === "\\\\") {

                result += "#";
                i += 2;

                continue;
            }


            // ----------------------------------
            // LaTeX 간격 명령
            // ----------------------------------

            const spacingCommands = {

                "\\,": "~",
                "\\:": "~~",
                "\\;": "~~~",
                "\\!": ""
            };

            const spacingCommand = text.slice(i, i + 2);

            if (
                Object.prototype.hasOwnProperty.call(
                    spacingCommands,
                    spacingCommand
                )
            ) {

                result += spacingCommands[spacingCommand];

                i += 2;

                continue;
            }


            // ----------------------------------
            // 명령어 이름 분석
            // ----------------------------------

            let j = i + 1;

            while (/[a-zA-Z]/.test(text[j] || "")) {
                j++;
            }

            const command = text.slice(i, j);


            // ----------------------------------
            // 분수
            // ----------------------------------

            if ([
                "\\frac",
                "\\dfrac",
                "\\tfrac"
            ].includes(command)) {

                const numerator = readArgument(text, j);

                const denominator = readArgument(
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


            // ----------------------------------
            // 제곱근 및 거듭제곱근
            // ----------------------------------

            if (command === "\\sqrt") {

                let pos = j;
                let degree = null;

                if (text[pos] === "[") {

                    const end = text.indexOf("]", pos);

                    if (end === -1) {
                        throw new Error("루트 차수 오류");
                    }

                    degree = text.slice(pos + 1, end);

                    pos = end + 1;
                }

                const group = readArgument(text, pos);

                if (degree !== null) {

                    result += "root "
                        + convertLatex(degree)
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


            // ----------------------------------
            // 벡터
            // ----------------------------------

            if (command === "\\vec") {

                const group = readArgument(text, j);

                if (/[a-zA-Z0-9}]$/.test(result)) {
                    result += " ";
                }

                result += "vec{"
                    + convertLatex(group.value)
                    + "}";

                i = group.end;

                continue;
            }


            // ----------------------------------
            // 장식 기호
            // ----------------------------------

            const decorations = {

                "\\hat": "HAT",
                "\\bar": "BAR",
                "\\tilde": "TILDE",
                "\\dot": "DOT",
                "\\ddot": "DDOT",
                "\\check": "CHECK",
                "\\acute": "ACUTE",
                "\\grave": "GRAVE",
                "\\underline": "UNDER"
            };

            if (decorations[command]) {

                const group = readArgument(text, j);

                result += decorations[command]
                    + " {"
                    + convertLatex(group.value)
                    + "}";

                i = group.end;

                continue;
            }


            // ----------------------------------
            // 적분 및 합
            // ----------------------------------

            const operators = {

                "\\sum": "SUM",
                "\\prod": "PROD",
                "\\int": "INT",
                "\\iint": "DINT",
                "\\iiint": "TINT",
                "\\oint": "OINT",
                "\\bigcup": "UNION",
                "\\bigcap": "INTER"
            };

            if (operators[command]) {

                result += operators[command];

                i = j;

                continue;
            }


            // ----------------------------------
            // 극한
            // ----------------------------------

            if (command === "\\lim") {

                result += "Lim";

                i = j;

                continue;
            }


            // ----------------------------------
            // 함수
            // ----------------------------------

            const functions = [

                "\\sin", "\\cos", "\\tan",
                "\\cot", "\\sec", "\\csc",

                "\\arcsin", "\\arccos", "\\arctan",

                "\\sinh", "\\cosh", "\\tanh",
                "\\coth",

                "\\log", "\\ln", "\\lg",
                "\\exp",

                "\\max", "\\min",
                "\\sup", "\\inf",

                "\\det", "\\dim",
                "\\ker", "\\gcd"
            ];

            if (functions.includes(command)) {

                result += command.slice(1);

                i = j;

                continue;
            }


            // ----------------------------------
            // 넓은 공백
            // ----------------------------------

            const spaces = {

                "\\quad": "~~~~",
                "\\qquad": "~~~~~~~~"
            };

            if (
                Object.prototype.hasOwnProperty.call(
                    spaces,
                    command
                )
            ) {

                result += spaces[command];

                i = j;

                continue;
            }


            // ----------------------------------
            // 크기 지정 명령
            // ----------------------------------

            if ([

                "\\left",
                "\\right",
                "\\big",
                "\\Big",
                "\\bigg",
                "\\Bigg"

            ].includes(command)) {

                i = j;

                continue;
            }


            // ----------------------------------
            // 텍스트 명령
            // ----------------------------------

            if ([

                "\\text",
                "\\mathrm",
                "\\mathbf",
                "\\mathit",
                "\\operatorname"

            ].includes(command)) {

                const group = readArgument(text, j);

                result += group.value;

                i = group.end;

                continue;
            }


            // ----------------------------------
            // 기호 사전
            // ----------------------------------

            if (
                Object.prototype.hasOwnProperty.call(
                    HWP_SYMBOLS,
                    command
                )
            ) {

                result += HWP_SYMBOLS[command];

                i = j;

                continue;
            }


            // ----------------------------------
            // 특수문자
            // ----------------------------------

            if (j === i + 1) {

                const escaped = {

                    "{": "{",
                    "}": "}",
                    "%": "%",
                    "$": "$",
                    "#": "#",
                    "&": "&",
                    "_": "_"
                };

                result += escaped[text[j]] ?? text[j];

                i = j + 1;

                continue;
            }


            // ----------------------------------
            // 미지원 명령어
            // ----------------------------------

            result += command;

            i = j;

            continue;
        }


        // ----------------------------------
        // 중괄호
        // ----------------------------------

        if (char === "{") {

            const group = readGroup(text, i);

            result += "{"
                + convertLatex(group.value)
                + "}";

            i = group.end;

            continue;
        }


        // ----------------------------------
        // 일반 문자
        // ----------------------------------

        result += char;

        i++;
    }


    return result;
}


// ==========================================
// 5. 외부 연결
// ==========================================

window.MathBridgeConverter = {

    latexToHwp: convertLatex,

    getVersion: function() {
        return "0.4";
    }

};
