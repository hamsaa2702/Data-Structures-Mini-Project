/**
 * Infix Converter & Postfix Evaluator - Core Algorithms
 * Pure Vanilla JavaScript implementation of:
 * 1. Infix to Postfix Conversion
 * 2. Infix to Prefix Conversion
 * 3. Postfix Evaluation
 *
 * Implements actual stack-based algorithms without eval().
 */

const OPERATOR_CONFIG = {
  '^': { prec: 3, assoc: 'R', symbol: '^', name: 'Exponentiation' },
  '*': { prec: 2, assoc: 'L', symbol: '*', name: 'Multiplication' },
  '/': { prec: 2, assoc: 'L', symbol: '/', name: 'Division' },
  '%': { prec: 2, assoc: 'L', symbol: '%', name: 'Modulo' },
  '+': { prec: 1, assoc: 'L', symbol: '+', name: 'Addition' },
  '-': { prec: 1, assoc: 'L', symbol: '-', name: 'Subtraction' }
};

/**
 * Tokenizes an infix string into numbers, variables, operators, and parentheses.
 * Supports multi-digit numbers, decimal values, multi-character identifiers,
 * and handles unary plus/minus when preceding numbers.
 */
function tokenizeInfix(input) {
  if (!input || typeof input !== 'string') {
    throw new Error('Expression cannot be empty.');
  }

  const str = input.trim();
  if (str.length === 0) {
    throw new Error('Expression cannot be empty.');
  }

  const tokens = [];
  let i = 0;

  while (i < str.length) {
    const ch = str[i];

    // Skip whitespace
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Parentheses
    if (ch === '(' || ch === ')') {
      tokens.push(ch);
      i++;
      continue;
    }

    // Unary minus or plus before a number:
    // e.g. at start of expression: "-5 + 2", or after '(': "(-5 * 2)"
    const prevToken = tokens[tokens.length - 1];
    const isUnary = (ch === '-' || ch === '+') &&
      (tokens.length === 0 || prevToken === '(' || OPERATOR_CONFIG[prevToken]) &&
      i + 1 < str.length && /[0-9.]/.test(str[i + 1]);

    if (isUnary) {
      let num = ch;
      i++;
      let hasDot = false;
      while (i < str.length && /[0-9.]/.test(str[i])) {
        if (str[i] === '.') {
          if (hasDot) throw new Error(`Invalid decimal number with multiple decimal points near position ${i + 1}.`);
          hasDot = true;
        }
        num += str[i];
        i++;
      }
      tokens.push(num);
      continue;
    }

    // Binary operators
    if (OPERATOR_CONFIG[ch]) {
      tokens.push(ch);
      i++;
      continue;
    }

    // Numbers (multi-digit & decimals)
    if (/[0-9.]/.test(ch)) {
      let num = '';
      let hasDot = false;
      while (i < str.length && /[0-9.]/.test(str[i])) {
        if (str[i] === '.') {
          if (hasDot) throw new Error(`Invalid decimal number with multiple decimal points near position ${i + 1}.`);
          hasDot = true;
        }
        num += str[i];
        i++;
      }
      tokens.push(num);
      continue;
    }

    // Identifiers / Variables (e.g. A, B, C, x, y, alpha)
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < str.length && /[a-zA-Z0-9_]/.test(str[i])) {
        id += str[i];
        i++;
      }
      tokens.push(id);
      continue;
    }

    throw new Error(`Invalid character '${ch}' at position ${i + 1}. Supported operators: +, -, *, /, %, ^, (, ).`);
  }

  if (tokens.length === 0) {
    throw new Error('Expression cannot be empty.');
  }

  // Validate parentheses balance and empty pairs
  validateInfixTokens(tokens);

  return tokens;
}

/**
 * Validates token sequence for syntax errors.
 */
function validateInfixTokens(tokens) {
  let openCount = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : null;

    if (t === '(') {
      openCount++;
      if (prev && !OPERATOR_CONFIG[prev] && prev !== '(') {
        throw new Error(`Missing operator before '(' at token "${prev} (".`);
      }
    } else if (t === ')') {
      openCount--;
      if (openCount < 0) {
        throw new Error(`Mismatched parentheses: Unexpected closing ')' at position ${i + 1}.`);
      }
      if (prev === '(') {
        throw new Error('Invalid expression: Empty parentheses "()" detected.');
      }
      if (prev && OPERATOR_CONFIG[prev]) {
        throw new Error(`Invalid expression: Operator '${prev}' immediately followed by closing ')'.`);
      }
    } else if (OPERATOR_CONFIG[t]) {
      if (i === 0) {
        throw new Error(`Expression cannot start with operator '${t}'.`);
      }
      if (i === tokens.length - 1) {
        throw new Error(`Expression cannot end with operator '${t}'.`);
      }
      if (prev && OPERATOR_CONFIG[prev]) {
        throw new Error(`Consecutive operators detected: '${prev} ${t}'.`);
      }
      if (prev === '(') {
        throw new Error(`Operator '${t}' cannot immediately follow an opening parenthesis '('.`);
      }
    } else {
      // Operand
      if (prev && !OPERATOR_CONFIG[prev] && prev !== '(') {
        throw new Error(`Missing operator between operands '${prev}' and '${t}'.`);
      }
    }
  }

  if (openCount > 0) {
    throw new Error(`Mismatched parentheses: ${openCount} unclosed '(' remaining.`);
  }
}

