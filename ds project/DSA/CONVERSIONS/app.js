/**
 * Infix Converter & Postfix Evaluator - UI Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const opCards = document.querySelectorAll('.op-card');
  const expressionInput = document.getElementById('expressionInput');
  const inputLabelTitle = document.getElementById('inputLabelTitle');
  const inputFormatContainer = document.getElementById('inputFormatContainer');
  const formatInfixBtn = document.getElementById('formatInfixBtn');
  const formatPostfixBtn = document.getElementById('formatPostfixBtn');
  const exampleChipsList = document.getElementById('exampleChipsList');
  const executeBtn = document.getElementById('executeBtn');
  const executeBtnText = document.getElementById('executeBtnText');
  const resetBtn = document.getElementById('resetBtn');
  const inputClearBtn = document.getElementById('inputClearBtn');

  // Error Alert
  const errorAlert = document.getElementById('errorAlert');
  const errorTitle = document.getElementById('errorTitle');
  const errorMessage = document.getElementById('errorMessage');

  // Results Section
  const resultsSection = document.getElementById('resultsSection');
  const convertedPostfixCard = document.getElementById('convertedPostfixCard');
  const convertedPostfixValue = document.getElementById('convertedPostfixValue');
  const copyConvertedPostfixBtn = document.getElementById('copyConvertedPostfixBtn');

  const primaryResultCard = document.getElementById('primaryResultCard');
  const primaryResultLabel = document.getElementById('primaryResultLabel');
  const primaryResultValue = document.getElementById('primaryResultValue');
  const resultMetaInfo = document.getElementById('resultMetaInfo');
  const copyPrimaryResultBtn = document.getElementById('copyPrimaryResultBtn');

  // Steps / Table Section
  const stepsSection = document.getElementById('stepsSection');
  const tableTabsContainer = document.getElementById('tableTabsContainer');
  const tableTabs = document.querySelectorAll('.table-tab');

  const conversionTableWrapper = document.getElementById('conversionTableWrapper');
  const conversionTableCaption = document.getElementById('conversionTableCaption');
  const conversionStepCount = document.getElementById('conversionStepCount');
  const conversionTableBody = document.getElementById('conversionTableBody');

  const evaluationTableWrapper = document.getElementById('evaluationTableWrapper');
  const evaluationStepCount = document.getElementById('evaluationStepCount');
  const evaluationTableBody = document.getElementById('evaluationTableBody');

  // Toast
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');

  // --- State ---
  let currentOperation = 'infix-to-postfix'; // 'infix-to-postfix' | 'infix-to-prefix' | 'postfix-evaluation'
  let postfixInputFormat = 'infix'; // 'infix' | 'postfix'

  // Examples configuration
  const EXAMPLES = {
    'infix-to-postfix': [
      { label: 'A+B*C', expr: 'A+B*C' },
      { label: '(2+3)*4', expr: '(2+3)*4' },
      { label: '2^3^2', expr: '2^3^2' },
      { label: 'A+B*C-D/E', expr: 'A+B*C-D/E' },
      { label: '(A+B)*(C-D)', expr: '(A+B)*(C-D)' }
    ],
    'infix-to-prefix': [
      { label: 'A+B*C', expr: 'A+B*C' },
      { label: '(A+B)*C', expr: '(A+B)*C' },
      { label: 'A-B-C', expr: 'A-B-C' },
      { label: '2^3^2', expr: '2^3^2' },
      { label: '(A+B)*(C-D)', expr: '(A+B)*(C-D)' }
    ],
    'postfix-evaluation-infix': [
      { label: '2+3*4', expr: '2+3*4' },
      { label: '(2+3)*4', expr: '(2+3)*4' },
      { label: '2^3^2', expr: '2^3^2' },
      { label: '10+20*3', expr: '10+20*3' },
      { label: '15/3+2', expr: '15/3+2' }
    ],
    'postfix-evaluation-postfix': [
      { label: '234*+', expr: '234*+' },
      { label: '2 3 4 * +', expr: '2 3 4 * +' },
      { label: '2 3 2 ^ ^', expr: '2 3 2 ^ ^' },
      { label: '10 20 30 * +', expr: '10 20 30 * +' },
      { label: '15 3 / 2 +', expr: '15 3 / 2 +' }
    ]
  };

  // --- Init ---
  updateUIForOperation();
  loadExampleChips();

  // --- Event Listeners ---

  // Operation Cards
  opCards.forEach(card => {
    card.addEventListener('click', () => {
      const selectedOp = card.dataset.op;
      if (selectedOp === currentOperation) return;

      opCards.forEach(c => {
        c.classList.remove('active');
        c.setAttribute('aria-checked', 'false');
      });
      card.classList.add('active');
      card.setAttribute('aria-checked', 'true');

      currentOperation = selectedOp;
      updateUIForOperation();
      loadExampleChips();
      hideError();
    });
  });

  // Postfix Format Selector (Infix vs Postfix)
  formatInfixBtn.addEventListener('click', () => {
    if (postfixInputFormat === 'infix') return;
    postfixInputFormat = 'infix';
    formatInfixBtn.classList.add('active');
    formatPostfixBtn.classList.remove('active');
    updateUIForOperation();
    loadExampleChips();
    hideError();
  });

  formatPostfixBtn.addEventListener('click', () => {
    if (postfixInputFormat === 'postfix') return;
    postfixInputFormat = 'postfix';
    formatPostfixBtn.classList.add('active');
    formatInfixBtn.classList.remove('active');
    updateUIForOperation();
    loadExampleChips();
    hideError();
  });

  // Execute Action
  executeBtn.addEventListener('click', handleExecute);

  // Enter key in input
  expressionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleExecute();
    } else if (e.key === 'Escape') {
      expressionInput.value = '';
      hideError();
    }
  });

  // Input Clear
  inputClearBtn.addEventListener('click', () => {
    expressionInput.value = '';
    expressionInput.focus();
    hideError();
  });

  // Reset / Clear All
  resetBtn.addEventListener('click', handleResetAll);

  // Table Tabs
  tableTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tableTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      if (target === 'conversion') {
        conversionTableWrapper.style.display = 'block';
        evaluationTableWrapper.style.display = 'none';
      } else {
        conversionTableWrapper.style.display = 'none';
        evaluationTableWrapper.style.display = 'block';
      }
    });
  });

  // Copy Buttons
  copyConvertedPostfixBtn.addEventListener('click', () => {
    copyToClipboard(convertedPostfixValue.textContent, copyConvertedPostfixBtn);
  });

  copyPrimaryResultBtn.addEventListener('click', () => {
    copyToClipboard(primaryResultValue.textContent, copyPrimaryResultBtn);
  });

  // --- Handlers & Helpers ---

  function updateUIForOperation() {
    if (currentOperation === 'infix-to-postfix') {
      inputLabelTitle.textContent = 'Enter Infix Expression';
      inputFormatContainer.style.display = 'none';
      expressionInput.placeholder = 'e.g. A+B*C or (2+3)*4';
      executeBtnText.textContent = 'Convert to Postfix';
    } else if (currentOperation === 'infix-to-prefix') {
      inputLabelTitle.textContent = 'Enter Infix Expression';
      inputFormatContainer.style.display = 'none';
      expressionInput.placeholder = 'e.g. A+B*C or (A+B)*C';
      executeBtnText.textContent = 'Convert to Prefix';
    } else if (currentOperation === 'postfix-evaluation') {
      inputFormatContainer.style.display = 'flex';
      if (postfixInputFormat === 'infix') {
        inputLabelTitle.textContent = 'Enter Infix Expression (Auto-Converts & Evaluates)';
        expressionInput.placeholder = 'e.g. 2+3*4 or (2+3)*4 or 2^3^2';
        executeBtnText.textContent = 'Convert & Evaluate';
      } else {
        inputLabelTitle.textContent = 'Enter Direct Postfix Expression';
        expressionInput.placeholder = 'e.g. 234*+ or 2 3 4 * +';
        executeBtnText.textContent = 'Evaluate Postfix';
      }
    }
  }

  function loadExampleChips() {
    exampleChipsList.innerHTML = '';
    let key = currentOperation;
    if (currentOperation === 'postfix-evaluation') {
      key = `postfix-evaluation-${postfixInputFormat}`;
    }
    const chips = EXAMPLES[key] || [];

    chips.forEach(item => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip-btn';
      chip.textContent = item.label;
      chip.addEventListener('click', () => {
        expressionInput.value = item.expr;
        expressionInput.focus();
        hideError();
      });
      exampleChipsList.appendChild(chip);
    });
  }

  function handleResetAll() {
    expressionInput.value = '';
    hideError();
    resultsSection.style.display = 'none';
    stepsSection.style.display = 'none';
    conversionTableBody.innerHTML = '';
    evaluationTableBody.innerHTML = '';
    convertedPostfixCard.style.display = 'none';
    tableTabsContainer.style.display = 'none';
    expressionInput.focus();
    showToast('Cleared all expressions and results.');
  }

  function handleExecute() {
    hideError();
    const rawInput = expressionInput.value.trim();

    if (!rawInput) {
      showError('Empty Input', 'Please enter a valid mathematical expression to convert or evaluate.');
      expressionInput.focus();
      return;
    }

    try {
      if (currentOperation === 'infix-to-postfix') {
        executeInfixToPostfix(rawInput);
      } else if (currentOperation === 'infix-to-prefix') {
        executeInfixToPrefix(rawInput);
      } else if (currentOperation === 'postfix-evaluation') {
        executePostfixEvaluation(rawInput);
      }
    } catch (err) {
      showError('Evaluation / Conversion Error', err.message || 'An error occurred while processing the expression.');
      resultsSection.style.display = 'none';
      stepsSection.style.display = 'none';
    }
  }

  // --- 1. Infix to Postfix Handler ---
  function executeInfixToPostfix(input) {
    const result = infixToPostfix(input);

    // Show Results
    convertedPostfixCard.style.display = 'none';
    primaryResultCard.style.display = 'block';
    primaryResultLabel.textContent = 'Converted Postfix Expression';
    primaryResultValue.textContent = result.postfixStr;
    resultMetaInfo.textContent = `Completed in ${result.steps.length} stack steps • ${result.postfixTokens.length} output symbols`;

    resultsSection.style.display = 'block';

    // Populate Trace Table
    conversionTableCaption.textContent = 'Infix to Postfix Trace Table';
    conversionTableCaption.className = 'table-caption-badge';
    conversionStepCount.textContent = `${result.steps.length} steps`;
    populateTable(conversionTableBody, result.steps);

    conversionTableWrapper.style.display = 'block';
    evaluationTableWrapper.style.display = 'none';
    tableTabsContainer.style.display = 'none';
    stepsSection.style.display = 'block';

    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // --- 2. Infix to Prefix Handler ---
  function executeInfixToPrefix(input) {
    const result = infixToPrefix(input);

    convertedPostfixCard.style.display = 'none';
    primaryResultCard.style.display = 'block';
    primaryResultLabel.textContent = 'Converted Prefix Expression';
    primaryResultValue.textContent = result.prefixStr;
    resultMetaInfo.textContent = `Completed in ${result.steps.length} stack steps • ${result.prefixTokens.length} output symbols`;

    resultsSection.style.display = 'block';

    // Populate Trace Table
    conversionTableCaption.textContent = 'Infix to Prefix Trace Table';
    conversionTableCaption.className = 'table-caption-badge';
    conversionStepCount.textContent = `${result.steps.length} steps`;
    populateTable(conversionTableBody, result.steps);

    conversionTableWrapper.style.display = 'block';
    evaluationTableWrapper.style.display = 'none';
    tableTabsContainer.style.display = 'none';
    stepsSection.style.display = 'block';

    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // --- 3. Postfix Evaluation Handler ---
  function executePostfixEvaluation(input) {
    if (postfixInputFormat === 'infix') {
      // Step A: Convert Infix to Postfix
      const convResult = infixToPostfix(input);

      // Step B: Evaluate the Converted Postfix
      const evalResult = evaluatePostfix(convResult.postfixTokens);

      // Display both cards
      convertedPostfixCard.style.display = 'block';
      convertedPostfixValue.textContent = convResult.postfixStr;

      primaryResultCard.style.display = 'block';
      primaryResultLabel.textContent = 'Final Numerical Result';
      primaryResultValue.textContent = evalResult.resultStr;
      resultMetaInfo.textContent = `Converted in ${convResult.steps.length} steps • Evaluated in ${evalResult.steps.length} steps`;

      resultsSection.style.display = 'block';

      // Populate Conversion Table
      conversionTableCaption.textContent = 'Phase 1: Infix to Postfix Conversion Table';
      conversionTableCaption.className = 'table-caption-badge';
      conversionStepCount.textContent = `${convResult.steps.length} steps`;
      populateTable(conversionTableBody, convResult.steps);

      // Populate Evaluation Table
      evaluationStepCount.textContent = `${evalResult.steps.length} steps`;
      populateTable(evaluationTableBody, evalResult.steps);

      // Show Tab Selector
      tableTabsContainer.style.display = 'flex';
      tableTabs.forEach(t => t.classList.remove('active'));
      const activeTab = document.querySelector('.table-tab[data-tab="conversion"]');
      if (activeTab) activeTab.classList.add('active');

      conversionTableWrapper.style.display = 'block';
      evaluationTableWrapper.style.display = 'none';
      stepsSection.style.display = 'block';

    } else {
      // Direct Postfix Evaluation
      const evalResult = evaluatePostfix(input);

      convertedPostfixCard.style.display = 'none';
      primaryResultCard.style.display = 'block';
      primaryResultLabel.textContent = 'Postfix Evaluation Result';
      primaryResultValue.textContent = evalResult.resultStr;
      resultMetaInfo.textContent = `Evaluated in ${evalResult.steps.length} stack steps`;

      resultsSection.style.display = 'block';

      evaluationStepCount.textContent = `${evalResult.steps.length} steps`;
      populateTable(evaluationTableBody, evalResult.steps);

      tableTabsContainer.style.display = 'none';
      conversionTableWrapper.style.display = 'none';
      evaluationTableWrapper.style.display = 'block';
      stepsSection.style.display = 'block';
    }

    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // --- Table Population ---
  /**
   * Generates rows matching the required columns:
   * Step | Symbol | Operation | Stack | Output/Result
   */
  function populateTable(tbody, steps) {
    tbody.innerHTML = '';
    if (!steps || steps.length === 0) return;

    const fragment = document.createDocumentFragment();

    steps.forEach(row => {
      const tr = document.createElement('tr');

      // 1. Step column
      const tdStep = document.createElement('td');
      tdStep.className = 'step-cell';
      tdStep.textContent = row.step;

      // 2. Symbol column
      const tdSymbol = document.createElement('td');
      const symbolSpan = document.createElement('span');
      symbolSpan.className = 'symbol-badge';
      symbolSpan.textContent = row.symbol;
      if (OPERATOR_CONFIG && OPERATOR_CONFIG[row.symbol]) {
        symbolSpan.classList.add('op-operator');
      } else if (row.symbol === '(' || row.symbol === ')') {
        symbolSpan.classList.add('op-paren');
      }
      tdSymbol.appendChild(symbolSpan);

      // 3. Operation column
      const tdOp = document.createElement('td');
      tdOp.textContent = row.operation;

      // 4. Stack column
      const tdStack = document.createElement('td');
      const stackSpan = document.createElement('span');
      stackSpan.className = 'stack-capsule font-mono';
      stackSpan.textContent = row.stack;
      tdStack.appendChild(stackSpan);

      // 5. Output/Result column
      const tdOutput = document.createElement('td');
      const outputSpan = document.createElement('span');
      outputSpan.className = 'output-capsule font-mono';
      outputSpan.textContent = row.output;
      tdOutput.appendChild(outputSpan);

      tr.appendChild(tdStep);
      tr.appendChild(tdSymbol);
      tr.appendChild(tdOp);
      tr.appendChild(tdStack);
      tr.appendChild(tdOutput);

      fragment.appendChild(tr);
    });

    tbody.appendChild(fragment);
  }

  // --- Error Helpers ---
  function showError(title, msg) {
    errorTitle.textContent = title;
    errorMessage.textContent = msg;
    errorAlert.style.display = 'flex';
    errorAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideError() {
    errorAlert.style.display = 'none';
  }

  // --- Toast & Copy Helpers ---
  let toastTimer = null;
  function showToast(text) {
    if (toastTimer) clearTimeout(toastTimer);
    toastMsg.textContent = text;
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

  function copyToClipboard(text, btnElement) {
    if (!text || text === '-') return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        handleCopySuccess(btnElement);
      }).catch(() => {
        fallbackCopy(text, btnElement);
      });
    } else {
      fallbackCopy(text, btnElement);
    }
  }

  function fallbackCopy(text, btnElement) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      handleCopySuccess(btnElement);
    } catch {
      showToast('Copy failed. Please select and copy manually.');
    }
    document.body.removeChild(textarea);
  }

  function handleCopySuccess(btnElement) {
    showToast('Copied to clipboard!');
    if (!btnElement) return;

    const copyTextSpan = btnElement.querySelector('.copy-text');
    const originalText = copyTextSpan ? copyTextSpan.textContent : 'Copy';

    btnElement.classList.add('copied');
    if (copyTextSpan) copyTextSpan.textContent = 'Copied!';

    setTimeout(() => {
      btnElement.classList.remove('copied');
      if (copyTextSpan) copyTextSpan.textContent = originalText;
    }, 2000);
  }
});
