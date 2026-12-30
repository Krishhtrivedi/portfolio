"""Builds every page of krishtrivedi.in from the content below.

    python tools/site/build.py

Each page is written twice, as name.html and name/index.html, so old and new links both work.
No dependencies beyond Python 3.
"""
import datetime, hashlib, html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
SITE = "https://krishtrivedi.in/"
MAIL, TEL, WA = "krish.trivedi28@gmail.com", "+91 8849213790", "https://wa.me/918849213790"
GH, LI = "https://github.com/Krishhtrivedi", "https://www.linkedin.com/in/krish-trivedi-149915283"
SMARTFIN, HPADT, SWAN = "https://smartfin-ai-kg6b.onrender.com", "https://hpad-travel-jyxx.onrender.com/", "https://whiteswanholidays.onrender.com/"
PDF = "Krish-Trivedi-Resume.pdf"
VER = hashlib.sha1(b"".join((ROOT / "kt" / f).read_bytes() for f in ("kt.css", "kt.js"))).hexdigest()[:8]

LOGO_D = re.search(r'<path[^>]*? d="([^"]+)"', (ROOT / "favicon.svg").read_text(encoding="utf-8")).group(1)
LOGO = f'<svg viewBox="0 0 322 168" aria-hidden="true"><path fill="var(--ink)" d="{LOGO_D}"/><path fill="var(--acc)" d="M218 34h27v133h-27z"/></svg>'

SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><g class="sun"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g><path class="moon" stroke-linejoin="round" d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z"/></svg>'
WAICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>'

NAV = [("projects.html", "Work"), ("about.html", "About"), ("experience.html", "Experience"), ("skills.html", "Skills"), ("ai-lab.html", "AI Lab"), ("contact.html", "Contact")]
MORE = [("updates.html", "Updates"), ("education.html", "Education"), ("services.html", "Services"), ("resume.html", "Resume"), ("recruiter.html", "For recruiters"), ("brand-showcase.html", "Brand identity")]

e = lambda s: html.escape(s, quote=True)
ext = lambda u, t, c="btn": f'<a class="{c}" href="{u}" target="_blank" rel="noopener">{t}</a>'
tags = lambda xs: '<ul class="tags" data-chips>' + "".join(f"<li>{e(x)}</li>" for x in xs) + "</ul>"
pts = lambda xs: '<ul class="pts">' + "".join(f"<li><b>{e(a)}:</b> {e(b)}</li>" if a else f"<li>{e(b)}</li>" for a, b in xs) + "</ul>"
facts = lambda xs: '<dl class="facts">' + "".join(f"<div><dt>{e(a)}</dt><dd>{b}</dd></div>" for a, b in xs) + "</dl>"

# Contact form: paste the free access key from web3forms.com into tools/site/form-key.txt.
# The key is public by design. Without it the form prepares an email draft instead of sending.
_k = ROOT / "tools/site/form-key.txt"
FORM_KEY = _k.read_text(encoding="utf-8-sig").strip() if _k.exists() else ""

# Languages: copy lang/strings.json to lang/hi.json or lang/gu.json and fill in the values.
# Each complete file adds a translated homepage at /hi/ or /gu/ and shows the switcher.
LANGDIR = ROOT / "tools/site/lang"
NAMES = {"en": "English", "hi": "\u0939\u093f\u0928\u094d\u0926\u0940", "gu": "\u0a97\u0ac1\u0a9c\u0ab0\u0abe\u0aa4\u0ac0"}
LANGS = {k: json.loads((LANGDIR / f"{k}.json").read_text(encoding="utf-8-sig")) for k in ("hi", "gu") if (LANGDIR / f"{k}.json").exists()}
CUR, WORDS, USED = "en", {}, {}
def tr(s):
    if CUR == "en": USED[s] = ""
    return WORDS.get(s) or s

GIT = json.loads((ROOT / "kt/github.json").read_text(encoding="utf-8"))

