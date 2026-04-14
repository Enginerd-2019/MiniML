// ============================================================
// MiniML — Core Interpreter
// ============================================================

// ============================================================
// Section 1: Problem-Set Type Definitions
// ============================================================

// Problem 3 — Peano naturals
class Succ{
    readonly n: Succ | undefined;
    constructor(n: Succ | undefined){
        this.n = n;
    }
}

type Nat = Succ | undefined;
const Zero: Nat = undefined;

// Tree types (Problem 10)
class Tleaf {};
class TNode{
    left: Tree;
    right: Tree;
    constructor(left: Tree, right: Tree){
        this.left = left;
        this.right = right;
    }
}

type Tree = Tleaf | TNode | undefined;

// ============================================================
// Section 2: MiniML AST Node Definitions
// ============================================================
// Base expression class (Problem 6a)
class Expr{};

// Leaf nodes
class Literal extends Expr{
    readonly value: number;
    constructor(value: number){
        super(); 
        this.value = value;
    }
}

class Var extends Expr{
    readonly name: string;
    constructor(name: string){
        super();
        this.name = name;
    }
}

// Arithmatic operators
class Plus extends Expr{
    readonly left: Expr;
    readonly right: Expr;
    constructor(left: Expr, right: Expr){
        super();
        this.left = left;
        this.right = right;
    }
}

class Minus extends Expr{
    readonly left: Expr;
    readonly right: Expr;
    constructor(left: Expr, right: Expr){
        super();
        this.left = left;
        this.right = right;
    }
}

class Mul extends Expr{
    readonly left: Expr;
    readonly right: Expr;
    constructor(left: Expr, right: Expr){
        super();
        this.left = left;
        this.right = right;
    }
}

// Comparison operators
class LessThan extends Expr{
    readonly left: Expr;
    readonly right: Expr;
    constructor(left: Expr, right: Expr){
        super();
        this.left = left;
        this.right = right;
    }
}

class GreaterThan extends Expr{
    readonly left: Expr;
    readonly right: Expr;
    constructor(left: Expr, right: Expr){
        super();
        this.left = left;
        this.right = right;
    }
}

class Equals extends Expr{
    readonly left: Expr;
    readonly right: Expr;
    constructor(left: Expr, right: Expr){
        super();
        this.left = left;
        this.right = right;
    }
}

// Control flow
class If extends Expr{
    readonly cond: Expr;
    readonly then: Expr;
    readonly els: Expr;
    constructor(cond: Expr, then: Expr, els: Expr){
        super();
        this.cond = cond;
        this.then = then;
        this.els = els;
    }
}

class Let extends Expr{
    readonly name: string;
    readonly binding: Expr;
    readonly body: Expr;
    constructor(name: string, binding: Expr, body: Expr){
        super();
        this.name = name;
        this.binding = binding;
        this.body = body;
    }
}

// Functions (Phase 2)
// Lambda: (lambda (param) body) -- a single-parameter function definition.
// At eval time, produces a closure capturing the current environment.
class Lambda extends Expr{
    readonly param: string;
    readonly body: Expr;
    constructor(param: string, body: Expr){
        super();
        this.param = param;
        this.body = body;
    }
}

// Application: (fn arg) -- apply a function to an argument.
// The parser left-associates multiple args: (f a b) becomes App(App(f, a), b).
class App extends Expr{
    readonly fn: Expr;
    readonly arg: Expr;
    constructor(fn: Expr, arg: Expr){
        super();
        this.fn = fn;
        this.arg = arg;
    }
}

// Define: (define name expr) -- top-level binding for REPL and files.
// Unlike Let, has no body -- permanently extends the environment.
class Define extends Expr{
    readonly name: string;
    readonly binding: Expr
    constructor(name: string, binding: Expr){
        super();
        this.name = name;
        this.binding = binding;
    }
}

// ============================================================
// Section 3: MiniML Value and Environment Types
// ============================================================

