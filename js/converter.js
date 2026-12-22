// ==========================================
// MathBridge 0.7.4
// LaTeX to Hangul Equation Converter
// ==========================================


// ==========================================
// 1. 기호 사전
// ==========================================

const HWP_SYMBOLS = {

    // 생략 기호 및 원형 연산자 (한컴 수식 기호 명령어)
    "\\cdots": "cdots",
    "\\ldots": "LDOTS",
    "\\vdots": "VDOTS",
    "\\ddots": "DDOTS",
    "\\dots": "LDOTS",
    "\\circ": "CIRC",

    "\\prime": "prime",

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
    "\\in": "IN",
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

// 유니코드로 붙여넣은 동일 기호도 지원
const HWP_UNICODE_SYMBOLS = {
    "⋯": "cdots", "…": "LDOTS", "⋮": "VDOTS", "⋱": "DDOTS",
    "°": "DEG", "∘": "CIRC",
    "'": "prime", "′": "prime", "″": "prime prime", "‴": "prime prime prime",
    ...{"ϵ": "epsilon", "ε": "varepsilon", "ϕ": "phi", "φ": "varphi", "π": "pi", "Φ": "PHI", "Π": "PI", "𝜖": "epsilon", "𝜀": "varepsilon", "𝚷": "{bold PI}", "𝚽": "{bold PHI}", "𝛆": "{bold varepsilon}", "𝛑": "{bold pi}", "𝛗": "{bold varphi}", "𝛜": "{bold epsilon}", "𝛟": "{bold phi}", "𝛡": "{bold pi}", "𝛱": "PI", "𝛷": "PHI", "𝜋": "pi", "𝜑": "varphi", "𝜙": "phi", "𝜛": "pi", "𝜫": "{bold PI}", "𝜱": "{bold PHI}", "𝜺": "{bold varepsilon}", "𝝅": "{bold pi}", "𝝋": "{bold varphi}", "𝝐": "{bold epsilon}", "𝝓": "{bold phi}", "𝝕": "{bold pi}", "𝝥": "{bold PI}", "𝝫": "{bold PHI}", "𝝴": "{bold varepsilon}", "𝝿": "{bold pi}", "𝞅": "{bold varphi}", "𝞊": "{bold epsilon}", "𝞍": "{bold phi}", "𝞏": "{bold pi}", "𝞟": "{bold PI}", "𝞥": "{bold PHI}", "𝞮": "{bold varepsilon}", "𝞹": "{bold pi}", "𝞿": "{bold varphi}", "𝟄": "{bold epsilon}", "𝟇": "{bold phi}", "𝟉": "{bold pi}"}
};

const HWP_SCRIPT_LETTERS = {"A": "𝒜", "B": "ℬ", "C": "𝒞", "D": "𝒟", "E": "ℰ", "F": "ℱ", "G": "𝒢", "H": "ℋ", "I": "ℐ", "J": "𝒥", "K": "𝒦", "L": "ℒ", "M": "ℳ", "N": "𝒩", "O": "𝒪", "P": "𝒫", "Q": "𝒬", "R": "ℛ", "S": "𝒮", "T": "𝒯", "U": "𝒰", "V": "𝒱", "W": "𝒲", "X": "𝒳", "Y": "𝒴", "Z": "𝒵"};

// 2. 명령어 사전 — 기존 0.4 규칙 유지 및 검증된 명령어 추가
const HWP_FRACTIONS = new Set(["frac", "dfrac", "tfrac"]);
const HWP_BINOMIALS = new Set(["binom", "dbinom", "tbinom"]);
const HWP_DECORATIONS = {
    hat: "HAT", bar: "BAR", overline: "BAR",
    overrightarrow: "VEC", overleftrightarrow: "DYAD",
    tilde: "TILDE", dot: "DOT", ddot: "DDOT",
    check: "CHECK", acute: "ACUTE", grave: "GRAVE", underline: "UNDER"
};
const HWP_OPERATORS = {
    sum: "SUM", prod: "PROD", int: "INT", iint: "DINT",
    iiint: "TINT", oint: "OINT", oiint: "∯", oiiint: "∰", bigcup: "UNION", bigcap: "INTER",
    lim: "lim"
};
const HWP_FUNCTIONS = new Set([
    "sin", "cos", "tan", "cot", "sec", "csc", "arcsin", "arccos",
    "arctan", "sinh", "cosh", "tanh", "coth", "log", "ln", "lg",
    "exp", "max", "min", "sup", "inf", "det", "dim", "ker", "gcd"
]);
const HWP_SPACES = {",": "``", ":": "```", ";": "~", "!": "", " ": "~",
    quad: "~~~~", qquad: "~~~~~~~~"};
const HWP_ENVIRONMENTS = {
    matrix: "MATRIX", pmatrix: "PMATRIX", bmatrix: "BMATRIX",
    vmatrix: "DMATRIX", Bmatrix: "MATRIX", Vmatrix: "MATRIX", cases: "CASES",
    aligned: "", align: "", "align*": "", gathered: "",
    gather: "", "gather*": "", equation: "", "equation*": ""
};
const HWP_FIXED_SIZES = new Set([
    "big", "Big", "bigg", "Bigg", "bigl", "bigr", "Bigl", "Bigr",
    "biggl", "biggr", "Biggl", "Biggr"
]);
const HWP_DISPLAY_STYLES = new Set([
    "displaystyle", "textstyle", "scriptstyle", "scriptscriptstyle",
    "limits", "nolimits"
]);
const HWP_DELIMITERS = {
    "{": "{", "}": "}", lbrace: "{", rbrace: "}",
    lvert: "|", rvert: "|", vert: "|",
    "|": "‖", lVert: "‖", rVert: "‖", Vert: "‖",
    langle: "⟨", rangle: "⟩",
    lfloor: "⌊", rfloor: "⌋", lceil: "⌈", rceil: "⌉"
};
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isLetter = (c) => typeof c === "string" && /^[A-Za-z]$/.test(c);
const isSpace = (c) => typeof c === "string" && /^\s$/.test(c);
const startsWord = (s) => /^[A-Za-z0-9]/.test(s);
const endsWord = (s) => /[A-Za-z0-9]$/.test(s);

// 3. 입력 양쪽의 LaTeX 수식 구분자 제거
function normalizeMathInput(input) {
    let text = String(input ?? "").trim();
    const wrappers = [["\\[", "\\]"], ["\\(", "\\)"], ["$$", "$$"], ["$", "$"]];
    for (const [left, right] of wrappers) {
        if (text.length >= left.length + right.length &&
            text.startsWith(left) && text.endsWith(right)) {
            // 여러 개의 독립된 수식은 하나의 수식으로 간주하지 않음.
            const body = text.slice(left.length, -right.length);
            if (!body.includes(left) && !body.includes(right)) text = body.trim();
            break;
        }
    }
    return text;
}

// 4. 수식 출력 조립기 — HWP 키워드/첨자와 다음 토큰 사이의 경계를 보존
function token(value, options = {}) {
    return { value, namedStart: false, needsBoundary: false, ...options };
}
function keyword(value) {
    return token(value, {namedStart: true, needsBoundary: endsWord(value)});
}
class HwpOutput {
    constructor() {
        this.value = "";
        this.needsBoundary = false;
    }
    add(piece) {
        if (!piece || !piece.value) return;
        if (piece.value === " ") {
            if (this.value && !this.value.endsWith(" ")) this.value += " ";
            this.needsBoundary = false;
            return;
        }
        if (startsWord(piece.value) &&
            (this.needsBoundary || (piece.namedStart && (endsWord(this.value) || this.value.endsWith("}"))))) {
            if (this.value && !this.value.endsWith(" ")) this.value += " ";
        }
        if (this.value.endsWith(" ") && piece.value.startsWith(" ")) {
            piece = {...piece, value: piece.value.trimStart()};
        }
        this.value += piece.value;
        this.needsBoundary = piece.needsBoundary;
    }
    toString() {
        return this.value.trim();
    }
}

// 5. 재귀 파서 — 중첩 인수와 begin/end 환경을 같은 규칙으로 변환
class LatexParser {
    constructor(text) {
        this.text = text;
        this.i = 0;
        this.depth = 0;
        this.warnings = new Set();
    }

    peek() { return this.text[this.i]; }
    skipSpaces() {
        while (isSpace(this.peek())) this.i++;
    }

    readCommand() {
        this.i++; // 백슬래시
        if (this.i >= this.text.length) throw new Error("백슬래시 뒤에 명령어가 없습니다.");
        const start = this.i;
        if (isLetter(this.peek())) {
            while (isLetter(this.peek())) this.i++;
        } else {
            this.i++;
        }
        return this.text.slice(start, this.i);
    }

    // 환경 이름 또는 일반 문자에 사용하는 원문 인수 읽기
    readRawArgument() {
        this.skipSpaces();
        if (this.peek() !== "{") {
            if (this.i >= this.text.length || this.peek() === "}") {
                throw new Error("명령어 인수가 누락되었습니다.");
            }
            if (this.peek() === "\\") return "\\" + this.readCommand();
            const value = String.fromCodePoint(this.text.codePointAt(this.i));
            this.i += value.length;
            return value;
        }
        this.i++;
        const start = this.i;
        let depth = 1;
        while (this.i < this.text.length) {
            const c = this.peek();
            if (c === "\\") {
                this.readCommand(); // 이스케이프된 중괄호는 그룹 경계가 아님
                continue;
            }
            this.i++;
            if (c === "{") depth++;
            if (c === "}" && --depth === 0) {
                return this.text.slice(start, this.i - 1);
            }
        }
        throw new Error("중괄호가 닫히지 않았습니다.");
    }

    readArgument() {
        this.skipSpaces();
        const c = this.peek();
        if (c === "{") {
            this.i++;
            return this.readSequence({brace: true});
        }
        if (c === "\\") {
            const cmd = this.readCommand();
            if (cmd === "end" || cmd === "\\") throw new Error("수식 인수가 누락되었습니다.");
            return this.convertCommand(cmd).value.trim();
        }
        if (c === undefined || c === "}" || c === "^" || c === "_" || c === "&") {
            throw new Error("수식 인수가 누락되었습니다.");
        }
        const value = String.fromCodePoint(this.text.codePointAt(this.i));
        this.i += value.length;
        return HWP_UNICODE_SYMBOLS[value] ?? value;
    }

    // \sqrt[n]{x}에서 그룹 내부의 ]는 닫는 괄호로 처리하지 않음.
    readOptionalBracket() {
        this.skipSpaces();
        if (this.peek() !== "[") return null;
        this.i++;
        return this.readSequence({bracket: true});
    }

    readEnvironmentName() {
        this.skipSpaces();
        if (this.peek() !== "{") throw new Error("환경 이름은 중괄호로 묶어야 합니다.");
        const env = this.readRawArgument().trim();
        if (!/^[A-Za-z]+\*?$/.test(env)) throw new Error("잘못된 환경 이름: " + env);
        return env;
    }

    readDelimiter() {
        this.skipSpaces();
        const c = this.peek();
        if (c === undefined) throw new Error("괄호 기호가 누락되었습니다.");
        if (c === "\\") {
            const name = this.readCommand();
            if (!hasOwn(HWP_DELIMITERS, name)) throw new Error("지원하지 않는 괄호: \\" + name);
            return HWP_DELIMITERS[name];
        }
        if (!"()[]|.{}".includes(c)) throw new Error("지원하지 않는 괄호: " + c);
        this.i++;
        return c;
    }

    convertCommand(cmd) {
        if (cmd === "\\") {
            // 행 구분; 선택적인 행 간격 [길이]는 HWP에서 생략
            const saved = this.i;
            if (this.readOptionalBracket() === null) this.i = saved;
            return token("#");
        }

        if (hasOwn(HWP_SPACES, cmd)) return token(HWP_SPACES[cmd]);

        if (HWP_FRACTIONS.has(cmd)) {
            const numerator = this.readArgument();
            const denominator = this.readArgument();
            return token("{" + numerator + "} over {" + denominator + "}");
        }

        if (cmd === "sqrt") {
            const degree = this.readOptionalBracket();
            const radicand = this.readArgument();
            return degree === null
                ? keyword("sqrt{" + radicand + "}")
                : keyword("root " + degree + " of {" + radicand + "}");
        }

        if (HWP_BINOMIALS.has(cmd)) {
            const upper = this.readArgument();
            const lower = this.readArgument();
            return keyword("LEFT ( pile {" + upper + " # " + lower + "} RIGHT )");
        }

        if (cmd === "begin") {
            const env = this.readEnvironmentName();
            if (!hasOwn(HWP_ENVIRONMENTS, env)) {
                throw new Error("아직 지원하지 않는 LaTeX 환경: " + env);
            }
            const content = this.readSequence({environment: env});
            const hwp = HWP_ENVIRONMENTS[env];
            if (env === "Bmatrix") return keyword("LEFT { MATRIX {" + content + "} RIGHT }");
            if (env === "Vmatrix") return keyword("LEFT ‖ MATRIX {" + content + "} RIGHT ‖");
            if (!hwp) return token(content);
            return keyword(hwp + " {" + content + "}");
        }

        if (cmd === "vec") {
            // 0.4에서 정상 동작한 짧은 벡터 출력 유지
            return keyword("vec{" + this.readArgument() + "}");
        }

        if (hasOwn(HWP_DECORATIONS, cmd)) {
            return keyword(HWP_DECORATIONS[cmd] + " {" + this.readArgument() + "}");
        }

        if (cmd === "lim") {
            let result = "lim";
            this.skipSpaces();
            while (this.peek() === "_" || this.peek() === "^") {
                const script = this.peek(); this.i++;
                result += script + "{" + this.readArgument().replace(/→/g, " rarrow ").replace(/∞/g, "INF") + "}";
                this.skipSpaces();
            }
            const saved = this.i;
            if (this.peek() === "\\") {
                const next = this.readCommand();
                if (HWP_FRACTIONS.has(next)) return token(result + " {" + this.convertCommand(next).value + "}");
                this.i = saved;
            }
            return token(result, {namedStart:true, needsBoundary:true});
        }
        if (hasOwn(HWP_OPERATORS, cmd)) {
            const operator = HWP_OPERATORS[cmd];
            return startsWord(operator) ? keyword(operator) : token(operator);
        }
        if (HWP_FUNCTIONS.has(cmd)) return keyword(cmd);

        if (cmd === "left") {
            const delim = this.readDelimiter();
            return token("LEFT " + delim + " ", {namedStart: true});
        }
        if (cmd === "right") {
            return token(" RIGHT " + this.readDelimiter());
        }

        if (HWP_FIXED_SIZES.has(cmd) || HWP_DISPLAY_STYLES.has(cmd)) return token("");

        if (cmd === "mathrm") {
            return token("{rm " + this.readArgument() + "}");
        }
        if (cmd === "text") {
            // 일반 문자열은 수식 변수 대신 로마체로 출력.
            const raw = this.readRawArgument();
            const plain = raw.replace(/\\([%$&_#{}])/g, "$1").replace(/\s+/g, "~");
            return token("{rm " + plain + "}");
        }
        if (cmd === "mid") return token("~ | ~");
        if (cmd === "mathbb") {
            const raw = this.readRawArgument();
            const map = {R:"ℝ", N:"ℕ", Z:"ℤ", Q:"ℚ", C:"ℂ"};
            if (hasOwn(map, raw)) return token(map[raw]);
            this.warnings.add("지원하지 않는 mathbb 인수: " + raw);
            return token("\\mathbb{" + raw + "}");
        }
        if (cmd === "mathcal") {
            const raw = this.readRawArgument();
            if (/^[A-Z]+$/.test(raw)) return token([...raw].map(c => HWP_SCRIPT_LETTERS[c]).join(""));
            this.warnings.add("지원하지 않는 mathcal 인수: " + raw);
            return token("\\mathcal{" + raw + "}");
        }
        if (cmd === "mathbf" || cmd === "boldsymbol" || cmd === "bm") {
            return token("{" + (cmd === "mathbf" ? "rmbold " : "bold ") + this.readArgument() + "}");
        }
        if (cmd === "mathit" || cmd === "operatorname") {
            // 별도 HWP 서체 테스트 전에는 기존 내용 유지.
            return token(this.readArgument());
        }

        const full = "\\" + cmd;
        if (hasOwn(HWP_SYMBOLS, full)) {
            const value = HWP_SYMBOLS[full];
            return startsWord(value) ? keyword(value) : token(value);
        }

        const escaped = {"{":"\\{", "}":"\\}", lbrace:"\\{", rbrace:"\\}", "%":"%", "$":"$", "#":"#", "&":"&", "_":"_"};
        if (hasOwn(escaped, cmd)) return token(escaped[cmd]);

        // 미지원 제어어는 0.4와 동일하게 보존하여 잘못된 자동 치환 방지.
        this.warnings.add("지원하지 않는 명령어: " + full);
        return token(full);
    }

    readSequence(stop = {}) {
        if (++this.depth > 200) throw new Error("수식 중첩이 너무 깊습니다.");
        const out = new HwpOutput();
        const finish = () => { this.depth--; return out.toString(); };

        while (this.i < this.text.length) {
            const c = this.peek();

            if (c === "}" && stop.brace) {
                this.i++;
                return finish();
            }
            if (c === "]" && stop.bracket) {
                this.i++;
                return finish();
            }
            if (c === "}") throw new Error("짝이 맞지 않는 중괄호가 있습니다.");

            if (isSpace(c)) {
                out.add(token(" "));
                this.i++;
                continue;
            }

            if (c === "\\") {
                const cmd = this.readCommand();
                if (cmd === "end") {
                    const env = this.readEnvironmentName();
                    if (env !== stop.environment) {
                        throw new Error("환경 시작/종료 불일치: " + (stop.environment || "없음") + " / " + env);
                    }
                    return finish();
                }
                out.add(this.convertCommand(cmd));
                continue;
            }

            if (c === "{" ) {
                this.i++;
                out.add(token("{" + this.readSequence({brace: true}) + "}"));
                continue;
            }

            if (c === "^" || c === "_") {
                this.i++;
                // LaTeX의 단일 토큰/그룹 모두 HWP에서 중괄호로 경계를 고정.
                const argument = this.readArgument();
                // 윗첨자 원(\circ)은 각도의 도 기호이며 CIRC 연산자와 다름.
                if (c === "^" && (argument === "CIRC" || argument === "DEG")) {
                    out.add(keyword("DEG"));
                } else if (c === "^" && /^prime(?: prime)*$/.test(argument)) {
                    // prime 자체가 윗첨자처럼 렌더링되므로 이중 윗첨자 방지.
                    out.add(keyword(argument));
                } else {
                    out.add(token(c + "{" + argument + "}", {needsBoundary: true}));
                }
                continue;
            }

            // 열 구분자 &는 유지; 행 구분자 \\는 convertCommand에서 # 처리.
            const value = String.fromCodePoint(this.text.codePointAt(this.i));
            this.i += value.length;
            out.add(hasOwn(HWP_UNICODE_SYMBOLS, value) ? keyword(HWP_UNICODE_SYMBOLS[value]) : token(value));
        }

        if (stop.brace) throw new Error("중괄호가 닫히지 않았습니다.");
        if (stop.bracket) throw new Error("대괄호가 닫히지 않았습니다.");
        if (stop.environment) throw new Error("환경이 닫히지 않았습니다: " + stop.environment);
        return finish();
    }
}

// 6. 기존 브라우저 외부 API 유지
function convertLatex(input) {
    return new LatexParser(normalizeMathInput(input)).readSequence();
}

function convertDetailed(input) {
    const parser = new LatexParser(normalizeMathInput(input));
    const code = parser.readSequence();
    return {code, warnings: [...parser.warnings]};
}

const MathBridgeAPI = {
    convertDetailed,
    latexToHwp: convertLatex,
    normalizeInput: normalizeMathInput,
    getVersion: () => "0.7.4"
};

if (typeof window !== "undefined") {
    window.MathBridgeConverter = MathBridgeAPI;
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = MathBridgeAPI;
}