# ---------------------------------------------------------------- content
P = {
 "smartfin-ai": dict(
  name="SmartFin AI", full="SmartFin AI – Finance & Office Automation", kind="Finance automation", img="smartfin-match", w=1440, h=900, url=None, live=SMARTFIN, livet="Open the app", cap="Illustration with sample data", c=("#332b3a", "#1e1922"),
  alt="Illustration of GST matching in SmartFin AI with sample data: three entries matched, three for a person to review",
  short="GST and bank reconciliation, ledger automation and spreadsheet processing for accounting teams.",
  tags=["FastAPI", "React 18", "TypeScript", "PostgreSQL", "Tailwind CSS", "Docker"],
  title="SmartFin AI — Enterprise Finance & Office Automation System | Krish Trivedi",
  desc="Enterprise finance automation SaaS by Krish Trivedi: 2-way GST reconciliation, statutory TDS/TCS threshold audits, bank statement ETL, and AI copilot.",
  problem="MSMEs struggle with severe owner-dependency and manual friction in 2-way GSTR-2B reconciliation, Input Tax Credit (ITC) tracking under Section 16(2)(aa), Section 194C/J TDS threshold auditing, and Bank Reconciliation Statements.",
  solution="Designed and deployed an enterprise automation SaaS built to Vichar Vimarsh's architectural systems design. Automates GST invoice matching (with ₹1 tolerance), automated bank BRS tolerance checks, vendor/customer aging ledgers, Excel cleaning pipelines, and a grounded AI copilot.",
  mine="Architected the entire full-stack system: FastAPI backend with 12 REST API modules, 17+ SQLAlchemy models, 5 algorithmic reconciliation engines, single-service multi-stage Docker deployment on Render, and React 18 dashboard."),
 "kisanmitra": dict(
  name="KisanMitra", full="KisanMitra – AI Krishi Officer", kind="Smart India Hackathon 2025 finalist", img="kisanmitra", w=1440, h=900, url=None, live=None, livet=None, cap="Interface mockup with sample content", c=("#3b2d31", "#211a1d"),
  alt="Mockup of KisanMitra on two phones: photographing a crop leaf, and a sample conversation about leaf blight",
  short="A voice and vision assistant that helps farmers understand crop disease in Hindi, Gujarati or English.",
  tags=["Python", "FastAPI", "Gemini Vision", "Whisper AI", "LangChain"],
  title="KisanMitra AI Krishi Officer — Case Study | Krish Trivedi",
  desc="Multilingual AI agronomy assistant for crop guidance in Hindi and Gujarati via Gemini Vision — Smart India Hackathon 2025 finalist.",
  problem="Many agricultural workers lack immediate, dialect-appropriate agronomic diagnostics, leading to preventable crop blight losses and reliance on misinformed pesticide applications.",
  solution="Engineered an end-to-end voice and vision platform where farmers photograph infected leaves and receive automated, multimodal pathology diagnostics in Hindi, Gujarati, or English.",
  mine="Designed the FastAPI inference microservice, orchestrated Gemini 1.5 Flash Vision for leaf pathology segmentation, and integrated Whisper AI audio pipelines with Twilio Voice for phone accessibility."),
 "hpad-travel": dict(
  name="HPAD Travel", full="HPAD Travel Management System", kind="Corporate travel workflow", img="hpad-approvals", w=1440, h=900, url=None, live=HPADT, livet="Open sign-in page", cap="Illustration with sample data", c=("#3a3140", "#211b26"),
  alt="Illustration of travel requests in HPAD Travel with sample data: a flight request open, with Reject and Approve buttons",
  short="One portal for flight and site-visit requests, approvals and reports at Hiren Patel Architect.",
  tags=["Next.js 15", "React 19", "TypeScript", "Supabase", "PostgreSQL", "Render"],
  title="HPAD Travel Management System — Case Study | Krish Trivedi",
  desc="Enterprise travel request and approval platform engineered for Hiren Patel Architect with Next.js 15, React 19, Supabase RLS, and Render.",
  problem="Hiren Patel Architect needed a centralized platform for flight and site-visit requests, approvals and reporting.",
  solution="Built a role-based portal for Employees, Admins and Super Admins, with approvals, notifications, travel history and reports.",
  mine="Architected Next.js 15 App Router frontend with React 19 server components, configured Supabase PostgreSQL with strict Row-Level Security policies, and deployed the continuous production pipeline on Render."),
 "white-swan": dict(
  name="White Swan Holidays", full="White Swan Holidays Digital Platform", kind="Travel website", img="whiteswan", w=1440, h=740, url="whiteswanholidays.onrender.com", live=SWAN, livet="Visit the website", cap="Live website, homepage", c=("#352b38", "#1f1923"),
  alt="White Swan Holidays homepage: Craft Your Sunlit Journey, Anywhere in the World",
  short="Trip discovery, inquiries and quotations for a travel agency, with WhatsApp routing to consultants.",
  tags=["JavaScript", "Node.js", "Express", "CSS", "Render"],
  title="White Swan Holidays — Case Study | Krish Trivedi",
  desc="Responsive travel website and customer inquiry workflows for White Swan Holidays, built with HTML, CSS, JavaScript, Node.js and Express.",
  problem="A premier luxury tour consultancy needed to modernize its digital footprint, streamline customer quotation inquiries, and cut manual itinerary drafting overhead.",
  solution="Designed and deployed a responsive multi-page booking and itinerary catalog featuring custom quote generation, automated WhatsApp business redirection, and Render cloud hosting.",
  mine="Directed the full development lifecycle, integrated automated lead ingestion pipelines, optimized SEO meta tags for high-intent travel keywords, and managed cloud deployment and monitoring."),
}
OTHER = [
 dict(id="loan-default", name="Loan Default Prediction", kind="Machine learning", tags=["Python", "Scikit-learn", "XGBoost", "Pandas", "Streamlit"], link=(GH, "GitHub profile"),
  problem="Financial institutions face non-performing asset (NPA) losses due to linear credit risk formulas that fail to capture non-linear interactions across borrower debt ratios and income stability.",
  solution="Developed an end-to-end Python machine learning pipeline implementing automated SMOTE balancing, stratified k-fold cross-validation, and an ensemble of XGBoost and LightGBM models.",
  mine="Cleaned and transformed raw financial covariates, performed SHAP explainability analysis to interpret risk attribution weights, and wrapped the model in a Streamlit prediction dashboard."),
 dict(id="psychology", name="AI Psychology and Wellness Companion", kind="Generative AI", tags=["FastAPI", "LangChain", "FAISS", "Llama 3", "Python"], link=("ai-lab.html", "View architecture"),
  problem="Access to affordable, immediate mental health coping mechanisms is severely limited, while conventional generic LLMs frequently hallucinate or fail crisis sensitivity protocols.",
  solution="Architected a privacy-first conversational companion grounded in Cognitive Behavioral Therapy (CBT) literature indexed via FAISS vector search, paired with strict crisis escalation guardrails.",
  mine="Implemented FastAPI asynchronous endpoints, structured memory buffer management in LangChain, and configured heuristic emergency sentiment triage detection."),
 dict(id="web-scraping", name="Web Scraping and Ingestion Cluster", kind="Data automation", tags=["Python", "Playwright", "Scrapy", "PostgreSQL", "Pandas"], link=(GH, "GitHub profile"),
  problem="Aggregating market intelligence across dynamic JavaScript-rendered platforms runs into rate limits and corrupt schema variations.",
  solution="Engineered an autonomous crawler cluster with rate-aware crawling, browser rendering and automatic schema normalization.",
  mine="Built custom Scrapy spider pipelines, integrated Playwright for JavaScript execution, automated exponential backoff retry logic, and built relational SQL export scripts."),
]
CASE = {
 "smartfin-ai": dict(lead="Enterprise-grade finance automation architecture designed for Vichar Vimarsh. Automating 2-way GST reconciliation, TDS/TCS statutory thresholds, Bank BRS statements, Excel ETL pipelines, and ledger-grounded AI copilot.",
  glance=[("Problem", "Accounting teams need to cross-check GST and bank records across spreadsheets and accounting systems."), ("My role", "I built GST and bank reconciliation workflows and the spreadsheet-processing pipeline."), ("What I built", "FastAPI and PostgreSQL normalize incoming records and flag mismatches for review."), ("Outcome", "The workflow separates matched records from exceptions, giving staff a review queue.")],
  facts=[("Client / partner", "Vichar Vimarsh"), ("Primary stack", "FastAPI, React 18, PostgreSQL"), ("Deployment", "Render, Docker"), ("Application", ext(SMARTFIN, "Live on Render", "txt"))],
  secs=[("The operational challenge", "<p>Micro, Small, and Medium Enterprises (MSMEs) consistently face major friction in manual accounting workflows. Chartered Accountants and internal finance teams spend hundreds of hours manually cross-referencing Purchase Registers with GSTR-2B portal data, calculating section-specific TDS liabilities (194C, 194J, 194I, 194Q), matching complex bank statements, and reconciling Excel spreadsheets across multiple departments.</p><p>Manual errors lead to unclaimed Input Tax Credit (ITC), interest penalties under GST Section 16(2)(aa), late-deposit fines under Income Tax Section 201(1A), and severe owner dependence for routine approvals.</p>"),
   ("Architecture and engineering", "<p>To resolve these pain points, SmartFin AI was engineered as an automated, multi-engine SaaS platform operating on structured systems by design.</p><br>" + pts([("GST 2-way reconciliation", "Normalizes invoice numbers, matches vendor GSTINs, applies configurable ₹1 tax rounding tolerance, and flags missing ITC, duplicate vouchers, and tax mismatches."), ("Bank reconciliation (BRS)", "Parses bank feeds and accounting ledgers with reference ID matching, configurable ±4 day date tolerance, and automated categorization of bank fees and sweep interest."), ("TDS/TCS 26Q compliance", "Maintains verified rates for Sections 194C (contractors), 194J (professional fees), 194I (rent), and 194Q (purchase of goods), automatically flagging shortfalls and late deposits."), ("Excel ETL and AI copilot", "Cleans, normalizes, and compares Excel workbooks via Pandas & OpenPyXL. Includes a grounded AI copilot that queries live ledger records with verified source citations.")])),
   ("Technical specifications", pts([("Backend API", "Python 3.9, FastAPI REST framework, SQLAlchemy 2.0 ORM, Pydantic V2"), ("Frontend UI", "React 18, TypeScript, Tailwind CSS, Recharts, Lucide Icons, Vite"), ("Database and security", "PostgreSQL 18 on Render, SQLite locally, direct bcrypt hashing, JWT authentication, RBAC (4 roles), immutable audit logging"), ("Deployment", "Multi-stage Docker container (Node.js 20 build stage + Python 3.9 runtime), single-service static SPA serving, Render Blueprint automation")])),
   ("Evidence and scope", "<p>The source repository is not public. No measured business savings are claimed. The live demo may take a minute to wake up on first load.</p>")]),
 "kisanmitra": dict(lead="Autonomous multilingual voice assistant and computer vision plant leaf pathology diagnostic platform engineered for Indian farmers.",
  glance=[("Problem", "Farmers need crop guidance through accessible local-language text, voice and images."), ("My role", "I built the FastAPI request pipeline and integrated vision, speech transcription and retrieval."), ("What I built", "The assistant handles crop images and voice queries alongside localized agronomy material."), ("Outcome", "The project reached the Smart India Hackathon 2025 finals.")],
  facts=[("Role", "Lead AI & Backend Architect"), ("Recognition", "SIH 2025 finalist"), ("Primary stack", "FastAPI, Gemini Vision, Whisper"), ("Languages", "Hindi, Gujarati, English")],
  secs=[("Problem statement", None), ("The engineering solution", None), ("My technical contributions", None), ("Technology stack", tags(["Python 3.11", "FastAPI", "Gemini 1.5 Flash Vision", "Whisper AI", "LangChain", "FAISS", "Twilio Voice API"])),
   ("Evidence and scope", "<p>Smart India Hackathon 2025 finalist is listed in my resume. No public code repository or official verification link is supplied here. The picture on this page is a mockup, not a photograph of the running app.</p>")]),
 "hpad-travel": dict(lead="Enterprise travel request and approval platform engineered for Hiren Patel Architect (HPAD).",
  glance=[("Problem", "Travel and site visits needed a shared request and approval workflow."), ("My role", "I built the Next.js interface, Supabase data model, approval workflows and reports."), ("What I built", "Team members submit requests and authorized staff review them with role-based access."), ("Outcome", "The portal brings request status, approval history and reports together.")],
  facts=[("Client", "Hiren Patel Architect (HPAD)"), ("Frontend", "Next.js 15 & React 19"), ("Database", "Supabase PostgreSQL RLS"), ("Application", ext(HPADT, "Live on Render", "txt"))],
  secs=[("Problem statement", None), ("The engineering solution", None), ("My technical contributions", None), ("Technology stack", tags(["Next.js 15", "React 19", "Supabase", "PostgreSQL", "Row-Level Security", "Tailwind CSS", "Render Cloud"])),
   ("Evidence and scope", "<p>Repository documents database-level access policies, approval history and reporting. Live employee data and private dashboards are not shared.</p><p>" + ext(GH + "/hpad-travel/blob/main/package.json", "Repository dependency manifest", "txt") + "</p>")]),
 "white-swan": dict(lead="Responsive commercial booking engine, itinerary catalog, and automated customer lead generation pipeline deployed on Render.",
  glance=[("Problem", "Travel clients needed an easier way to browse packages and send inquiries."), ("My role", "I built the responsive site, Express inquiry endpoints and deployment setup."), ("What I built", "The site organizes destinations and routes customer inquiries to the team."), ("Outcome", "Visitors can browse trips and start an inquiry from the same site.")],
  facts=[("Client", "White Swan Holidays"), ("Architecture", "JavaScript + Node.js + Express"), ("Cloud", "Render Cloud Platform"), ("Website", ext(SWAN, "Live on Render", "txt"))],
  secs=[("Problem statement", None), ("The engineering solution", None), ("My technical contributions", None), ("Technology stack", tags(["JavaScript", "Node.js", "Express", "CSS", "WhatsApp API", "Render Cloud"])),
   ("Evidence and scope", "<p>The public repository documents the quote calculator, Java pricing module and Node.js deployment. No booking conversion or speed improvement is claimed.</p>")]),
}
JOBS = [
 dict(org="Hiren Patel Architect (HPAD)", role="AI – Account Executive", when="Dec 2026 – Present", place="Ahmedabad, India", tag="Current role", logo=("img/projects/hpad-logo-white.png", 565, 263, "HPAD logo", "job-logo"),
  intro="AI solutions and account-facing technical work at Hiren Patel Architect (HPAD).",
  pts=[("AI solutions", "Working on AI solutions within the studio."), ("Account-facing work", "Handling the technical side of account-facing work."), ("Platform background", "Built the HPAD Travel Management System, the role-based portal for travel requests, approvals, notifications and reports."), ("What I bring", "Experience across AI applications, business process automation, full-stack development and enterprise IT infrastructure.")],
  facts=[("Company", "Hiren Patel Architect (HPAD)"), ("Position", "AI – Account Executive"), ("Started", "December 2026"), ("Related project", '<a class="txt" href="{r}projects/hpad-travel.html">HPAD Travel Management System</a>')]),
 dict(org="White Swan Holidays", role="Technology, Business Development & Operations", when="Aug 2025 – Dec 2026", place="Ahmedabad, India", tag="Travel platform", logo=("kt/img/whiteswan-logo.webp", 520, 235, "White Swan Holidays logo", "wlogo"), intro="",
  pts=[("Website management", "Directed architecture and maintenance of customer booking portals hosted on Render, supporting uptime monitoring and mobile responsiveness."), ("Technology operations", "Supervised end-to-end digital infrastructure, domain registries, and DNS routing."), ("Digital workflows and CRM", "Architected automated WhatsApp Business lead routing pipelines that instantly funnel client vacation inquiries to tour consultants."), ("Business development", "Spearheaded strategic partner acquisition and localized digital marketing initiatives to scale monthly traveler conversions."), ("Operational management", "Managed customer booking records, itinerary generation pipelines, and multi-currency billing reconciliations.")],
  facts=[("Frontend", "React, Tailwind CSS"), ("Backend", "Node.js, Express"), ("Hosting", "Render Cloud Web Services"), ("Automation", "WhatsApp Business API"), ("Live portal", ext(SWAN, "whiteswanholidays.onrender.com", "txt"))]),
 dict(org="Helion Enterprise", role="Founder & Managing Director", when="Dec 2024 – Present", place="Ahmedabad, India", tag="Venture founder", logo=None, intro="",
  pts=[("Enterprise operations", "Direct consumer technology procurement, inventory turnover management, and multichannel client sales."), ("Financial and tax automation", "Implemented digital accounting workflows for GST invoicing, B2B wholesale reconciliations, and cash-flow tracking."), ("Technology infrastructure", "Configured local POS systems, inventory management databases, and cloud-backed data retention.")],
  facts=[("Category", "Electronics Retail & Services"), ("Operations", "Supply Chain & Inventory"), ("Compliance", "GST & Statutory Accounting"), ("Location", "Ahmedabad, Gujarat, India")]),
 dict(org="Arterius Solutions", role="Technical Engineer", when="May 2025 – Aug 2025", place="Ahmedabad, India", tag="IT infrastructure", logo=None, intro="",
  pts=[("Client website support", "Managed domain registrations, DNS records (A, CNAME, MX, TXT), and SSL certificate installations."), ("Firewall configuration", "Administered Sophos enterprise perimeter firewalls, NAT routing rules, intrusion prevention filters, and IP whitelisting."), ("Microsoft 365 and Outlook administration", "Handled tenant configuration, Exchange mail flow security rules, shared mailbox access policies, and license lifecycle governance."), ("IT infrastructure and networking", "Configured VLANs, DHCP/DNS servers, managed enterprise Wi-Fi controllers, and solved localized LAN latency issues."), ("Patch management and governance", "Automated OS and software vulnerability patching cycles across heterogeneous Windows and Linux workstation fleets.")],
  facts=[("Perimeter security", "Sophos XGS Firewalls"), ("Identity", "Active Directory / Microsoft Entra ID"), ("Productivity", "Microsoft 365 Exchange"), ("Protocols", "TCP/IP, DNS, DHCP, SSL/TLS"), ("Backup", "Automated Veeam DR")]),
]
SKILLS = [
 ("AI and data science", ["Python 3.11+ (Advanced)", "LangChain & RAG Topology", "Gemini 1.5 Flash Vision", "Scikit-learn & XGBoost", "FAISS & pgvector Search", "Whisper AI Audio Models", "Pandas & NumPy Analytics"]),
 ("Web and backend", ["Next.js 15 (App Router)", "React 19 Server Components", "FastAPI Python Asynchronous", "Node.js & Express REST", "Supabase PostgreSQL RLS", "Tailwind CSS 3 / 4", "WebSocket Real-Time Feed"]),
 ("Automation and scraping", ["Playwright Headless Cluster", "Scrapy Spider Architectures", "Selenium WebDriver", "BeautifulSoup 4 Parser", "WhatsApp Business API", "Automated ETL Normalization"]),
 ("Cloud and security", ["AWS Certified Practitioner", "Sophos Firewall Systems", "Microsoft 365 Exchange Admin", "Render Cloud Deployments", "Linux/Unix Server Governance", "DNS, SSL/TLS, CNAME Routing", "Git, GitHub Actions CI/CD"]),
]
MARQ = [["Python", "FastAPI", "Next.js", "React", "Supabase", "LangChain", "Gemini Vision", "PostgreSQL"], ["Docker", "XGBoost", "Playwright", "Node.js", "Whisper", "Sophos", "Microsoft 365", "AWS"]]
EDU = [("B.Tech in Information Technology", "JG University, Ahmedabad", "Expected graduation: 2028"), ("Diploma in Information Technology", "L.J University, Ahmedabad", "6.33 CGPA"), ("AWS Certified Cloud Practitioner", "Amazon Web Services (AWS)", "Cloud infrastructure, IAM and security fundamentals"), ("Smart India Hackathon finalist", "SIH 2025", "For KisanMitra AI Krishi Officer")]
SERVICES = [
 ("AI applications", "Custom software with AI built in. It can recognise what is in a picture, or make a prediction from your data.", ["FastAPI", "PyTorch", "Scikit-learn", "Next.js"]),
 ("Generative AI in your software", "I connect models such as Gemini, OpenAI and Claude to your system, with checks on what goes in and what comes out.", ["LangChain", "Pydantic", "Guardrails AI"]),
 ("Chatbots that know your documents", "Ask a question and get an answer drawn from your own documents, knowledge base or live tables.", ["FAISS", "pgvector", "Supabase", "Embeddings"]),
 ("Business automation", "Less typing the same data twice, fewer late follow-ups and quicker invoice handling, using WhatsApp and background jobs.", ["Celery", "Redis", "WhatsApp API", "Webhooks"]),
 ("Python back ends", "The part of an app that users never see: clean, tested Python code that can handle many requests at once.", ["Python 3.11+", "Asyncio", "Docker", "Poetry"]),
 ("Connecting systems", "I build and connect APIs so your tools can share data, with clear documentation, usage limits and error tracking.", ["OpenAPI", "Swagger", "Postman", "JWT"]),
 ("Web applications", "Fast web portals that work on phone and desktop, built with accessibility in mind.", ["Next.js 15", "React 19", "TypeScript", "Tailwind"]),
 ("IT networks and security", "Hands-on setup of Sophos firewalls, intrusion protection, DNS, and automated backup and recovery.", ["Sophos XGS", "TCP/IP", "DNS", "Veeam Backup"]),
 ("Microsoft 365", "Setting up accounts, email security rules, shared mailboxes, sign-in and permissions, and Outlook.", ["Exchange Admin Center", "Microsoft Entra ID", "Compliance"]),
]