// Tagged union for all runtime values.
// Phase 1: num, bool. Phase 2 adds: closure, builtin, list.
type Value =
    | {tag: "num"; value: number}              // integer result
    | {tag: "bool"; value: boolean}            // comparison result or if condition
    | { tag: "closure"; param: string; body: Expr; env: Env }  // lambda + captured environment
    | { tag: "builtin"; name: string; arity: number; args: Value[]; fn: (args: Value[]) => Value }  // TypeScript function with auto-currying
    | { tag: "list"; items: Value[] };         // list produced by builtins (range, map, etc.)

type Env = [string, Value][];

// ============================================================
// Section 4: Problem-Set Helper Functions
// ============================================================

// Computes running totals (prefix sums) of the input array.
// Each output[i] = sum of l[0..i]. Used as the "cumsum" built-in.
// Example: [12, 27, 13] → [12, 39, 52]
function cumulative_sum(lst: number[]): number[]{
    const result: number[] = [];
    let acc = 0;
    for(const x of lst){
        acc += x;
        result.push(acc);
    }

    return result;
}

// Linear search: returns the index of the first occurrence of n, or undefined.
// Same scan-from-front algorithm used by environment lookup in evalExpr.
// Example: search([1, 3, 5, 3, 1], 3) → 1
function search(lst: number[], n: number): number | undefined{
    for(let i = 0; i < lst.length; i++){
        if(lst[i] === n){
            return i;
        }
    }
    return undefined;
}

// Peano addition: moves Succ layers from x onto y one at a time.
// Base case: 0 + y = y. Recursive case: Succ(x') + y = Succ(x' + y).
// Example: add(Succ(Succ(undefined)), Succ(undefined)) → Succ(Succ(Succ(undefined))) (2+1=3)
function add(x: Nat, y: Nat): Nat{
    if(x === undefined){
        return y;
    }
    return new Succ(add(x.n, y));
}

// Converts a Peano natural to a JS integer by counting Succ layers.
// Iterative unwrapping: Succ(Succ(Succ(undefined))) → 3
function  to_int(x: Nat): number{
    let count = 0;
    while(x !== undefined){
        count++;
        x = x.n;
    }

    return count;
}

// Converts a JS integer to a Peano natural by wrapping x layers of Succ.
// Builds inside-out: from_int(3) → Succ(Succ(Succ(undefined)))
function from_int(x: number): Nat{
    let nat: Nat = undefined;
    for(let i = 0; i < x; i++){
        nat = new Succ(nat);
    }

    return nat;
}


// Generates an arithmetic progression: start at l, step by s, stop when > h.
// Exposed as the "range" built-in. Example: sequence(2, 1, 10) → [1, 3, 5, 7, 9]
function sequence(low: number, high: number, step: number): number[]{
    const result: number[] = [];
    let current = low;
    while(current <= high){
        result.push(current);
        current += step;
    }

    return result;
}

// Single-pass filter+map: keeps elements where filterf returns true, transforms them with mapf.
// Generic <T, U> allows different input and output types — essential for Phase 2 where T=U=Value.
// Example: filtermap(x => x > 2, x => x * x, [1,2,3,4]) → [9, 16]
function filtermap<T, U>(filterf: (v:T) => boolean, mapf: (v:T) => U, lst: T[]): U[]{
    const result: U[] = [];
    for(const x of lst){
        if(filterf(x)){
            result.push(mapf(x));
        }
    }

    return result;
}

// Computes the maximum depth of a binary tree by recurring into both children.
// Three cases: undefined (empty) → 0, TLeaf (terminal) → 1, TNode → 1 + max of children.
// Example: TNode(TLeaf, TNode(TLeaf, undefined)) → 3
function maxdepth(t: Tree): number{
    if(t === undefined){
        return 0;
    }else if(t instanceof Tleaf){
        return 1;
    }else if(t instanceof TNode){
        return 1 + Math.max(maxdepth(t.left), maxdepth(t.right));
    }
    return 0;
}

// ============================================================
// Section 5: Tokenizer
// ============================================================
type Token =
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "number"; value: number }
  | { type: "symbol"; value: string };

