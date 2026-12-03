// ---------- Data ----------

const DOMAINS = [
  { name: "Domain 1: Fundamentals of AI and ML", weight: 20, topics: [
    "AI vs ML vs deep learning vs generative AI",
    "Supervised, unsupervised and reinforcement learning",
    "Data types: labeled/unlabeled, structured/unstructured, time series, tabular, image, text",
    "Inference types: batch vs real-time",
    "Practical use cases, and when AI/ML is NOT the right fit",
    "ML lifecycle: data collection, EDA, preprocessing, feature engineering, training, tuning, evaluation, deployment, monitoring",
    "MLOps concepts: experimentation, repeatability, monitoring, retraining",
    "Model metrics (accuracy, F1, AUC) and business metrics (cost, ROI, user feedback)",
  ]},
  { name: "Domain 2: Fundamentals of Generative AI", weight: 24, topics: [
    "Tokens, chunking, embeddings, vectors, prompt engineering",
    "Transformers, LLMs, foundation models, multimodal and diffusion models",
    "Generative AI use cases (summarization, chatbots, code generation, image generation, search)",
    "Foundation model lifecycle",
    "Advantages (adaptability, speed) and limitations (hallucinations, interpretability, nondeterminism)",
    "Choosing a model: cost, latency, accuracy, modality, compliance",
    "AWS generative AI infrastructure: Bedrock, SageMaker JumpStart, PartyRock, Amazon Q",
    "Cost tradeoffs: on-demand vs provisioned throughput, token-based pricing",
  ]},
  { name: "Domain 3: Applications of Foundation Models", weight: 28, topics: [
    "Model selection criteria (size, modality, latency, context window, customization, cost)",
    "Inference parameters: temperature, top-p, top-k, max length, stop sequences",
    "RAG and vector stores on AWS (OpenSearch, Aurora/RDS pgvector, Neptune, DocumentDB, MemoryDB)",
    "Bedrock Knowledge Bases and Agents",
    "Prompt engineering: zero-shot, few-shot, chain-of-thought, templates, negative prompts",
    "Prompt risks: injection, jailbreaking, leaking, poisoning",
    "Customization: fine-tuning, continued pre-training, domain adaptation, transfer learning",
    "Data prep for fine-tuning: curation, labeling, governance, size, RLHF",
    "Evaluation: human evaluation, benchmark datasets, ROUGE, BLEU, BERTScore, Bedrock model evaluation",
  ]},
  { name: "Domain 4: Guidelines for Responsible AI", weight: 14, topics: [
    "Responsible AI features: bias, fairness, inclusivity, robustness, safety, veracity",
    "Tools: Bedrock Guardrails, SageMaker Clarify, Model Monitor, A2I",
    "Legal risks: IP infringement, biased outputs, loss of customer trust, hallucinations",
    "Dataset characteristics: inclusivity, diversity, balance, curated sources",
    "Effects of bias and variance (overfitting, underfitting, demographic disparities)",
    "Transparent vs explainable models, and the tradeoffs between them",
    "SageMaker Model Cards, open-source models, data licensing",
    "Human-centered design for explainable AI",
  ]},
  { name: "Domain 5: Security, Compliance, and Governance for AI Solutions", weight: 14, topics: [
    "Securing AI systems: IAM roles/policies, encryption (KMS), Macie, PrivateLink, shared responsibility model",
    "Source citation and data lineage (data cataloging, Model Cards)",
    "Secure data engineering: data quality, privacy-enhancing technologies, access control",
    "Security and privacy for AI: threat detection, vulnerability management, prompt injection",
    "Regulatory standards: ISO, SOC, algorithm accountability laws",
    "Governance services: Config, Inspector, Audit Manager, Artifact, CloudTrail, Trusted Advisor",
    "Data governance: lifecycle, logging, residency, retention, monitoring",
    "Governance protocols: policies, review cadence, Generative AI Security Scoping Matrix",
  ]},
];