# ---------------------------------------------------------------- pieces ({r} becomes the path back to the site root)
def pic(img, alt, w, h, sizes="(max-width:1080px) 92vw, 58vw", eager=False):
    small = 760
    return f'<img src="{{r}}kt/img/{img}.webp" srcset="{{r}}kt/img/{img}-sm.webp {small}w, {{r}}kt/img/{img}.webp {w}w" sizes="{sizes}" width="{w}" height="{h}" alt="{e(alt)}" ' + ('fetchpriority="high">' if eager else 'loading="lazy" decoding="async">')

def shot(p, eager=False):
    bar = f'<div class="chrome"><i></i><i></i><i></i><span>{p["url"]}</span></div>' if p["url"] else ""
    return f'<div class="shot">{bar}<div class="pic">{pic(p["img"], p["alt"], p["w"], p["h"], eager=eager)}</div></div>'

def pcard(k, n=9):
    p = P[k]; live = ext(p["live"], tr(p["livet"])) if p["live"] else ""
    return f'''<article class="pcard" style="--c1:{p["c"][0]};--c2:{p["c"][1]}">
<a class="media" href="{{r}}projects/{k}.html" data-view aria-label="{e(p["name"])} case study">{shot(p)}<p class="cap">{tr(p["cap"])}</p></a>
<div class="info"><p class="kind">{tr(p["kind"])}</p><h3 class="d3">{e(p["full"]).replace(" – ", "&nbsp;– ")}</h3><p>{e(tr(p["short"]))}</p>{tags(p["tags"][:n])}<p class="role"><b>{tr("My role")}</b>{e(tr(CASE[k]["glance"][1][1]))}</p>
<div class="btns"><a class="btn pri" href="{{r}}projects/{k}.html">{tr("Read the case study")}</a>{live}</div></div></article>'''

def mini(k):
    p = P[k]; live = ext(p["live"], tr(p["livet"])) if p["live"] else ""
    return f'''<article class="mini" style="--c1:{p["c"][0]};--c2:{p["c"][1]}"><a class="media" href="{{r}}projects/{k}.html" data-view aria-label="{e(p["name"])} case study">{shot(p)}</a>
<p class="kind">{tr(p["kind"])}</p><h3 class="d3">{e(p["full"])}</h3><p>{e(tr(p["short"]))}</p><div class="btns"><a class="btn pri" href="{{r}}projects/{k}.html">{tr("Read the case study")}</a>{live}</div></article>'''

def job(j, full=True, h="h3"):
    logo = ""
    if j["logo"]:
        s, w, hh, a, c = j["logo"]; logo = f'<img class="{c}" src="{{r}}{s}" width="{w}" height="{hh}" alt="{a}" loading="lazy">'
    intro = f'<p class="lead" style="margin-top:14px">{e(tr(j["intro"]))}</p>' if j["intro"] else ""
    return f'''<article class="glass spot job" data-r><div class="job-side">{logo}<p class="when">{j["when"]}</p><p class="mute">{tr(j["place"])}</p><ul class="tags"><li>{tr(j["tag"])}</li></ul></div>
<div><{h} class="d3">{e(j["role"])}</{h}><p style="margin-top:8px;font-weight:600">{e(j["org"])}</p>{intro}{pts([(tr(a), tr(x)) for a, x in j["pts"]])}{facts([(tr(a), x) for a, x in j["facts"]]) if full else ""}</div></article>'''

def skills(h="h3"):
    return '<div class="skills">' + "".join(f'<div class="glass spot" data-r><{h} class="d3">{t}</{h}>{tags(x)}</div>' for t, x in SKILLS) + "</div>"