/**
 * Formats token array into string.
 * If all tokens are single-character without multi-digit numbers, renders compact (e.g. "ABC*+").
 * Otherwise, renders space-separated (e.g. "10 20 30 * +").
 */
function formatTokenList(tokens, forceCompact = false) {
  if (!tokens || tokens.length === 0) return '';
  const isCompactible = tokens.every(t => t.length === 1 && !/\d{2,}/.test(t));
  if (forceCompact || isCompactible) {
    return tokens.join('');
  }
  return tokens.join(' ');
}

/**
 * Helper to format numbers cleanly.
 */
function formatNumber(num) {
  if (typeof num !== 'number') return String(num);
  if (Number.isInteger(num)) return num.toString();
  // Limit precision to avoid float noise, remove trailing zeros
  const fixed = num.toFixed(8);
  return parseFloat(fixed).toString();
}

/**
 * Operation 1: Infix to Postfix
 *
 * Algorithm:
 * - Scan from left to right.
 * - Output operands directly.
 * - Push opening parentheses onto the stack.
 * - Handle operator precedence and associativity:
 *   - For left-associative: pop while top precedence >= current precedence.
 *   - For right-associative (^): pop while top precedence > current precedence.
 * - Pop operators according to precedence.
 * - Handle closing parentheses: pop until opening parenthesis is found.
 * - Pop all remaining operators at the end.
 */
function infixToPostfix(infixInput) {
  const tokens = Array.isArray(infixInput) ? infixInput : tokenizeInfix(infixInput);
  const stack = [];
  const output = [];
  const steps = [];

  function recordStep(symbol, operation) {
    steps.push({
      step: steps.length + 1,
      symbol: symbol || '-',
      operation,
      stack: stack.length > 0 ? `[ ${stack.join(', ')} ]` : '[ ]',
      output: output.length > 0 ? formatTokenList(output) : '-'
    });
  }

  recordStep('Start', 'Initialize empty operator stack');

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token === '(') {
      stack.push(token);
      recordStep(token, `Push opening parenthesis '(' onto stack`);
    } else if (token === ')') {
      let poppedAny = false;
      while (stack.length > 0) {
        const top = stack.pop();
        if (top === '(') {
          poppedAny = true;
          break;
        }
        output.push(top);
        recordStep(token, `Closing ')' found: Pop operator '${top}' from stack to output`);
      }
      if (!poppedAny) {
        throw new Error("Mismatched parentheses: Unexpected closing ')'");
      }
      recordStep(token, `Discard matching '(' from stack`);
    } else if (OPERATOR_CONFIG[token]) {
      const { prec, assoc } = OPERATOR_CONFIG[token];
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top === '(') break;
        const topPrec = OPERATOR_CONFIG[top].prec;
        // Pop conditions:
        // Left-assoc: topPrec >= prec
        // Right-assoc: topPrec > prec
        const shouldPop = (assoc === 'L' && topPrec >= prec) || (assoc === 'R' && topPrec > prec);
        if (shouldPop) {
          const popped = stack.pop();
          output.push(popped);
          recordStep(
            token,
            `Pop '${popped}' (precedence ${topPrec} ${assoc === 'L' ? '>=' : '>'} ${prec} of '${token}') to output`
          );
        } else {
          break;
        }
      }
      stack.push(token);
      recordStep(token, `Push operator '${token}' (precedence ${prec}, ${assoc === 'R' ? 'right' : 'left'}-associative) onto stack`);
    } else {
      // Operand (Number or Variable)
      output.push(token);
      recordStep(token, `Output operand '${token}' directly`);
    }
  }

  // Pop remaining operators
  while (stack.length > 0) {
    const top = stack.pop();
    if (top === '(' || top === ')') {
      throw new Error("Mismatched parentheses: Missing closing ')'");
    }
    output.push(top);
    recordStep('End', `Pop remaining operator '${top}' from stack to output`);
  }

  recordStep('Complete', `Final postfix expression obtained: ${formatTokenList(output)}`);

  return {
    postfixTokens: output,
    postfixStr: formatTokenList(output),
    compactStr: formatTokenList(output, true),
    spacedStr: output.join(' '),
    steps
  };
}