// Breaks a raw source string into an array of tokens.
// Walks the string character-by-character, classifying each span as one of:
//   lparen, rparen, number (including negative literals), or symbol.
// Strips whitespace and comments (;) so the parser never sees them.
// Example: "(+ 1 (* 2 3))" → [lparen, symbol(+), number(1), lparen, symbol(*), number(2), number(3), rparen, rparen]
function tokenize(source: string): Token[]{
    const tokens: Token[] = [];
    let pos = 0;

    while(pos < source.length){
        const ch = source[pos];

        // Skip whitespace
        if(ch === " " || ch === "\t" || ch === "\n" || ch === "\r"){
            pos++;
            continue;
        }

        // Skip comments
        if(ch === ";"){
            while(pos < source.length && source[pos] !== "\n"){
                pos++;
                continue;
            }
        }

        if(ch === "("){
            tokens.push({type: "lparen"});
            pos++;
            continue;
        }

        if(ch === ")"){
            tokens.push({type: "rparen"});
            pos++;
            continue;
        }
        
        // Numbers (including negative literals like -3)
        // A minus is part of a number only when immediately followed by a digit.
        // This avoids confusing the minus operator (- 3 5) with a negative literal (-3).
        if(
            (ch >= "0" && ch <= "9") ||
            (ch === "-" && pos + 1 < source.length && source[pos+1] >= "0" && source[pos+1] <="9")
        ){
            let start = pos;
            if(ch === "-"){
                pos++;
            }
            while(pos < source.length && source[pos] >= "0" && source[pos] <= "9"){
                pos++;
            }
            tokens.push({type: "number", value: parseInt(source.slice(start, pos), 10)});
            continue;
        }

        // Symbols — identifiers (+, -, *, <, =, >, if, let, x, myVar, etc.)
        // A symbol is any run of non-whitespace, non-paren, non-semicolon characters.
        if(ch !== "(" && ch !== ")"){
            let start = pos;
            while(
                pos < source.length &&
                source[pos] !== " " &&
                source[pos] !== "\t" &&
                source[pos] !== "\n" &&
                source[pos] !== "\r" &&
                source[pos] !== "(" &&
                source[pos] !== ")" &&
                source[pos] !== ";"
            ){
                pos++;
            }
            tokens.push({type: "symbol", value: source.slice(start, pos)});
            continue;
        }

        pos++;
    }

    return tokens;
}


// ============================================================
// Section 6: Parser
// ============================================================

// Top-level entry point: tokenizes the source and parses exactly one expression.
// Verifies all tokens were consumed — trailing tokens indicate malformed input.
function parse(source: string): Expr {
  const tokens = tokenize(source);
  if (tokens.length === 0) {
    throw new Error("Parse error: empty input");
  }
  const [expr, pos] = parseExpr(tokens, 0);
  if (pos !== tokens.length) {
    throw new Error(`Parse error: unexpected token at position ${pos}`);
  }
  return expr;
}

function parseMultiple(source: string): Expr[] {
  const tokens = tokenize(source);
  const exprs: Expr[] = [];
  let pos = 0;
  while (pos < tokens.length) {
    const [expr, nextPos] = parseExpr(tokens, pos);
    exprs.push(expr);
    pos = nextPos;
  }
  return exprs;
}

