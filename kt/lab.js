/* AI Lab demos. Local templates and a heuristic score: no model is called. */
(() => {
  const loanSlider = document.getElementById('mlLoanAmount');
  const incomeSlider = document.getElementById('mlAnnualIncome');
  const creditSlider = document.getElementById('mlCreditScore');
  const dtiSlider = document.getElementById('mlDTI');

  const loanVal = document.getElementById('mlLoanVal');
  const incomeVal = document.getElementById('mlIncomeVal');
  const creditVal = document.getElementById('mlCreditVal');
  const dtiVal = document.getElementById('mlDTIVal');

  const riskMeter = document.getElementById('mlRiskMeter');
  const riskVerdict = document.getElementById('mlRiskVerdict');
  const riskConfidence = document.getElementById('mlRiskConfidence');

  function calculateRisk() {
    if (!loanSlider || !incomeSlider || !creditSlider || !dtiSlider) return;

    const loan = parseFloat(loanSlider.value);
    const income = parseFloat(incomeSlider.value);
    const score = parseFloat(creditSlider.value);
    const dti = parseFloat(dtiSlider.value);

    if (loanVal) loanVal.textContent = `$${loan.toLocaleString()}`;
    if (incomeVal) incomeVal.textContent = `$${income.toLocaleString()}`;
    if (creditVal) creditVal.textContent = `${score}`;
    if (dtiVal) dtiVal.textContent = `${dti}%`;

    // Mathematical logistic scoring simulation based on XGBoost feature weights
    const normLoanIncome = (loan / Math.max(income, 10000)) * 20;
    const normCredit = (850 - score) / 550 * 50;
    const normDti = (dti / 60) * 30;

    let defaultProbability = (normLoanIncome + normCredit + normDti) / 100;
    defaultProbability = Math.max(0.04, Math.min(0.96, defaultProbability));
    const defaultPercentage = Math.round(defaultProbability * 100);

    if (riskMeter) {
      riskMeter.style.width = `${defaultPercentage}%`;
      if (defaultPercentage < 25) {
        riskMeter.style.backgroundColor = '#6fe0a6';
      } else if (defaultPercentage < 55) {
        riskMeter.style.backgroundColor = '#ffb224';
      } else {
        riskMeter.style.backgroundColor = '#ff7a5c';
      }
    }

    if (riskVerdict) {
      if (defaultPercentage < 25) {
        riskVerdict.innerHTML = `<span class="text-emerald-400 font-bold">LOW HEURISTIC SCORE</span>`;
      } else if (defaultPercentage < 55) {
        riskVerdict.innerHTML = `<span class="text-amber-400 font-bold">MODERATE HEURISTIC SCORE</span>`;
      } else {
        riskVerdict.innerHTML = `<span class="text-red-400 font-bold">HIGH HEURISTIC SCORE</span>`;
      }
    }

    if (riskConfidence) {
      riskConfidence.textContent = `Illustrative risk score: ${defaultPercentage}/100 · Not a calibrated probability or lending decision`;
    }
  }

  [loanSlider, incomeSlider, creditSlider, dtiSlider].forEach(slider => {
    if (slider) slider.addEventListener('input', calculateRisk);
  });
  calculateRisk();

  // 10. REAL INTERACTIVE AI LAB: Prompt Playground / AI Engine Simulator
  const promptInput = document.getElementById('aiLabPromptInput');
  const runPromptBtn = document.getElementById('aiLabRunPromptBtn');
  const promptOutput = document.getElementById('aiLabPromptOutput');
  const presetChips = document.querySelectorAll('.prompt-preset-chip');
  const tokenCountEl = document.getElementById('aiLabTokenCount');
  const latencyEl = document.getElementById('aiLabLatency');

  const presetResponses = {
    'agent-architect': {
      prompt: 'Design a resilient multi-agent architecture for enterprise customer logistics and invoice reconciliation.',
      response: `[ARCHITECTURE BLUEPRINT: DUAL-AGENT RAG TOPOLOGY]
------------------------------------------------------------
1. INGESTION AGENT:
   - Polling: AWS S3 bucket / Webhook listener for incoming PDF invoices.
   - Processing: OCR via PyMuPDF + layout-aware tokenization.
   - Guardrail: PII and PCI-DSS redaction pipeline prior to vectorization.

2. VECTOR RETRIEVAL (FAISS / PGVECTOR):
   - Embedding: text-embedding-3-small (1536-dim).
   - Hybrid Search: Dense cosine similarity + BM25 sparse keyword weighting.

3. REASONING & EXTRACTION AGENT (Gemini 1.5 Pro / GPT-4o):
   - Structured JSON output schema enforced by Pydantic.
   - Cross-checks line items against Supabase ERP database records.

4. AUDIT & HUMAN-IN-THE-LOOP AGENT:
   - Discrepancy threshold > $50 triggers Slack notification to finance lead.
   - Idempotency key: SHA256(invoice_hash) to prevent duplicate ledger writes.`
    },
    'security-audit': {
      prompt: 'Suggest a security review checklist for an enterprise FastAPI AI backend.',
      response: `[EXAMPLE SECURITY REVIEW CHECKLIST — NOT AN AUDIT]
------------------------------------------------------------
• Check: store API keys securely on the server and rotate them as necessary.
• Check: enforce appropriate server-side request limits.
• Check: evaluate prompt injection threats and restrict tool permissions.
• Check: document data retention and privacy settings.
• Check: restrict allowed origins to authorized frontends.`
    },
    'data-pipeline': {
      prompt: 'Design a rate-aware ingestion pipeline using authorized sources, Playwright and Celery.',
      response: `[DISTRIBUTED INGESTION ARCHITECTURE]
------------------------------------------------------------
1. SOURCE POLICY: use authorized APIs and honor access restrictions.
2. RENDERING: use browser rendering only where authorized; prefer structured APIs.
3. CONCURRENCY: 16 worker tasks orchestrated via Celery on Redis broker.
4. BACKOFF POLICY: Exponential backoff with jitter on HTTP 429/503 status codes.
5. PERSISTENCE: Bulk batch upserts (chunk size 500) into Supabase PostgreSQL.`
    }
  };

  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const key = chip.getAttribute('data-preset');
      if (presetResponses[key] && promptInput) {
        promptInput.value = presetResponses[key].prompt;
        executePromptRun(presetResponses[key].response);
      }
    });
  });

  function executePromptRun(overrideText = null) {
    if (!promptInput || !promptOutput) return;
    const query = promptInput.value.trim();
    if (!query) { promptOutput.textContent = 'Enter a prompt or select a template.'; return; }
    const started = performance.now();
    const exactPreset = Object.values(presetResponses).find(item => item.prompt === query);
    const lower = query.toLowerCase();
    const related = /security|audit|owasp|token/.test(lower) ? presetResponses['security-audit'] :
      /ingestion|scrap|pipeline|crawl/.test(lower) ? presetResponses['data-pipeline'] :
      /rag|agent|architecture|retrieval/.test(lower) ? presetResponses['agent-architect'] : null;
    const output = overrideText || exactPreset?.response || (related ? 'RELATED EXAMPLE — selected by keywords, not generated by AI\n\n' + related.response : 'No matching local template. Try an architecture, security or ingestion prompt. This demo does not call an AI model.');
    promptOutput.textContent = 'LOCAL TEMPLATE DEMO — no live LLM call\n\n' + output;
    if (tokenCountEl) tokenCountEl.textContent = query.split(/\s+/).length + ' words';
    if (latencyEl) latencyEl.textContent = (performance.now() - started).toFixed(1) + ' ms (local)';
  }

  if (runPromptBtn) {
    runPromptBtn.addEventListener('click', () => executePromptRun());
  }

  // 11. NODE-BASED AGENT PIPELINE VISUALIZER
  const pipelineSteps = document.querySelectorAll('.pipeline-step');
  const pipelineInspector = document.getElementById('pipelineInspector');

  const stepDetails = {
    '1': {
      title: '01 // MULTIMODAL INGESTION & PARSING',
      desc: 'Raw user prompts, PDFs, voice audio, or tabular data are received. Text is cleaned, sanitized against prompt injection, and normalized into UTF-8 token sequences.',
      tech: 'FastAPI · Whisper AI · PyMuPDF · Pydantic'
    },
    '2': {
      title: '02 // HIGH-DIMENSIONAL VECTOR EMBEDDINGS',
      desc: 'Input tokens are passed through dense transformer embedding models, producing 1536-dimensional coordinate vectors mapped into semantic space.',
      tech: 'text-embedding-3-small · HuggingFace MiniLM · NumPy'
    },
    '3': {
      title: '03 // HYBRID RAG VECTOR SEARCH',
      desc: 'Performs sub-millisecond approximate nearest neighbor (ANN) vector queries combined with BM25 keyword matching against enterprise knowledge bases.',
      tech: 'FAISS · PostgreSQL pgvector · Supabase · LangChain'
    },
    '4': {
      title: '04 // MULTI-AGENT LLM REASONING',
      desc: 'The orchestrated model synthesizes retrieved context, validates logical consistency, and formulates strict deterministic answers.',
      tech: 'Gemini 1.5 Flash / Pro · Llama 3.3 · Claude · Python'
    },
    '5': {
      title: '05 // GUARDRAILS & STRUCTURED DELIVERY',
      desc: 'Output is validated against schema contracts, toxicity filters, and hallucination checkers before dispatching to frontend interfaces or API callers.',
      tech: 'JSON Schema · Guardrails AI · WebSockets · Next.js'
    }
  };

  pipelineSteps.forEach(step => {
    step.addEventListener('click', () => {
      pipelineSteps.forEach(s => s.classList.remove('active'));
      step.classList.add('active');

      const stepNum = step.getAttribute('data-step');
      if (stepDetails[stepNum] && pipelineInspector) {
        pipelineInspector.innerHTML = `<p>${stepDetails[stepNum].desc}</p><p class="mute">${stepDetails[stepNum].tech}</p>`;
      }
    });
  });

  // 12. INTERACTIVE LABORATORY TERMINAL (CLI)
  const terminalInput = document.getElementById('terminalInput');
  const terminalRunBtn = document.getElementById('terminalRunBtn');
  const terminalBody = document.getElementById('terminalBody');
  const terminalQuickChips = document.querySelectorAll('.terminal-quick-chip');

  const cliResponses = {
    'help': `KRISH TRIVEDI AI LABORATORY CLI v3.0
Available commands:
  • skills                  : Display listed technical competencies
  • projects                : List primary engineering case studies
  • hpad --status           : Inspect HPAD Travel Management System deployment
  • whiteswan --status      : Inspect White Swan Holidays Render deployment
  • kisanmitra --status     : Smart India Hackathon agricultural AI status
  • loan-model --info       : XGBoost financial default prediction spec
  • clear                   : Clear terminal output`,
    'skills': `CORE ARSENAL:
  [AI / ML]   Python, PyTorch, Scikit-learn, LangChain, RAG, OpenAI API, Gemini Flash
  [BACKEND]   FastAPI, Node.js, Express, PostgreSQL, Supabase, REST APIs
  [FRONTEND]  JavaScript (ES6+), React 19, Next.js 15, Tailwind CSS, HTML5/CSS3
  [SYSTEMS]   Linux/Unix, Git, Render Cloud, Microsoft 365, Sophos Firewalls, AWS CCP`,
    'projects': `FLAGSHIP REPOSITORIES & DEPLOYMENTS:
  1. KisanMitra          - Multilingual Agricultural AI Advisory (SIH 2025 Finalist)
  2. HPAD Travel System  - Enterprise Logistics Engine (Next.js 15 + Supabase)
  3. White Swan Holidays - Luxury Tour Booking Platform (React + Express + Render)
  4. Loan Default ML     - Credit Risk ML Project (XGBoost + Streamlit)
  5. AI Psychology Bot   - Empathic Mental Wellness Companion (FastAPI + LangChain)
  6. Web Scraper Cluster - Data Ingestion (Playwright/Scrapy)
  7. SmartFin AI        - Finance and Office Automation`,
    'hpad --status': `SYSTEM: HPAD Travel Management System
Status: Deployment reference (not a live health check)
Host: Render Cloud (Singapore Region)
Database: Supabase PostgreSQL (Row-Level Security Enabled)
Frontend: Next.js 15 / React 19
URL: https://hpad-travel-jyxx.onrender.com/`,
    'whiteswan --status': `SYSTEM: White Swan Holidays Digital Portal
Status: Deployment reference (not a live health check)
Host: Render Cloud Web Service
Stack: React + Node.js + Express + WhatsApp API
URL: https://whiteswanholidays.onrender.com/`,
    'kisanmitra --status': `SYSTEM: KisanMitra AI Krishi Officer
Award: Smart India Hackathon (SIH 2025) Finalist
Capabilities: Voice conversational AI (Hindi/Gujarati/English), Crop Leaf CV Diagnostic
Status: Project reference (no live model test)`,
    'loan-model --info': `MODEL: Loan Default Risk Classifier
Framework: XGBoost + Scikit-Learn Ensemble
Metrics: See model evaluation documentation; not measured by this demo
Input Features: 24 financial covariates, automated SMOTE balancing`
  };

  function executeCliCommand(cmd) {
    if (!terminalBody) return;
    const cleanCmd = cmd.trim();
    if (!cleanCmd) return;

    const cmdRow = document.createElement('div');
    cmdRow.className = 'acc';
    cmdRow.textContent = `krish@ai-lab:~$ ${cleanCmd}`;
    terminalBody.appendChild(cmdRow);

    if (cleanCmd.toLowerCase() === 'clear') {
      terminalBody.innerHTML = `<div class="mute">Krish Trivedi AI Lab Terminal initialized. Type 'help' to inspect laboratory commands.</div>`;
      if (terminalInput) terminalInput.value = '';
      return;
    }

    let response = "Command not recognized. Type 'help' to view available system tools.";
    for (const [key, val] of Object.entries(cliResponses)) {
      if (cleanCmd.toLowerCase().startsWith(key.toLowerCase())) {
        response = val;
        break;
      }
    }

    const respRow = document.createElement('pre');
    respRow.className = '';
    respRow.textContent = response;
    terminalBody.appendChild(respRow);

    terminalBody.scrollTop = terminalBody.scrollHeight;
    if (terminalInput) terminalInput.value = '';
  }

  if (terminalRunBtn && terminalInput) {
    terminalRunBtn.addEventListener('click', () => executeCliCommand(terminalInput.value));
    terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') executeCliCommand(terminalInput.value);
    });
  }

  terminalQuickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      if (cmd && terminalInput) {
        terminalInput.value = cmd;
        executeCliCommand(cmd);
      }
    });
  });
})();