marquee = '<div class="marq">' + "".join("<div>" + "".join(f"<span>{x}</span>" for x in row) + "</div>" for row in MARQ) + "</div>"
creds = '<ul class="creds">' + "".join(f'<li data-r><h3 class="d3">{a}</h3><p>{b}</p><p class="mute">{c}</p></li>' for a, b, c in EDU) + "</ul>"

def contact(h="h2"):
    note = "Your message goes straight to my inbox. It is delivered by Web3Forms." if FORM_KEY else "Write your message here and I\u2019ll prepare an email draft for you. Nothing is sent until you send it from your own email app."
    return f'''<section class="contact" id="contact" aria-labelledby="ct"><div class="wrap sec">
<{h} class="d1" id="ct" data-h>{tr("Let\u2019s build something intelligent.")}</{h}>
<div class="contact-grid"><div>
<p class="lead" data-r>{tr("Whether you are planning an autonomous AI application, looking to automate existing business workflows, or seeking enterprise systems consulting, let\u2019s talk.")}</p>
<div class="clist"><p data-r><a class="mail" href="mailto:{MAIL}">{MAIL}</a></p>
<div class="btns" data-r><button class="btn" type="button" data-copy="{MAIL}">{tr("Copy email")}</button>{ext(WA, "WhatsApp")}<a class="btn" href="tel:+918849213790">{tr("Call")} {TEL}</a></div>
<div class="btns" data-r>{ext(LI, "LinkedIn")}{ext(GH, "GitHub")}<a class="btn pri" href="{{r}}{PDF}" download>{tr("Download resume")}</a></div>
<p class="mute" data-r>{tr("Ahmedabad, Gujarat, India. Indian Standard Time (UTC+5:30).")}</p></div></div>
<form id="contactForm" novalidate data-r data-key="{e(FORM_KEY)}"><p>{tr(note)}</p>
<label>{tr("Your name")}<input id="contactName" name="name" autocomplete="name" required></label>
<label>{tr("Your email")}<input id="contactEmail" name="email" type="email" autocomplete="email" required></label>
<label>{tr("Message")}<textarea id="contactMessage" name="message" required></textarea></label>
<input class="hp" id="contactHoneypot" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn pri" type="submit">{tr("Send message" if FORM_KEY else "Prepare email draft")}</button><div id="contactStatusAlert" role="status"></div>
<noscript>JavaScript is off. Please email {MAIL} directly.</noscript></form></div></div></section>'''

def ph(title, lead, extra=""):
    return f'<header class="ph"><div class="wrap"><h1 class="d1" data-h>{title}</h1><p class="lead" data-r>{lead}</p>{extra}</div></header>'

split = lambda t, b: f'<section class="split"><h2 class="d3" data-r>{t}</h2><div class="prose" data-r>{b}</div></section>'

# ---------------------------------------------------------------- pages
OFFER = [
 ("AI automation", "Assistants that read a photo, listen to a voice note or search documents, then pass a clear answer to the next step.", "kisanmitra"),
 ("Accounts and finance automation", "GST and bank reconciliation, spreadsheet clean-up and ledger checks, with the exceptions listed for a person to review.", "smartfin-ai"),
 ("Web applications", "Portals and websites with logins, roles, approvals and reports, from the database to the screen.", "hpad-travel"),
 ("AI tools for business", "Tools that fit the way a team already works, such as a copilot that answers from live ledger records and shows its source.", "smartfin-ai"),
]
def offer():
    return '<ol class="offer">' + "".join(f'<li data-r><h3 class="d3">{e(tr(a))}</h3><p class="mute">{e(tr(b))}</p><a class="txt" href="{{r}}projects/{k}.html">{tr("See it in")} {P[k]["name"]}</a></li>' for a, b, k in OFFER) + "</ol>"

KIT = [("AI and data", ["Gemini Vision", "LangChain", "XGBoost"]), ("Web and backend", ["Next.js", "FastAPI", "Supabase"]), ("Automation", ["Playwright", "WhatsApp API"]), ("Cloud and security", ["Sophos", "Microsoft 365"])]
def kit():
    return '<div class="kit">' + "".join(f'<div data-r><h3>{tr(t)}</h3>{tags(x)}</div>' for t, x in KIT) + "</div>"

def github():
    d = datetime.date.fromisoformat(GIT["date"]); when = f"{d.day} {d:%b %Y}"
    repos = "".join(f'<li><a href="{GH}/{e(x["name"])}" target="_blank" rel="noopener"><span class="d3">{e(x["name"])}</span><span class="mute">{e(x["language"] or "")}</span></a></li>' for x in GIT["repos"][:3])
    return f'''<div class="git" id="github" data-user="Krishhtrivedi"><h3 class="d3" data-r>{tr("Code on GitHub")}</h3>
<ul class="repos" data-r>{repos}</ul><p class="mute git-s" data-r><b id="gitC">{GIT["contributions"]}</b> {tr("contributions in the last year")}, <b id="gitR">{GIT["public_repos"]}</b> {tr("public repositories")}. <span id="gitS" aria-live="polite">Saved on {when}</span>. {ext(GH, tr("Open my profile"), "txt")}</p></div>'''

def home():
    past = "".join(f'<li data-r><a class="row" href="{{r}}experience.html"><span class="d3">{e(j["org"])}</span><span class="mute">{e(tr(j["role"]))}</span><span>{j["when"]}</span></a></li>' for j in JOBS[1:])
    nums = [(7, "", "projects and case studies on this site"), (12, "", "REST API modules behind SmartFin AI"), (17, "+", "database models in SmartFin AI"), (3, "", "languages spoken by KisanMitra")]
    return f'''<section class="hero" aria-label="Introduction">
<h1 class="hero-name" aria-label="Krish Trivedi"><span class="hn-1" aria-hidden="true">KRISH</span><span class="hn-2" aria-hidden="true">TRIVEDI</span></h1>
<div class="hero-stage"><div class="hero-sun"></div><div class="hero-me"><img src="{{r}}kt/img/krish.webp" srcset="{{r}}kt/img/krish-sm.webp 450w, {{r}}kt/img/krish.webp 675w" sizes="(max-width:760px) 80vw, 45vw" width="675" height="900" alt="Portrait of Krish Trivedi" fetchpriority="high"></div></div>
<div class="hero-copy"><a class="avail" href="#contact">{tr("Available for work")}</a><p>{tr("AI developer and systems architect in Ahmedabad, building AI and automation for the work people do every day.")}</p><div class="btns"><a class="btn pri" href="#work">{tr("See my work")}</a><a class="btn" href="{{r}}{PDF}" download>{tr("Download resume")}</a></div></div></section>
<section class="sec wrap about-grid" id="about"><p class="state" data-read>{tr("My background in IT operations shaped how I build software. I focus on tools that fit into real workflows, from accounting reconciliation to travel approvals and local-language crop assistance.")}</p>
<div class="glass spot about-card" data-r><p>{tr("I am an AI developer and systems engineer based in Ahmedabad, India. I have worked from training predictive machine learning models and orchestrating multi-agent LLM systems to configuring enterprise firewalls and managing cloud servers.")}</p>
{facts([(tr("Now"), "AI – Account Executive, HPAD"), (tr("Also running"), "Helion Enterprise"), (tr("Studying"), "B.Tech IT, JG University"), (tr("Certified"), "AWS Cloud Practitioner")])}<div class="btns"><a class="btn" href="{{r}}about.html">{tr("More about me")}</a></div></div></section>
{film()}
<section class="wrap sec" aria-label="In numbers" style="padding-bottom:0"><div class="nums">{"".join(f'<div class="num" data-r><b data-n="{n}"{" data-s=" + chr(34) + s + chr(34) if s else ""}>{n}{s}</b><p>{tr(t)}</p></div>' for n, s, t in nums)}</div></section>
<section class="sec wrap" id="work"><div class="head"><h2 class="d2" data-h>{tr("Selected work")}</h2><a class="btn" href="{{r}}projects.html">{tr("All seven projects")}</a></div>
<div class="stack">{pcard("smartfin-ai", 4)}{pcard("kisanmitra", 4)}</div><div class="duo">{mini("hpad-travel")}{mini("white-swan")}</div></section>
<section class="band" id="services"><div class="wrap sec"><div class="head"><h2 class="d2" data-h>{tr("What I can do for you")}</h2><a class="btn" href="{{r}}services.html">{tr("All services")}</a></div>{offer()}</div></section>
<section class="sec wrap glow" id="experience"><div class="head"><h2 class="d2" data-h>{tr("Where I work now")}</h2><a class="btn" href="{{r}}experience.html">{tr("Full experience")}</a></div>
{job(JOBS[0], False)}<ul class="rows" style="margin-top:44px">{past}</ul></section>
<section id="skills" aria-labelledby="sk">{marquee}<div class="wrap sec"><div class="head"><h2 class="d2" id="sk" data-h>{tr("What I build with")}</h2><a class="btn" href="{{r}}skills.html">{tr("All skills")}</a></div>{kit()}{github()}</div></section>
<section class="wrap side" id="updates" style="padding-bottom:var(--sec)"><div class="head"><h2 class="d2" data-h>{tr("Latest updates")}</h2><a class="btn" href="{{r}}updates.html">{tr("All updates")}</a></div>{post_rows(POSTS[:2])}</section>
<section class="wrap side" style="padding-bottom:var(--sec)"><div class="head"><h2 class="d2" data-h>{tr("Education and credentials")}</h2></div>{creds}</section>
{contact()}'''

# ---------------------------------------------------------------- updates: one .md file per post in tools/site/posts
def load_post(f):
    head, body = f.read_text(encoding="utf-8-sig").split("\n\n", 1)
    m = dict(x.split(": ", 1) for x in head.splitlines()); out = ""
    for block in body.strip().split("\n\n"):
        if block.startswith("## "): out += f"<h2 class=\"d3\">{e(block[3:])}</h2>"
        elif block.startswith("- "): out += pts([("", x[2:]) for x in block.splitlines()])
        else: out += f"<p>{e(block)}</p>"
    d = datetime.date.fromisoformat(m["date"])
    return {**m, "slug": f.stem, "html": out, "day": f"{d.day} {d:%B %Y}"}