// Recursive-descent parser: consumes tokens starting at pos, returns [AST node, next position].
// The returned position tells the caller where to continue parsing.
// Dispatches on the current token type to decide which AST node to build.
function parseExpr(tokens: Token[], pos: number): [Expr, number]{
    if(pos >= tokens.length){
        throw new Error("Parse error: unexpected end of input");
    }

    const token = tokens[pos];

    // Atom: a bare number becomes a literal node
    if(token.type === "number"){
        return [new Literal(token.value), pos + 1];
    }

    // Atom: a bare symbol becomes a Var node
    if(token.type === "symbol"){
        return[new Var(token.value), pos +1];
    }

    // Compound expression starts with '(' look at the head symbol to decide the form
    if(token.type === "lparen"){
        pos++;

        if(pos >= tokens.length){
            throw new Error("Parse error: unexpected end of input after '('");
        }

        const head = tokens[pos];

        // Arithmatic operators: (+ e1 e2), (- e1 e2), (* e1,e2)
        // Parse exactly two sub-expressions, then expect closing ')'
        if(head.type === "symbol" && (head.value === "+" || head.value === "-" || head.value === "*")){
            const op = head.value;
            pos++;
            const [left, pos2] = parseExpr(tokens, pos);
            const [right, pos3] = parseExpr(tokens, pos2);
            if(pos3 >= tokens.length || tokens[pos3].type !== "rparen"){
                throw new Error(`Parse error: expected ')' at position ${pos3}`);
            }

            // Map the operator string to the corresponding AST node class
            const node = 
                op === "+" ? new Plus(left, right):
                op === "-" ? new Minus(left, right):
                new Mul(left, right);

            return [node, pos3 + 1];
        }

        // Comparison operators: (< e1 e2), (= e1 e2), (> e1 e2)
        // Same structure as arithmetic — two sub-expressions, but produces a boolean at eval time
        if (head.type === "symbol" && (head.value === "<" || head.value === "=" || head.value === ">")) {
            const op = head.value;
            pos++; // consume operator symbol
            const [left, pos2] = parseExpr(tokens, pos);
            const [right, pos3] = parseExpr(tokens, pos2);
            if (pos3 >= tokens.length || tokens[pos3].type !== "rparen") {
              throw new Error(`Parse error: expected ')' at position ${pos3}`);
            }
            const node =
              op === "<" ? new LessThan(left, right) :
              op === "=" ? new Equals(left, right) :
              new GreaterThan(left, right);
            return [node, pos3 + 1];
        }

        // Conditional: (if cond then else)
        // Parse three sub-expressions: condition, then-branch, else-branch
        if (head.type === "symbol" && head.value === "if") {
            pos++; // consume 'if'
            const [cond, pos2] = parseExpr(tokens, pos);   // parse condition
            const [then, pos3] = parseExpr(tokens, pos2);   // parse then-branch
            const [els, pos4] = parseExpr(tokens, pos3);    // parse else-branch
            if (pos4 >= tokens.length || tokens[pos4].type !== "rparen") {
              throw new Error(`Parse error: expected ')' at position ${pos4}`);
            }
            return [new If(cond, then, els), pos4 + 1];
        }

        // Let binding: (let name binding body)
        // Read a symbol (variable name), then parse two sub-expressions (value + body)
        if (head.type === "symbol" && head.value === "let") {
            pos++; // consume 'let'
            if (pos >= tokens.length || tokens[pos].type !== "symbol") {
              throw new Error(`Parse error: expected variable name after 'let' at position ${pos}`);
            }
            const name = (tokens[pos] as { type: "symbol"; value: string }).value;
            pos++; // consume variable name
            const [binding, pos2] = parseExpr(tokens, pos);  // parse the value to bind
            const [body, pos3] = parseExpr(tokens, pos2);     // parse the body where the binding is visible
            if (pos3 >= tokens.length || tokens[pos3].type !== "rparen") {
              throw new Error(`Parse error: expected ')' at position ${pos3}`);
            }
            return [new Let(name, binding, body), pos3 + 1];
        }

        // Lambda: (lambda (param) body)
        // Parses a single-parameter function definition.
        // The parameter is wrapped in parens: (lambda (x) ...) not (lambda x ...).
        // Multi-argument functions use nesting: (lambda (x) (lambda (y) ...))
        if(head.type === "symbol" && head.value === "lambda"){
            pos++; // consume 'lambda'
            if(pos >= tokens.length || tokens[pos].type !== "lparen"){
                throw new Error(`Parse error: expected '(' after 'lambda' at position ${pos}`);
            }
            pos++; // consume '(' before parameter name
            if(pos >= tokens.length || tokens[pos].type !== "symbol"){
                throw new Error(`Parse error: expected paramater name at position ${pos}`);
            }
            const param = (tokens[pos] as {type: "symbol"; value: string}).value;
            pos++; // consume parameter name (any valid symbol, not just single chars)
            if(pos >= tokens.length || tokens[pos].type !== "rparen"){
                throw new Error(`Parse error: expected ')' after parameter at position ${pos}`);
            }
            pos++; // consume ')' after parameter name
            const [body, pos2] = parseExpr(tokens, pos); // parse the function body
            if (pos2 >= tokens.length || tokens[pos2].type !== "rparen") {
              throw new Error(`Parse error: expected ')' at position ${pos2}`);
            }
            return [new Lambda(param, body), pos2 + 1]; // +1 consumes outer ')'
        }

        // Define: (define name expr)
        // Top-level binding for files and REPL. Unlike let, has no body --
        // permanently extends the environment. The REPL handles this via evalDefine.
        if (head.type === "symbol" && head.value === "define") {
          pos++; // consume 'define'
          if (pos >= tokens.length || tokens[pos].type !== "symbol") {
            throw new Error(`Parse error: expected variable name after 'define' at position ${pos}`);
          }
          const name = (tokens[pos] as { type: "symbol"; value: string }).value;
          pos++; // consume variable name
          const [binding, pos2] = parseExpr(tokens, pos); // parse the value expression
          if (pos2 >= tokens.length || tokens[pos2].type !== "rparen") {
            throw new Error(`Parse error: expected ')' at position ${pos2}`);
          }
          return [new Define(name, binding), pos2 + 1];
        }

        // Function application: (fn arg1 arg2 ...)
        // Fallback -- must come AFTER all special-form checks.
        // Any parenthesized form whose head is not a recognized keyword lands here.
        // Left-associates multiple arguments for currying: (f a b) becomes App(App(f, a), b).
        {
            const [fn, pos2] = parseExpr(tokens, pos); // parse the function expression
            let currentFn = fn;
            let currentPos = pos2;

            // Parse arguments one at a time, wrapping each in an App node
            while (currentPos < tokens.length && tokens[currentPos].type !== "rparen") {
                const [arg, nextPos] = parseExpr(tokens, currentPos);
                currentFn = new App(currentFn, arg); // left-associate: previous result becomes the function
                currentPos = nextPos;
            }

            if (currentPos >= tokens.length || tokens[currentPos].type !== "rparen") {
                throw new Error(`Parse error: expected ')' at position ${currentPos}`);
            }
            return [currentFn, currentPos + 1];
        }


    }

    throw new Error(`Parse error: unexpected token '${token.type}' at position ${pos}`);

}