/**
 * Operation 2: Infix to Prefix
 *
 * Algorithm:
 * - Reverse the infix expression.
 * - Swap opening and closing parentheses.
 * - Convert the modified expression to postfix using appropriate precedence and associativity rules:
 *   - Reversed left-associative operators pop only when top precedence > incoming precedence (strict inequality).
 *   - Reversed right-associative operators (^) pop when top precedence >= incoming precedence.
 * - Reverse the result to obtain prefix.
 */
function infixToPrefix(infixInput) {
  const originalTokens = Array.isArray(infixInput) ? infixInput : tokenizeInfix(infixInput);

  // Step 1: Reverse the infix expression & swap parentheses
  const reversedTokens = [];
  for (let i = originalTokens.length - 1; i >= 0; i--) {
    const t = originalTokens[i];
    if (t === '(') reversedTokens.push(')');
    else if (t === ')') reversedTokens.push('(');
    else reversedTokens.push(t);
  }

  const stack = [];
  const modifiedPostfix = [];
  const steps = [];

  function recordStep(symbol, operation) {
    steps.push({
      step: steps.length + 1,
      symbol: symbol || '-',
      operation,
      stack: stack.length > 0 ? `[ ${stack.join(', ')} ]` : '[ ]',
      output: modifiedPostfix.length > 0 ? formatTokenList(modifiedPostfix) : '-'
    });
  }

  recordStep('Start', `Reversed tokens with swapped parens: [${reversedTokens.join(' ')}]`);

  for (let i = 0; i < reversedTokens.length; i++) {
    const token = reversedTokens[i];

    if (token === '(') {
      stack.push(token);
      recordStep(token, `Push opening parenthesis '(' onto stack`);
    } else if (token === ')') {
      let foundOpen = false;
      while (stack.length > 0) {
        const top = stack.pop();
        if (top === '(') {
          foundOpen = true;
          break;
        }
        modifiedPostfix.push(top);
        recordStep(token, `Closing ')' found: Pop operator '${top}' from stack to output`);
      }
      if (!foundOpen) {
        throw new Error("Mismatched parentheses in prefix conversion");
      }
      recordStep(token, `Discard matching '(' from stack`);
    } else if (OPERATOR_CONFIG[token]) {
      const { prec, assoc } = OPERATOR_CONFIG[token];
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top === '(') break;
        const topPrec = OPERATOR_CONFIG[top].prec;
        // In reversed expression:
        // Left-associative operators pop strictly when topPrec > prec
        // Right-associative operators pop when topPrec >= prec
        const shouldPop = (assoc === 'L' && topPrec > prec) || (assoc === 'R' && topPrec >= prec);
        if (shouldPop) {
          const popped = stack.pop();
          modifiedPostfix.push(popped);
          recordStep(
            token,
            `Pop '${popped}' from stack to output (reverse precedence rule: top ${topPrec} ${assoc === 'L' ? '>' : '>='} incoming ${prec})`
          );
        } else {
          break;
        }
      }
      stack.push(token);
      recordStep(token, `Push operator '${token}' onto stack`);
    } else {
      // Operand
      modifiedPostfix.push(token);
      recordStep(token, `Output operand '${token}' directly`);
    }
  }

  while (stack.length > 0) {
    const top = stack.pop();
    if (top === '(' || top === ')') {
      throw new Error("Mismatched parentheses in prefix conversion");
    }
    modifiedPostfix.push(top);
    recordStep('End', `Pop remaining operator '${top}' from stack to output`);
  }

  // Step 3: Reverse the postfix result to obtain final prefix expression
  const prefixTokens = modifiedPostfix.slice().reverse();
  const finalPrefix = formatTokenList(prefixTokens);

  recordStep('Reverse', `Reverse modified postfix output to obtain final Prefix: ${finalPrefix}`);

  return {
    prefixTokens,
    prefixStr: finalPrefix,
    compactStr: formatTokenList(prefixTokens, true),
    spacedStr: prefixTokens.join(' '),
    reversedInputStr: reversedTokens.join(' '),
    intermediatePostfixStr: formatTokenList(modifiedPostfix),
    steps
  };
}

/**
 * Tokenizes a Postfix expression string when user inputs direct postfix.
 * Supports spaced tokens ("12 34 +") or unspaced single characters ("234*+").
 */