const SERVICES = [
  ["Generative AI"],
  ["Amazon Bedrock", "Fully managed API access to foundation models (Anthropic, Meta, Mistral, Amazon Nova, etc.)", "Build gen AI apps without managing infrastructure"],
  ["Bedrock Knowledge Bases", "Managed RAG: ingests your data, embeds it and stores it in a vector store", "Answer questions over company documents"],
  ["Bedrock Agents", "Multi-step task orchestration that calls APIs/Lambda functions", "Gen AI that takes actions"],
  ["Bedrock Guardrails", "Content filters, denied topics, PII redaction, contextual grounding checks", "Block harmful output or PII"],
  ["Bedrock Model Evaluation", "Automatic or human evaluation of FMs", "Compare models for a use case"],
  ["PartyRock", "No-code playground for Bedrock apps", "Experiment and learn with no AWS account setup"],
  ["Amazon Q Business", "Gen AI assistant over enterprise data sources", "Employees ask questions about internal data (note: no longer open to new customers)"],
  ["Amazon Q Developer", "AI coding assistant, plus AWS console help", "Code generation, troubleshooting AWS"],
  ["ML platform"],
  ["Amazon SageMaker AI", "Build, train and deploy custom ML models", "Full control, custom ML"],
  ["SageMaker JumpStart", "Pre-trained models and solution templates", "Quickly deploy or fine-tune open models"],
  ["SageMaker Canvas", "No-code ML for business analysts", "No-code predictions"],
  ["SageMaker Data Wrangler", "Data preparation and feature engineering", "Clean and transform data"],
  ["SageMaker Feature Store", "Store and share ML features", "Reuse features across teams"],
  ["SageMaker Ground Truth", "Data labeling with human labelers (incl. RLHF)", "Need labeled training data"],
  ["SageMaker Clarify", "Bias detection and explainability (SHAP)", "Detect bias, explain predictions"],
  ["SageMaker Model Monitor", "Detects data and model quality drift in production", "Model accuracy degrades over time"],
  ["SageMaker Model Cards", "Documents model details, intended use and risk", "Governance documentation"],
  ["SageMaker Model Registry", "Catalog and version models, approval workflow", "MLOps model versioning"],
  ["SageMaker Pipelines", "CI/CD workflows for ML", "Automate the ML lifecycle"],
  ["Amazon A2I", "Augmented AI: human review of ML predictions", "Low-confidence predictions sent to humans"],
  ["Pre-trained AI services"],
  ["Amazon Comprehend", "NLP: sentiment, entities, key phrases, PII detection", "Analyze text"],
  ["Amazon Rekognition", "Image and video analysis: objects, faces, content moderation", "Analyze images/video"],
  ["Amazon Textract", "Extract text, forms and tables from documents", "Scanned documents, invoices"],
  ["Amazon Transcribe", "Speech to text", "Call transcripts, subtitles"],
  ["Amazon Polly", "Text to speech", "Generate lifelike voice"],
  ["Amazon Translate", "Language translation", "Translate text"],
  ["Amazon Lex", "Conversational chatbots (voice and text)", "Build a chatbot (same tech as Alexa)"],
  ["Amazon Kendra", "Intelligent enterprise search", "Natural language document search"],
  ["Amazon Personalize", "Real-time recommendations", "\"Customers also bought…\""],
  ["Amazon Fraud Detector", "Detects online fraud", "Fake accounts, payment fraud"],
  ["Comprehend Medical / Transcribe Medical", "Healthcare-specific NLP and speech", "Medical text or dictation"],
  ["Security and governance"],
  ["AWS IAM", "Identities, roles, least-privilege policies", "Who can access the model/data"],
  ["AWS KMS", "Encryption key management", "Encrypt data at rest"],
  ["AWS PrivateLink", "Private connectivity to AWS services", "Keep traffic off the public internet"],
  ["Amazon Macie", "Discovers PII/sensitive data in S3", "Find PII before training"],
  ["AWS CloudTrail", "Logs API calls", "Who did what, when (auditing)"],
  ["AWS Config", "Tracks resource configuration and compliance", "Configuration history and rules"],
  ["AWS Audit Manager", "Continuously collects audit evidence", "Prepare for audits"],
  ["AWS Artifact", "On-demand AWS compliance reports (SOC, ISO)", "Download compliance reports"],
  ["Amazon Inspector", "Automated vulnerability scanning", "Find software vulnerabilities"],
  ["AWS Trusted Advisor", "Best-practice checks (cost, security, limits)", "Recommendations"],
];

// ---------- Storage helpers ----------

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === "class" ? (n.className = v) : n.setAttribute(k, v);
  for (const kid of kids) n.append(kid);
  return n;
};

// ---------- Domains checklist ----------

const done = load("aif-topics", {});
const total = DOMAINS.reduce((s, d) => s + d.topics.length, 0);

function updateProgress() {
  const n = Object.values(done).filter(Boolean).length;
  document.getElementById("progress-bar").style.width = `${(n / total) * 100}%`;
  document.getElementById("progress-text").textContent = `${n} of ${total} topics studied`;
}

const domainList = document.getElementById("domain-list");
DOMAINS.forEach((d, di) => {
  const ul = el("ul");
  d.topics.forEach((t, ti) => {
    const id = `${di}-${ti}`;
    const cb = el("input", { type: "checkbox" });
    cb.checked = !!done[id];
    cb.addEventListener("change", () => { done[id] = cb.checked; save("aif-topics", done); updateProgress(); });
    ul.append(el("li", {}, el("label", {}, cb, el("span", {}, t))));
  });
  domainList.append(el("details", { class: "domain" },
    el("summary", {}, el("span", {}, d.name), el("span", { class: "w" }, `${d.weight}%`)), ul));
});
updateProgress();

// ---------- Services table ----------

const svcBody = document.getElementById("svc-body");
function renderServices(filter = "") {
  const f = filter.trim().toLowerCase();
  svcBody.replaceChildren();
  let pendingGroup = null;
  for (const row of SERVICES) {
    if (row.length === 1) { pendingGroup = row[0]; continue; }
    if (f && !row.join(" ").toLowerCase().includes(f)) continue;
    if (pendingGroup) {
      svcBody.append(el("tr", { class: "group" }, el("td", { colspan: "3" }, pendingGroup)));
      pendingGroup = null;
    }
    svcBody.append(el("tr", {}, ...row.map(c => el("td", {}, c))));
  }
}
document.getElementById("svc-filter").addEventListener("input", e => renderServices(e.target.value));
renderServices();