// ============================================================
// Section 7: Evaluator
// ============================================================

// The heart of the interpreter: recursively walks the AST and produces a Value.
// Generalizes evaluate_env (Problem 7b) to return Value instead of number|undefined,
// and extends it with comparisons, If, and Let.
// The env parameter threads bindings through the recursion — each Let extends it.
function evaluateExpr(expr: Expr, env: Env): Value{

    // Integer literal is leaf node, no recurssion is needed
    // Wraps the raw number in a tagged value so the type system can destinguish it.
    if(expr instanceof Literal){
        return {tag: "num", value: expr.value};
    }

    // Variable reference — linear scan of the environment (same algorithm as search, Problem 2).
    // Scans front-to-back, so newer bindings (prepended by Let) shadow older ones.
    // Unlike evaluate_env, throws on unbound variables instead of returning undefined.
    if (expr instanceof Var) {
      for (const [name, val] of env) {
        if (name === expr.name) return val;   // found — return the bound value
      }
      throw new Error(`Runtime error: unbound variable '${expr.name}'`);
    }

    // Arithmetic: +, -, *
    // Recursively evaluate both operands, check they're both numbers, compute the result.
    // Dynamic type check: (+ (< 1 2) 3) would fail here because (< 1 2) produces a bool.
    if (expr instanceof Plus || expr instanceof Minus || expr instanceof Mul) {
      const left = evaluateExpr(expr.left, env);
      const right = evaluateExpr(expr.right, env);
      if (left.tag !== "num" || right.tag !== "num") {
        throw new Error("Runtime error: arithmetic on non-numbers");
      }
      const result =
        expr instanceof Plus ? left.value + right.value :
        expr instanceof Minus ? left.value - right.value :
        left.value * right.value;
      return { tag: "num", value: result };
    }

    // Comparisons: <, =, >
    // Same pattern as arithmetic but produces a bool Value instead of a num Value.
    if (expr instanceof LessThan || expr instanceof Equals || expr instanceof GreaterThan) {
      const left = evaluateExpr(expr.left, env);
      const right = evaluateExpr(expr.right, env);
      if (left.tag !== "num" || right.tag !== "num") {
        throw new Error("Runtime error: comparison on non-numbers");
      }
      const result =
        expr instanceof LessThan ? left.value < right.value :
        expr instanceof Equals ? left.value === right.value :
        left.value > right.value;
      return { tag: "bool", value: result };
    }

    // Conditional: if evaluates only the chosen branch
    if(expr instanceof If){
        const cond = evaluateExpr(expr.cond, env);
        if(cond.tag !== "bool"){
            throw new Error("Runtime error: if condition must be a boolean");
        }

        return cond.value ? evaluateExpr(expr.then, env) : evaluateExpr(expr.els, env);
    }

    // Let binding is the environment-threading step:
    // 1. Evaluate binding in current env
    // 2. Prepend [name, value] to env (shadows any prior binding of that name)
    // 3. Evaluate body in extended env
    if (expr instanceof Let) {
      const val = evaluateExpr(expr.binding, env);            // step 1
      const newEnv: Env = [[expr.name, val], ...env];     // step 2: prepend
      return evaluateExpr(expr.body, newEnv);                 // step 3: body sees the new binding
    }

    // Lambda -- does NOT evaluate the body. Packages the parameter name,
    // unevaluated body, and CURRENT environment into a closure value.
    // When applied later, the body runs in the captured env, not the caller's.
    if (expr instanceof Lambda) {
      return { tag: "closure", param: expr.param, body: expr.body, env: env };
    }

    // Application -- evaluate both sides (eager evaluation), then delegate to apply.
    // apply handles both closures (extend captured env) and builtins (collect args).
    if (expr instanceof App) {
      const fn = evaluateExpr(expr.fn, env);   // evaluate the function expression
      const arg = evaluateExpr(expr.arg, env); // evaluate the argument expression
      return apply(fn, arg);                   // dispatch to closure or builtin logic
    }

    // Evaluates a define form and returns the extended environment.
    // Unlike let (which scopes to a body), define permanently adds the binding.
    // Called by the REPL and file loader, not by evaluateExpr directly.
    function evalDefine(expr: Define, env: Env): Env {
      const val = evaluateExpr(expr.binding, env); // evaluate the value
      return [[expr.name, val], ...env];           // prepend the new binding
    }

    throw new Error("Runtime error: unknown expression type");
}   