POSTS = sorted((load_post(f) for f in (ROOT / "tools/site/posts").glob("*.md")), key=lambda p: (p["date"], p["slug"]), reverse=True)

def post_cards(ps, h="h3"):
    def one(o):
        p = P[o["project"]]
        return f'''<article class="glass spot post" data-r><a class="media" href="{{r}}updates/{o["slug"]}.html" tabindex="-1" aria-hidden="true"><div class="shot"><div class="pic">{pic(p["img"], "", p["w"], p["h"], "(max-width:1080px) 90vw, 44vw")}</div></div></a>
<p class="when"><time datetime="{o["date"]}">{o["day"]}</time></p><{h} class="d3"><a href="{{r}}updates/{o["slug"]}.html">{e(tr(o["title"]))}</a></{h}><p class="mute">{e(tr(o["summary"]))}</p></article>'''
    return '<div class="posts">' + "".join(map(one, ps)) + "</div>"

def post_rows(ps):
    return '<ul class="rows">' + "".join(f'<li data-r><a class="row post-row" href="{{r}}updates/{o["slug"]}.html"><span class="d3">{e(tr(o["title"]))}</span><span class="mute">{e(tr(o["summary"]))}</span><time datetime="{o["date"]}">{o["day"]}</time></a></li>' for o in ps) + "</ul>"

def updates():
    return ph("Updates", "Short notes on what I am building and what I learn from it.") + f'<div class="wrap" style="padding-bottom:var(--sec)">{post_cards(POSTS, "h2")}</div>' + contact()

def post(o):
    p = P[o["project"]]
    return ph(e(o["title"]), e(o["summary"]), f'<p class="when" data-r style="margin-top:26px"><time datetime="{o["date"]}">{o["day"]}</time></p>') + f'''<article class="wrap post-body"><div class="media" style="padding-inline:0">{shot(p, True)}<p class="cap">{p["cap"]}</p></div>
<div class="prose">{o["html"]}</div><nav class="pager" aria-label="Updates"><a class="btn" href="{{r}}updates.html">All updates</a><a class="btn pri" href="{{r}}projects/{o["project"]}.html">{e(p["name"])} case study</a></nav></article>''' + contact()

def film():
    figs = "".join(f'<figure>{pic(P[k]["img"], "", P[k]["w"], P[k]["h"], sizes="100vw")}<figcaption><b>{e(P[k]["name"])}</b><span>{tr(P[k]["cap"])}</span></figcaption></figure>' for k in ("kisanmitra", "white-swan"))
    lid = f'<svg class="film-lid" preserveAspectRatio="none"><path fill="var(--bg)" fill-rule="evenodd" d="M-6000 -6000H6600V6600H-6000ZM218 34h27v133h-27z{LOGO_D}"/></svg>'
    return f'<section class="film" aria-hidden="true"><div class="film-in">{figs}{lid}</div></section>'

def projects():
    def one(o, media):
        return f'<article class="ps" id="{o["id"]}">{media}<div data-r><p class="acc">{o["kind"]}</p><h2 class="d3" style="margin-top:8px">{e(o.get("full", o["name"]))}</h2><dl><div><dt>Problem</dt><dd>{e(o["problem"])}</dd></div><div><dt>Solution</dt><dd>{e(o["solution"])}</dd></div><div><dt>My contribution</dt><dd>{e(o["mine"])}</dd></div></dl>{tags(o["tags"])}<div class="btns" style="margin-top:26px">{o["b"]}</div></div></article>'
    out = "".join(one({**p, "id": k, "b": f'<a class="btn pri" href="{{r}}projects/{k}.html">Read the case study</a>' + (ext(p["live"], p["livet"]) if p["live"] else "")},
        f'<a class="media" data-view href="{{r}}projects/{k}.html" aria-label="{e(p["name"])} case study">{shot(p, k == "smartfin-ai")}<p class="cap">{p["cap"]}</p></a>') for k, p in P.items())
    more = "".join(f'<section class="split" id="{o["id"]}"><div data-r><p class="acc">{o["kind"]}</p><h2 class="d3" style="margin-top:8px">{o["name"]}</h2></div><div data-r>{pts([("Problem", o["problem"]), ("Solution", o["solution"]), ("My contribution", o["mine"])])}{tags(o["tags"])}<div class="btns" style="margin-top:26px">' + (ext(*o["link"]) if o["link"][0].startswith("http") else f'<a class="btn" href="{{r}}{o["link"][0]}">{o["link"][1]}</a>') + "</div></div></section>" for o in OTHER)
    return ph("Selected work", "Explore seven projects and engineering case studies, from multimodal AI vision agents to enterprise Next.js logistics and financial machine learning pipelines.") + f'<div class="wrap" style="padding-bottom:var(--sec)"><div class="pslide">{out}</div><div style="margin-top:var(--sec)">{more}</div></div>' + contact()

LONG = {
 "kisanmitra": ["Agricultural workers across India face chronic yield losses due to late-stage crop disease detection and unscientific pesticide applications. Traditional advisory portals are text-heavy and English-dominated, presenting a severe barrier to non-English literate farmers speaking regional dialects such as Gujarati and rural Hindi.",
  "KisanMitra provides an instant, voice-first and computer-vision powered agricultural advisory assistant. A farmer simply captures a photograph of a diseased plant leaf or speaks directly to the assistant over a basic telephone or web browser. The system analyzes the biological pathology in seconds, outlines treatment remedies, and provides localized mandi prices and weather-aware harvesting advisories.",
  ["Architected the asynchronous FastAPI microservice pipeline handling incoming multipart image uploads and audio payloads.", "Fine-tuned multimodal prompting protocols with Gemini 1.5 Flash Vision to identify leaf necrosis, fungal blight, and nutrient deficiencies.", "Integrated OpenAI Whisper AI for acoustic speech-to-text transcription across diverse Indian dialect pronunciations.", "Implemented LangChain RAG pipeline indexing localized agricultural university crop research publications."]],
 "hpad-travel": ["Hiren Patel Architect (HPAD) needed a centralized system for flight and external site-visit requests, approval decisions and travel history.",
  "I designed a travel management portal with three roles: Super Admin, Admin and Employee. Employees submit travel requests, assigned administrators approve or reject them, and super administrators oversee requests and reports.",
  ["Architected the frontend using Next.js 15 App Router with React 19 server components and Tailwind CSS.", "Engineered the relational database schema in Supabase PostgreSQL, enforcing strict Row-Level Security (RLS) policies so employees only access their authorized division records.", "Implemented request and approval workflows, notification history, and report generation.", "Configured the application for cloud deployment; the published URL opens the sign-in screen."]],
 "white-swan": ["White Swan Holidays, an established luxury travel agency in Ahmedabad, handled high-ticket domestic and international holiday bookings through offline consultations and manual brochure sharing. The lack of a unified digital booking engine led to lost client leads, slow response times, and limited visibility on modern search engines.",
  "I engineered a high-performance, mobile-optimized multi-page digital catalog. Prospective travelers can browse bespoke travel itineraries, submit dynamic booking inquiries, and initiate instant direct messaging with tour consultants via integrated WhatsApp Business deep links.",
  ["Architected the responsive multi-page experience using HTML, CSS and JavaScript.", "Built Express and Node.js backend endpoints for parsing customer inquiries and sending automated notification emails.", "Improved navigation, responsive layouts and search-friendly content.", "Configured production continuous integration and hosting on Render Cloud with custom domain routing."]],
}
def walkthrough():
    s = (ROOT / "tools/site/walkthrough.html").read_text(encoding="utf-8")
    return f'<section class="wrap" style="padding-top:50px">{s}</section>'

def case(k):
    p, c = P[k], CASE[k]; keys = list(P); nx = keys[(keys.index(k) + 1) % len(keys)]
    btn = '<div class="btns" data-r>' + (ext(p["live"], p["livet"], "btn pri") if p["live"] else "") + '<a class="btn" href="{r}projects.html">All projects</a></div>'
    body, i = "", 0
    for t, b in c["secs"]:
        if b is None:
            v = LONG[k][i]; i += 1; b = f"<p>{e(v)}</p>" if isinstance(v, str) else pts([("", x) for x in v])
        body += split(t, b)
    extra = ""
    real = {"hpad-travel": ("hpad-travel", 1280, 800, "HPAD Travel Management Portal sign-in screen", "Private dashboards are not shown."), "smartfin-ai": ("smartfin", 1440, 896, "SmartFin AI sign-in screen: Organisational Financial Systems by Design", "The picture above is an illustration of what happens after sign-in.")}.get(k)
    if real:
        extra = f'<figure class="wrap" style="padding-top:60px;max-width:1100px" data-r><div class="shot">{pic(real[0], real[3], real[1], real[2])}</div><figcaption>The live app, sign-in screen. {real[4]}</figcaption></figure>'
    if k == "smartfin-ai": extra = walkthrough() + extra
    return ph(e(p["name"]), e(c["lead"]), btn) + f'''<div class="wrap"><div class="media" style="padding-inline:0">{shot(p, True)}<p class="cap">{p["cap"]}</p></div>
<dl class="facts" style="padding-block:34px">{"".join(f'<div data-r><dt>{a}</dt><dd>{b}</dd></div>' for a, b in c["facts"])}</dl>
<section class="grid3 glance" aria-label="At a glance">{"".join(f'<div class="glass spot" data-r><h2 class="d3">{a}</h2><p class="mute">{e(b)}</p></div>' for a, b in c["glance"])}</section></div>{extra}
<div class="wrap" style="padding-top:60px">{body}<nav class="pager" aria-label="Case studies"><a class="btn" href="{{r}}projects.html">All projects</a><a class="btn pri" href="{{r}}projects/{nx}.html">Next: {P[nx]["name"]}</a></nav></div>''' + contact()