function tokenizePostfix(input) {
  if (!input || typeof input !== 'string') {
    throw new Error('Postfix expression cannot be empty.');
  }

  const str = input.trim();
  if (str.length === 0) {
    throw new Error('Postfix expression cannot be empty.');
  }

  // If the user included whitespace, use whitespace splitting
  if (/\s+/.test(str)) {
    return str.split(/\s+/).filter(Boolean);
  }

  // If no spaces, tokenize single-character symbols or multi-digit/decimals
  const tokens = [];
  let i = 0;
  while (i < str.length) {
    const ch = str[i];
    if (OPERATOR_CONFIG[ch]) {
      tokens.push(ch);
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let num = '';
      let hasDot = false;
      while (i < str.length && /[0-9.]/.test(str[i])) {
        if (str[i] === '.') {
          if (hasDot) throw new Error(`Invalid decimal number at position ${i + 1}.`);
          hasDot = true;
        }
        num += str[i];
        i++;
      }
      tokens.push(num);
    } else if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < str.length && /[a-zA-Z0-9_]/.test(str[i])) {
        id += str[i];
        i++;
      }
      tokens.push(id);
    } else {
      throw new Error(`Unexpected character '${ch}' in postfix expression.`);
    }
  }
  return tokens;
}

/**
 * Operation 3: Postfix Evaluation
 *
 * Algorithm:
 * - Scan from left to right.
 * - Push operands onto the stack.
 * - When an operator appears, pop operand2 first and operand1 second.
 * - Calculate "operand1 operator operand2".
 * - Push the result onto the stack.
 * - The final stack value is the answer.
 */
function evaluatePostfix(postfixInput) {
  let tokens;
  if (Array.isArray(postfixInput)) {
    tokens = postfixInput;
  } else {
    tokens = tokenizePostfix(postfixInput);
  }

  if (tokens.length === 0) {
    throw new Error('Postfix expression cannot be empty.');
  }

  const stack = [];
  const steps = [];

  function recordStep(symbol, operation, currentResult) {
    steps.push({
      step: steps.length + 1,
      symbol: symbol || '-',
      operation,
      stack: stack.length > 0 ? `[ ${stack.map(v => formatNumber(v)).join(', ')} ]` : '[ ]',
      output: currentResult !== undefined ? formatNumber(currentResult) : '-'
    });
  }

  recordStep('Start', 'Initialize empty evaluation operand stack');

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (OPERATOR_CONFIG[token]) {
      if (stack.length < 2) {
        throw new Error(`Invalid postfix expression: Insufficient operands for operator '${token}' at step ${i + 1}.`);
      }

      // Pop operand2 first, operand1 second
      const op2 = stack.pop();
      const op1 = stack.pop();

      if (typeof op1 !== 'number' || typeof op2 !== 'number') {
        throw new Error(`Cannot evaluate non-numeric operands ('${op1}', '${op2}') with operator '${token}'.`);
      }

      let res;
      switch (token) {
        case '+':
          res = op1 + op2;
          break;
        case '-':
          res = op1 - op2;
          break;
        case '*':
          res = op1 * op2;
          break;
        case '/':
          if (op2 === 0) {
            throw new Error(`Division by zero is undefined: ${formatNumber(op1)} / 0.`);
          }
          res = op1 / op2;
          break;
        case '%':
          if (op2 === 0) {
            throw new Error(`Modulo by zero is undefined: ${formatNumber(op1)} % 0.`);
          }
          res = op1 % op2;
          break;
        case '^':
          res = Math.pow(op1, op2);
          if (!isFinite(res)) {
            throw new Error(`Arithmetic overflow or invalid power: ${formatNumber(op1)} ^ ${formatNumber(op2)}.`);
          }
          break;
        default:
          throw new Error(`Unsupported operator '${token}'.`);
      }

      stack.push(res);
      recordStep(
        token,
        `Pop operand2 = ${formatNumber(op2)}, pop operand1 = ${formatNumber(op1)}. Calculate ${formatNumber(op1)} ${token} ${formatNumber(op2)} = ${formatNumber(res)}. Push ${formatNumber(res)} onto stack`,
        res
      );
    } else {
      // Must be numeric operand
      const val = parseFloat(token);
      if (isNaN(val)) {
        throw new Error(
          `Numerical evaluation requires numbers. Found non-numeric variable or token '${token}'. Switch to 'Infix to Postfix' or 'Infix to Prefix', or replace variables with numbers.`
        );
      }
      stack.push(val);
      recordStep(token, `Push numerical operand ${formatNumber(val)} onto stack`);
    }
  }

  if (stack.length !== 1) {
    throw new Error(
      `Invalid postfix expression: Evaluation ended with ${stack.length} values on stack (${stack.map(v => formatNumber(v)).join(', ')}). Expected exactly 1 final value.`
    );
  }

  const finalResult = stack[0];
  recordStep('Complete', `Final evaluation result obtained: ${formatNumber(finalResult)}`, finalResult);

  return {
    result: finalResult,
    resultStr: formatNumber(finalResult),
    steps
  };
}

// Export for usage in browser or Node (if applicable)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    OPERATOR_CONFIG,
    tokenizeInfix,
    tokenizePostfix,
    infixToPostfix,
    infixToPrefix,
    evaluatePostfix,
    formatTokenList,
    formatNumber
  };
}