// ============================================================
// Section 8: Main Harness (Phase 1 test driver)
// ============================================================

// Converts a Value to a human-readable string (numbers as digits, booleans as #t/#f)
function printValue(v: Value): string {
  if (v.tag === "num") return String(v.value);
  if (v.tag === "bool") return v.value ? "#t" : "#f";
  return "<unknown>";
}

// Runs the full pipeline: source → tokens → AST → value → printed output.
// Catches errors so one failing test doesn't prevent the rest from running.
function run(source: string): void {
  try {
    const expr = parseMultiple(source);            // tokenize + parse
    const result = evaluateExpr(expr, []);     // evaluate with empty environment
    console.log(`${source}  =>  ${printValue(result)}`);
  } catch (e: any) {
    console.log(`${source}  =>  ERROR: ${e.message}`);
  }
}

// --- Phase 1 verification tests ---
// Each exercises a different combination of language features:
run("42");                                    // => 42        literal
run("(+ 1 2)");                               // => 3         arithmetic
run("(+ 1 (* 2 3))");                         // => 7         nested arithmetic
run("(- 10 3)");                              // => 7         subtraction
run("(< 3 5)");                               // => #t        comparison (true)
run("(> 3 5)");                               // => #f        comparison (false)
run("(= 3 3)");                               // => #t        equality
run("(if (< 3 5) 1 0)");                      // => 1         conditional (then branch)
run("(let x 10 (+ x 5))");                    // => 15        let + var lookup
run("(let x 10 (if (< x 5) 1 2))");           // => 2         let + if (else branch)
run("(let a 3 (let b 4 (+ a b)))");           // => 7         nested lets