def about():
    comp = [("AI systems", "Several agents working together, answers drawn from your own documents (RAG), and checks that keep the output safe."), ("Machine learning", "Prediction models with Scikit-learn and XGBoost, including data where one outcome is rare (SMOTE), shown in Streamlit."), ("Generative AI", "Reading pictures with Gemini 1.5 Flash Vision, speech with Whisper, and text with LangChain, FAISS and Llama 3."), ("Python", "Back ends in FastAPI that handle many requests at once, and data work in Pandas and NumPy."), ("Web apps", "Next.js 15, React 19 and Tailwind CSS, with Supabase PostgreSQL rules that control who can see which row."), ("Cloud and IT", "AWS Cloud Practitioner. Sophos firewalls, Microsoft 365, and apps hosted on Render.")]
    return ph("About me", "I build AI tools and web apps, and I know the office IT they run on.") + f'''<div class="wrap" style="padding-bottom:var(--sec)">
<section class="split" style="border:0"><div class="portrait" data-r><img src="{{r}}kt/img/krish.webp" width="675" height="900" alt="Portrait of Krish Trivedi"></div><div><p class="state" data-read style="font-size:clamp(1.6rem,1rem + 2vw,3.1rem)">From enterprise IT to AI applications: my background in IT operations shaped how I build software.</p>
<div class="prose" style="margin-top:34px" data-r><p>I am Krish Trivedi, an AI developer and systems engineer in Ahmedabad, India. I work as AI – Account Executive at Hiren Patel Architect (HPAD). My work has ranged from training prediction models and building AI systems where several agents work together, to setting up office firewalls and looking after cloud servers.</p>
<p>I learned a lot from hands-on IT work. As a Technical Engineer at Arterius Solutions, I saw what businesses deal with every day: slow networks, security gaps, email problems and recovering lost data. So I build AI tools to fit the way a team already works, and to hold up in daily use.</p></div></div></section>
{split("How I think about work", '<blockquote class="quote" style="margin:0">“Good software is more than code. It should be reliable, save people effort and solve a real problem.”</blockquote>')}
{split("Key milestones", pts([("Smart India Hackathon (SIH 2025) finalist", "Shortlisted for KisanMitra AI Krishi Officer."), ("HPAD Travel Management System", "Built the travel request and approval platform for Hiren Patel Architect."), ("AWS Certified Cloud Practitioner", "Certified in the basics of AWS cloud services, access control and security.")]))}
<section style="padding-block:60px"><h2 class="d2" data-h style="margin-bottom:44px">What I work on</h2><div class="ruled">{"".join(f'<div data-r><h3 class="d3">{e(a)}</h3><p class="mute">{e(b)}</p></div>' for a, b in comp)}</div></section>
<section><h2 class="d2" data-h style="margin-bottom:44px">Education and credentials</h2>{creds}</section></div>''' + contact()

def experience():
    return ph("My journey", "A documented track record across enterprise IT infrastructure, commercial digital platforms, and autonomous AI system deployments.") + '<div class="wrap tl" style="padding-bottom:var(--sec)">' + "".join(job(j, h="h2") for j in JOBS) + "</div>" + contact()

def skills_page():
    ev = [("AI & machine learning", "Vision models, multilingual assistance, Python", "projects/kisanmitra.html", "KisanMitra AI"), ("Business automation", "Reconciliation, data processing, FastAPI", "projects/smartfin-ai.html", "SmartFin AI"), ("Full-stack engineering", "Next.js, React, TypeScript, relational workflows", "projects/hpad-travel.html", "HPAD Travel"), ("Web & cloud deployment", "JavaScript, Express, Render, customer workflows", "projects/white-swan.html", "White Swan Holidays"), ("IT infrastructure", "Firewall, Microsoft 365, DNS and endpoint support", "experience.html", "Professional experience")]
    return ph("Technical skills", "A structured breakdown of my programming proficiencies, AI/ML tools, modern web architectures, and cloud IT security governance.") + f'<div class="wrap">{skills("h2")}</div><div style="padding-block:var(--sec)">{marquee}</div><div class="wrap" style="padding-bottom:var(--sec)"><h2 class="d2" data-h style="margin-bottom:44px">Skills backed by work</h2><ul class="rows">' + "".join(f'<li data-r><a class="row" href="{{r}}{u}"><span class="d3">{e(a)}</span><span class="mute">{b}</span><span>{n}</span></a></li>' for a, b, u, n in ev) + "</ul></div>" + contact()

def education():
    items = [("B.Tech in Information Technology", "JG University, Ahmedabad", "Expected graduation: 2028", "Advanced undergraduate degree focusing on algorithmic problem solving, machine intelligence, distributed system architectures, and cloud computing.", ["Artificial Intelligence & Deep Learning", "Cloud Computing & Microservices", "Relational & Vector Databases", "Object-Oriented Analysis & Design", "Operating Systems & Linux Kernel", "Network Security & Cryptography"]),
     ("Diploma in Information Technology", "L.J University, Ahmedabad", "6.33 CGPA", "Graduated with a 6.33 CGPA. Built foundational engineering rigor in C/C++, Python programming, data structures, relational database schemas, and networking principles.", ["Python & C++ Programming", "Relational SQL Database Normalization", "Data Structures & Complexity Theory", "Computer Hardware & Network Protocols"]),
     ("AWS Certified Cloud Practitioner", "Amazon Web Services (AWS)", "Credential listed in resume", "Cloud infrastructure, IAM and security fundamentals. This credential is listed on my resume; a public issuer verification link has not been supplied.", []),
     ("Smart India Hackathon finalist", "SIH 2025", "KisanMitra AI Krishi Officer", 'Finalist for KisanMitra AI Krishi Officer, as listed in my resume. Public event verification is not linked.', [])]
    return ph("Always learning", "Degrees, foundational computer science training, and cloud engineering credentials.") + '<div class="wrap tl" style="padding-bottom:var(--sec)">' + "".join(f'<article class="glass spot job" data-r><div class="job-side"><p class="when">{c}</p><p class="mute">{b}</p></div><div style="display:grid;gap:20px"><h2 class="d3">{a}</h2><p class="mute">{e(d)}</p>{tags(t) if t else ""}</div></article>' for a, b, c, d, t in items) + "</div>" + contact()

FEATURED = {"AI applications": "kisanmitra", "Business automation": "smartfin-ai", "Web applications": "hpad-travel"}
def services():
    s = {a: (t, g) for a, t, g in SERVICES}
    big = "".join(f'''<article class="ps"><a class="media" data-view href="{{r}}projects/{k}.html" aria-label="{e(P[k]["name"])} case study">{shot(P[k], i == 0)}<p class="cap">{e(P[k]["name"])}. {P[k]["cap"]}</p></a>
<div data-r><h2 class="d2" style="font-size:clamp(2rem,1.1rem + 2.7vw,3.9rem)">{e(a)}</h2><p class="lead" style="margin:22px 0">{e(s[a][0])}</p>{tags(s[a][1])}<div class="btns" style="margin-top:28px"><a class="btn" href="{{r}}projects/{k}.html">See it in {P[k]["name"]}</a></div></div></article>''' for i, (a, k) in enumerate(FEATURED.items()))
    rest = "".join(f'<article data-r><h3 class="d3">{e(a)}</h3><p class="mute">{e(t)}</p>{tags(g)}</article>' for a, (t, g) in s.items() if a not in FEATURED)
    return ph("Services", "Nine things I can help with, from AI tools and web apps to office IT.") + f'<div class="wrap" style="padding-bottom:var(--sec)"><div class="pslide">{big}</div><h2 class="d2 also" data-h>I also help with</h2><div class="ruled">{rest}</div></div>' + contact()

def resume():
    r = lambda a, b, c, xs, logo="": f'<div class="r"><h3>{logo}{e(a)}</h3><span>{b}</span></div><p>{e(c)}</p>' + (("<ul>" + "".join(f"<li>{e(x)}</li>" for x in xs) + "</ul>") if xs else "")
    hl = '<img class="hp-logo" src="{r}img/projects/hpad-logo-white.png" width="565" height="263" alt="HPAD logo" style="margin-bottom:8px">'
    return ph("Resume", "AI Developer · Intelligent Applications · Systems Engineer", f'<div class="btns" data-r><a class="btn pri" href="{{r}}{PDF}" download>Download PDF</a><button class="btn" type="button" onclick="print()">Print</button><button class="btn" type="button" data-copy="{SITE}resume.html">Copy resume link</button></div>') + f'''<div class="wrap sec" style="padding-top:0"><article class="cv">
<p style="font-size:2.2rem;font-weight:820;color:#241d29;line-height:1.1">Krish Trivedi</p><p>Ahmedabad, Gujarat, India<br>{MAIL}<br>{TEL}<br>github.com/Krishhtrivedi<br>krishtrivedi.in</p>
<h2>Professional summary</h2><p>Ambitious AI Developer and Information Technology engineer with cross-functional expertise across modern Artificial Intelligence, Machine Learning pipelines, full-stack cloud applications (Next.js, FastAPI, Supabase), and hardened IT infrastructure (firewalls, Microsoft 365, network governance). Finalist at Smart India Hackathon (SIH 2025) for KisanMitra AI Krishi Officer. Proven record designing and maintaining commercial platforms on Render.</p>
<h2>Work experience</h2>{r("AI – Account Executive", "Dec 2026 – Present", "Hiren Patel Architect (HPAD)", ["AI solutions and account-facing technical work."], hl)}
{r("Technology, Business Development & Operations", "Aug 2025 – Dec 2026", "White Swan Holidays, Ahmedabad", ["Architected and managed multi-page client booking engine deployed on Render Cloud web services.", "Engineered automated WhatsApp lead routing workflows, to streamline lead response.", "Directed digital operations, tour package databases, SEO keyword optimization, and client conversions."])}
{r("Founder & Managing Director", "Dec 2024 – Present", "Helion Enterprise, Ahmedabad", ["Electronics retail and services: procurement, inventory and multichannel client sales."])}
{r("Technical Engineer", "May 2025 – Aug 2025", "Arterius Solutions, Ahmedabad", ["Configured perimeter enterprise security on Sophos firewalls, NAT rules, and VPN client routing.", "Administered Microsoft 365 tenant environment, Exchange mail flow security, and user permissions.", "Supervised client website DNS, SSL certificates, automated patch management, and hardware support."])}
<h2>Selected projects</h2>{r("SmartFin AI – Finance & Office Automation", "", "FastAPI, React, PostgreSQL, Docker", ["Finance workflows for GST and bank reconciliation, spreadsheet processing and ledger automation."])}
{r("KisanMitra – AI Krishi Officer (SIH 2025 finalist)", "", "Python, FastAPI, Gemini Vision, Whisper", ["Agricultural platform delivering voice conversational AI in Hindi/Gujarati and leaf disease diagnostics via Gemini Vision."])}
{r("HPAD Travel Management System", "", "Next.js 15, React 19, Supabase, Render", ["Role-based travel request, approval and reporting portal engineered for Hiren Patel Architect (HPAD)."])}
{r("Loan Default Prediction Model", "", "Python, Scikit-learn, XGBoost, Streamlit", ["Credit risk evaluation pipeline using ROC-AUC and automated SMOTE class balancing."])}
<h2>Education and certifications</h2>{r("B.Tech in Information Technology", "Expected graduation: 2028", "JG University, Ahmedabad", [])}{r("Diploma in Information Technology", "6.33 CGPA", "L.J University, Ahmedabad", [])}{r("AWS Certified Cloud Practitioner", "", "Amazon Web Services (AWS)", [])}
<h2>Technical skills</h2><ul><li>Languages and AI: Python, JavaScript (ES6+), SQL, LangChain, RAG, PyTorch, Scikit-learn, XGBoost</li><li>Web and cloud: Next.js 15, React 19, FastAPI, Node.js, Express, Supabase, PostgreSQL, Tailwind CSS, Render</li><li>IT infrastructure: Sophos Firewalls, Microsoft 365 Exchange, DNS/SSL Routing, Linux/Unix, Git</li><li>Automation and data: Playwright, Scrapy, BeautifulSoup, Pandas, NumPy, WhatsApp Business API</li></ul></article></div>''' + contact()

def recruiter():
    return ph("For recruiters", "B.Tech IT student building practical AI applications, business automation and web platforms. Open to AI/ML and software engineering opportunities.", f'<div class="btns" data-r><a class="btn pri" href="{{r}}{PDF}" download>Download resume</a><a class="btn" href="#contact">Get in touch</a><a class="btn" href="{{r}}resume.html">View online resume</a><button class="btn" type="button" data-copy="{SITE}recruiter.html">Copy recruiter link</button></div>') + f'''<div class="wrap" style="padding-bottom:var(--sec)">{facts([("Location", "Ahmedabad, India"), ("Education", "B.Tech IT, expected 2028"), ("Current work", "Hiren Patel Architect (HPAD)"), ("Focus", "AI, full-stack, automation")])}
<h2 class="d2" data-h style="margin:var(--sec) 0 50px">Selected projects</h2><div class="stack">{"".join(pcard(k) for k in P)}</div>
<h2 class="d2" data-h style="margin:var(--sec) 0 50px">Experience</h2><ul class="rows">{"".join(f'<li data-r><a class="row" href="{{r}}experience.html"><span class="d3">{e(j["org"])}</span><span class="mute">{e(j["role"])}</span><span>{j["when"]}</span></a></li>' for j in JOBS)}</ul>
<h2 class="d2" data-h style="margin:var(--sec) 0 50px">Education and credentials</h2>{creds}<p class="mute" style="margin-top:24px">Credential and award details are listed in the resume and education page; issuer verification links are not currently available.</p></div>''' + contact()

def brand():
    a = [("logo-kt-dark.svg", "Dark monogram", "#FFFFFF"), ("logo-kt-light.svg", "Light monogram", "#171717"), ("logo-kt-silver.svg", "Metallic silver and cobalt", "#10131D"), ("logo-full-light.svg", "Full lockup, light", "#10131D"), ("logo-full-dark.svg", "Full lockup, dark", "#FAF6F3")]
    return ph("Brand identity", "The KT monogram and lockups, as vector files you can download.") + '<div class="wrap grid3" style="padding-bottom:var(--sec)">' + "".join(f'<article class="glass" data-r><div style="background:{c};border-radius:16px;padding:34px;display:grid;place-items:center;height:210px"><img src="{{r}}img/{f}" alt="{t}" style="max-height:140px;width:auto" width="322" height="168"></div><h2 class="d3">{t}</h2><p><a class="txt" href="{{r}}img/{f}" download>Download SVG</a></p></article>' for f, t, c in a) + "</div><div class=\"wrap\" style=\"padding-bottom:var(--sec)\">" + facts([("Monogram ratio", "1.92 : 1 (322 × 168 px)"), ("Stroke", "27 px constant width"), ("Slit", "5 px negative space gap"), ("Brand name type", "Space Grotesk 600, 0.38em tracking")]) + "</div>" + contact()

lab = lambda: ph("AI Lab", "Explore client-side interactive demonstrations of AI architecture. The demos use predefined templates and a heuristic calculator, not a connected LLM or trained credit model.") + '<div class="wrap lab" style="padding-bottom:var(--sec)">' + (ROOT / "tools/site/lab.html").read_text(encoding="utf-8") + "</div>" + contact()
missing = lambda: ph("Page not found", "There is no page at this address. It may have moved.", '<div class="btns"><a class="btn pri" href="{r}index.html">Go to the homepage</a><a class="btn" href="{r}projects.html">See my work</a></div>')

# ---------------------------------------------------------------- shell
def shell(path, title, desc, body, depth, canon, scripts="", absolute=False, article=None):
    r = "/" if absolute else ("../" * depth or "./")
    cur = lambda u: ' aria-current="page"' if u == path else ""
    links = "".join(f'<a href="{{r}}{u}"{cur(u)}>{tr(t)}</a>' for u, t in NAV)
    home_url = {"en": "{r}index.html", **{k: "{r}" + k + "/index.html" for k in LANGS}}
    lang = '<div class="langs" role="group" aria-label="Language">' + "".join(f'<a href="{u}" lang="{k}" hreflang="{k}"{" aria-current=true" if k == CUR and path == "index.html" else ""}>{NAMES[k]}</a>' for k, u in home_url.items()) + "</div>" if LANGS else ""
    alt = "".join(f'<link rel="alternate" hreflang="{k}" href="{SITE}{"" if k == "en" else k + "/"}">' for k in home_url) + f'<link rel="alternate" hreflang="x-default" href="{SITE}">' if LANGS and path == "index.html" else ""
    person = {"@context": "https://schema.org", "@type": "Person", "@id": SITE + "#person", "name": "Krish Trivedi", "url": SITE, "image": SITE + "img/og-share.jpg", "description": "AI developer and systems architect in Ahmedabad, currently AI \u2013 Account Executive at Hiren Patel Architect (HPAD).", "mainEntityOfPage": SITE, "jobTitle": ["AI Developer & Systems Architect", "AI \u2013 Account Executive"], "hasCredential": {"@type": "EducationalOccupationalCredential", "name": "AWS Certified Cloud Practitioner"}, "worksFor": {"@type": "Organization", "name": "Hiren Patel Architect (HPAD)", "url": "https://hpad.co.in/"}, "affiliation": {"@type": "CollegeOrUniversity", "name": "JG University"}, "address": {"@type": "PostalAddress", "addressLocality": "Ahmedabad", "addressRegion": "Gujarat", "addressCountry": "India"}, "sameAs": [GH, LI], "knowsAbout": ["Artificial Intelligence", "Generative AI", "Autonomous Agents", "Full-Stack Development", "Machine Learning", "FastAPI", "Next.js", "Python", "TypeScript", "Docker", "Supabase", "Financial Automation"]}
    site = {"@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "#website", "name": "Krish Trivedi", "url": SITE, "publisher": {"@id": SITE + "#person"}}
    me = {"@id": SITE + "#person"}
    graph = [person]
    if path == "index.html": graph += [site, {"@context": "https://schema.org", "@type": "ProfilePage", "url": canon, "name": title, "mainEntity": me, "isPartOf": {"@id": SITE + "#website"}}]
    elif path != "404.html":
        trail = [("Home", SITE)] + ([("Projects", SITE + "projects.html")] if path.startswith("projects/") else [("Updates", SITE + "updates.html")] if article else []) + [(title.split(" \u2014 ")[0].split(" | ")[0], canon)]
        graph.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(trail)]})
    if article: graph.append({"@context": "https://schema.org", "@type": "BlogPosting", "headline": article["title"], "description": article["summary"], "datePublished": article["date"], "author": me, "publisher": me, "mainEntityOfPage": canon, "image": f"{SITE}kt/img/{P[article['project']]['img']}.webp"})
    ld = f'<script type="application/ld+json">{json.dumps(graph, ensure_ascii=False)}</script>'
    pre = '<link rel="preload" as="image" type="image/webp" href="{r}kt/img/krish.webp" imagesrcset="{r}kt/img/krish-sm.webp 450w, {r}kt/img/krish.webp 675w" imagesizes="(max-width:760px) 80vw, 45vw" fetchpriority="high">' if path == "index.html" else ""
    robots = "noindex" if path == "404.html" else "index, follow"
    doc = f'''<!doctype html>
<html lang="{CUR}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="author" content="Krish Trivedi"><meta name="robots" content="{robots}"><meta name="theme-color" content="#18141c">
<link rel="canonical" href="{canon}">{alt}
<meta property="og:type" content="{"article" if article else "website"}"><meta property="og:locale" content="en_IN"><meta property="og:site_name" content="Krish Trivedi"><meta property="og:url" content="{canon}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{SITE}img/og-share.jpg?v={VER}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Krish Trivedi, AI Developer and Systems Architect">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{SITE}img/og-share.jpg?v={VER}">
<link rel="icon" type="image/svg+xml" href="{{r}}favicon.svg"><link rel="icon" type="image/png" sizes="96x96" href="{{r}}favicon-96x96.png"><link rel="icon" href="{{r}}favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="{{r}}apple-touch-icon.png">
<script>try{{if(localStorage.getItem('kt_theme')==='light'){{document.documentElement.classList.add('light');document.querySelector('meta[name=theme-color]').content='#f4f9fd'}}}}catch(e){{}}
if(location.hostname==='www.krishtrivedi.in')location.replace('https://krishtrivedi.in'+location.pathname+location.search+location.hash);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){{var h=document.documentElement;h.classList.add('anim');try{{if(sessionStorage.getItem('kt_nav')){{h.classList.add('arriving');sessionStorage.removeItem('kt_nav')}}else if(!sessionStorage.getItem('kt_seen'))h.classList.add('intro-on');sessionStorage.setItem('kt_seen','1')}}catch(e){{}}setTimeout(function(){{if(!window.KT_READY)h.classList.remove('anim','arriving')}},3500)}}</script>
<link rel="preload" as="font" type="font/woff2" href="{{r}}kt/fonts/archivo-latin.woff2" crossorigin>{pre}<link rel="stylesheet" href="{{r}}kt/kt.css?v={VER}">
{ld}</head><body><a class="skip" href="#main">Skip to main content</a>
<header class="top"><div class="wrap top-in"><a class="logo" href="{{r}}index.html" aria-label="Krish Trivedi, home">{LOGO}</a><nav aria-label="Main">{links}</nav><a class="btn" href="{{r}}{PDF}" download>{tr("Resume")}</a>{lang}<button class="tog" type="button" data-theme aria-label="Switch to light mode">{SUN}</button><button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></div></header>
<div class="menu" id="menu"><div class="wrap menu-in"><nav class="menu-big" aria-label="All pages"><a href="{{r}}index.html"{cur("index.html")}>Home</a>{links}</nav><div class="menu-side">{"".join(f'<a href="{{r}}{u}"{cur(u)}>{t}</a>' for u, t in MORE)}<a class="txt" href="mailto:{MAIL}">{MAIL}</a>{lang}</div></div></div>
<main id="main" tabindex="-1"{" class=home" if path == "index.html" else ""}>{body}</main>
<footer><div class="wrap foot"><div><h2>Krish Trivedi</h2><p style="color:#c6bfcb;max-width:30ch">AI developer and systems architect. Ahmedabad, Gujarat, India.</p></div>
<div><h2>Pages</h2>{links}</div><div><h2>More</h2>{"".join(f'<a href="{{r}}{u}">{t}</a>' for u, t in MORE)}</div>
<div><h2>Connect</h2><a href="mailto:{MAIL}">Email</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="{LI}" target="_blank" rel="noopener">LinkedIn</a><a href="{GH}" target="_blank" rel="noopener">GitHub</a></div></div>
<div class="wrap legal"><p>© 2026 Krish Trivedi</p><button type="button" data-top>Back to top</button></div><p class="giant" aria-hidden="true">KRISH TRIVEDI</p></footer>
<a class="wa" href="{WA}" target="_blank" rel="noopener" aria-label="Chat with me on WhatsApp">{WAICON}</a><div class="intro" aria-hidden="true"><p>{"".join(f"<i style=--i:{i}>{c}</i>" if c != " " else " " for i, c in enumerate("KRISH TRIVEDI"))}</p></div>
<div class="curtain" aria-hidden="true">{LOGO}</div><div class="ring" aria-hidden="true"><span>View</span></div>
<script defer src="{{r}}kt/vendor/gsap.min.js"></script><script defer src="{{r}}kt/vendor/ScrollTrigger.min.js"></script><script defer src="{{r}}kt/vendor/lenis.min.js"></script><script defer src="{{r}}kt/kt.js?v={VER}"></script>{scripts}</body></html>
'''
    return doc.replace("{r}", r)

T = " — Krish Trivedi | AI Developer & Systems Architect"
LABJS = '<link rel="stylesheet" href="{r}src/shaders/threeui.css" media="print" onload="this.media=\'all\'"><script defer src="{r}kt/lab.js"></script><script defer src="{r}js/threeui-paper/loader.js?v=5.5.1"></script>'
PAGES = [
 ("index.html", "Krish Trivedi — AI Developer & Systems Architect", "Krish Trivedi is an AI developer in Ahmedabad and AI – Account Executive at Hiren Patel Architect (HPAD). See his projects, services, updates and resume.", home, ""),
 ("projects.html", "Projects" + T, "Explore production case studies by Krish Trivedi: KisanMitra AI (SIH Finalist), HPAD Travel Approvals, White Swan Holidays, and SmartFin AI automation.", projects, ""),
 ("about.html", "About" + T, "About Krish Trivedi, an AI developer and systems engineer in Ahmedabad who builds AI tools and web apps, with a background in office IT.", about, ""),
 ("experience.html", "Experience" + T, "Career of Krish Trivedi: AI – Account Executive at Hiren Patel Architect (HPAD), White Swan Holidays, Founder at Helion Enterprise, and Technical Engineer at Arterius Solutions.", experience, ""),
 ("skills.html", "Technical Skills" + T, "Technical competencies and arsenal of Krish Trivedi: Python, FastAPI, Next.js, Gemini Vision, Docker, Supabase, Cloud Architecture, and IT Security.", skills_page, ""),
 ("education.html", "Education" + T, "Academic qualifications and computing credentials of Krish Trivedi: B.Tech in Information Technology from JG University and IT credentials.", education, ""),
 ("services.html", "Services" + T, "Services by Krish Trivedi: AI applications, chatbots, business automation, web apps, system connections, IT networks and Microsoft 365.", services, ""),
 ("resume.html", "Resume" + T, "Official Curriculum Vitae of Krish Trivedi — AI Developer & Systems Architect. Academic background, technical skills, certifications, and work history.", resume, ""),
 ("recruiter.html", "Recruiter Overview — Krish Trivedi | AI & Software Engineering", "Recruiter overview of Krish Trivedi, B.Tech IT (2028), with selected AI, full-stack and automation projects, skills evidence, resume and contact links.", recruiter, ""),
 ("contact.html", "Contact — Krish Trivedi | Let's Build Something Intelligent", "Get in touch with Krish Trivedi for AI systems consulting, autonomous business automation, and full-stack software architecture. Available worldwide.", lambda: contact("h1").replace('class="wrap sec"', 'class="wrap sec" style="padding-top:170px"', 1), ""),
 ("ai-lab.html", "AI Lab — Krish Trivedi | Experimental Technology Studio", "Interactive AI Laboratory by Krish Trivedi: Local prompt templates, illustrative risk calculator, agent pipeline visualizer and interactive CLI.", lab, LABJS),
 ("brand-showcase.html", "Krish Trivedi — Brand Identity & Vector Logo Suite", "Official brand identity, typography specs, and vector logo suite for Krish Trivedi — AI Developer & Systems Architect based in Ahmedabad, Gujarat, India.", brand, ""),
 ("updates.html", "Updates" + T, "Short updates by Krish Trivedi on real projects, including SmartFin AI and KisanMitra.", updates, ""),
 ("404.html", "404 — Page Not Found | Krish Trivedi", "The requested page was not found on krishtrivedi.in.", missing, ""),
] + [(f"projects/{k}.html", P[k]["title"], P[k]["desc"], (lambda k=k: case(k)), '<script defer src="{r}js/project-walkthrough.js"></script>' if k == "smartfin-ai" else "") for k in P] + [(f"updates/{o['slug']}.html", o["title"] + " | Krish Trivedi", o["summary"], (lambda o=o: post(o)), "") for o in POSTS]
ARTICLE = {f"updates/{o['slug']}.html": o for o in POSTS}
FOLDERS = {"updates", "projects", "about", "experience", "skills", "education", "services", "resume", "contact", "ai-lab", *(f"projects/{k}" for k in P)}

if __name__ == "__main__":
    for path, title, desc, fn, scripts in PAGES:
        body, canon = fn(), SITE + ("" if path == "index.html" else path)
        (ROOT / path).parent.mkdir(parents=True, exist_ok=True)
        (ROOT / path).write_text(shell(path, title, desc, body, path.count("/"), canon, scripts, path == "404.html", ARTICLE.get(path)), encoding="utf-8", newline="\n")
        base = path[:-5]
        if base in FOLDERS:
            (ROOT / base).mkdir(parents=True, exist_ok=True)
            (ROOT / base / "index.html").write_text(shell(path, title, desc, body, path.count("/") + 1, canon, scripts), encoding="utf-8", newline="\n")
    LANGDIR.mkdir(exist_ok=True)
    for path, title, desc, fn, scripts in PAGES[:1]:
        USED.clear(); shell(path, title, desc, fn(), 0, SITE); keys = dict(USED)
        (LANGDIR / "strings.json").write_text(json.dumps(keys, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
        for CUR, WORDS in LANGS.items():
            left = [k for k in keys if not WORDS.get(k)]
            if left: print(CUR, "is missing", len(left), "strings; they stay in English")
            (ROOT / CUR).mkdir(exist_ok=True)
            (ROOT / CUR / "index.html").write_text(shell(path, title, desc, fn(), 1, f"{SITE}{CUR}/", scripts), encoding="utf-8", newline="\n")
        CUR, WORDS = "en", {}
    today = datetime.date.today().isoformat()
    urls = [SITE + ("" if p[0] == "index.html" else p[0]) for p in PAGES if p[0] != "404.html"] + [f"{SITE}{k}/" for k in LANGS]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8", newline="\n")
    print("built", len(PAGES), "pages and", len(FOLDERS), "folder copies")
