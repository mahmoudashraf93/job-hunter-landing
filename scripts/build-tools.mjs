import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SITE_URL = "https://appjobhunter.com";
const APP_STORE_URL = "https://apps.apple.com/app/apple-store/id6645735955?pt=120006398&ct=lanlanding&mt=8";
const APP_ICON = `${SITE_URL}/images/app-icon.png`;
const OUTPUT_DIR = process.cwd();

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const absoluteUrl = (pathname) => `${SITE_URL}${pathname}`;

const write = async (pathname, html) => {
  const filePath = path.join(OUTPUT_DIR, pathname.replace(/^\/|\/$/g, ""), "index.html");
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, html);
};

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

const resumeFaqs = [
  {
    question: "Does the free resume maker upload my resume data?",
    answer: "No. This tool builds the preview and PDF in your browser and does not upload the form contents. Save a copy before closing the page if you want to keep it."
  },
  {
    question: "Is the classic template ATS-friendly?",
    answer: "It uses a simple single-column structure and standard headings designed for readable exports, but you should still test the PDF in the employer's application parser."
  },
  {
    question: "Can I create different resume versions?",
    answer: "Yes. Export a separate PDF for each role family and use clear filenames so you can choose the right version from iPhone Safari."
  }
];

const coverFaqs = [
  {
    question: "Is the free cover letter generator using AI?",
    answer: "No. The browser tool uses transparent templates. JobHunter on iPhone offers AI-assisted drafts that you review and edit before using."
  },
  {
    question: "Does the tool send my details to a server?",
    answer: "No. The template is generated locally in your browser. Copying or downloading the result stays under your control."
  },
  {
    question: "Should I send the generated letter without editing it?",
    answer: "No. Verify names and claims, add a specific result, explain genuine interest in the role, and make the final wording sound like you."
  }
];

const renderFaqs = (faqs) => `<section class="tool-content faq-content">
  <h2>Frequently asked questions</h2>
  ${faqs
    .map(
      (faq) => `<details><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`
    )
    .join("\n  ")}
</section>`;

const renderHead = ({ title, description, pathname, schema, stylesheet, styleVersion = "20261031" }) => {
  const canonical = absoluteUrl(pathname);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${APP_ICON}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${APP_ICON}">
  <link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32x32.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/images/apple-touch-icon.png">
  <link rel="stylesheet" href="/tools/tool.css?v=${styleVersion}">
  ${stylesheet ? `<link rel="stylesheet" href="${stylesheet}">\n  ` : ""}${jsonLd(schema)}
</head>`;
};

const header = `<header class="site-header">
  <a class="brand" href="/" aria-label="JobHunter home">
    <img src="/images/app-icon.png" alt="" width="40" height="40">
    <span>JobHunter</span>
  </a>
  <nav aria-label="Primary">
    <a href="/tools/">Tools</a>
    <a href="/guides/">Guides</a>
    <a href="/privacy/">Privacy</a>
    <a class="download-link" href="${APP_STORE_URL}">Download</a>
  </nav>
</header>`;

const footer = `<footer class="site-footer">
  <p>JobHunter helps iPhone job seekers find matched jobs, autofill applications, attach resumes, and draft AI cover letters faster.</p>
  <nav aria-label="Footer">
    <a href="/">Home</a>
    <a href="/tools/">Tools</a>
    <a href="/guides/">Guides</a>
    <a href="/privacy/">Privacy</a>
    <a href="/terms/">Terms</a>
  </nav>
</footer>`;

const toolSchema = (name, description, pathname, faqs) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: absoluteUrl(pathname),
      description,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD"
      },
      publisher: {
        "@type": "Organization",
        name: "JobHunter",
        url: SITE_URL
      }
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer }
      }))
    }
  ]
});

const keywordFaqs = [
  { question: "Does JobHunter upload my resume or the job description?",
    answer: "The comparison runs in this browser. The tool sends neither field to a server. Leave out names and contact details, and clear the text before leaving a shared device." },
  { question: "How does it choose keywords?",
    answer: "By default it suggests up to 24 distinct words from the posting, starting with the most frequent and skipping common English words. Enter a comma-separated list to check only the phrases you care about. The checker ignores case and treats spaces and hyphens alike." },
  { question: "Can this predict an ATS score?",
    answer: "No. It compares wording. It can miss synonyms and count a mention even if the sentence says you lack that skill. It cannot test PDF parsing, employer filters or hiring decisions." }
];

const keywordTool = () => `${renderHead({
  title: "Free Resume Keyword Checker vs Job Description | JobHunter",
  description: "Compare your resume with a job description in your browser. Find matching words, check exact skill phrases and review gaps for free. No upload or signup.",
  pathname: "/tools/resume-keyword-checker/",
  stylesheet: "/tools/resume-keyword-checker/check.css",
  schema: toolSchema("Free Resume Keyword Checker", "Compare resume wording with a job posting in the browser.", "/tools/resume-keyword-checker/", keywordFaqs)
})}
<body>
${header}
<main class="tool-shell keywords">
  <section class="tool-hero">
    <p class="eyebrow">Free tool · No signup</p>
    <h1>Resume keyword checker</h1>
    <p>Compare your resume with a job description. See which terms you already use and where a specific example could help.</p>
  </section>
  <section class="checker" aria-label="Compare wording">
    <div class="actions">
      <strong>Text stays in this browser</strong>
      <button id="sample" type="button">Try a fictional example</button>
    </div>
    <div class="split">
      <label>Job description<textarea autocomplete="off" spellcheck="false" rows="6" maxlength="30000" id="post" placeholder="Paste the responsibilities and requirements"></textarea></label>
      <label>Your resume<textarea autocomplete="off" spellcheck="false" rows="6" maxlength="30000" id="resume" placeholder="Paste skills and experience without contact details"></textarea></label>
    </div>
    <label>Focus on specific phrases (optional)<input id="phrases" autocomplete="off" spellcheck="false" maxlength="500" placeholder="SQL, Excel dashboards, customer retention"></label>
    <div class="actions">
      <button id="check" type="button">Compare keywords</button>
      <button id="clear" type="button">Clear text</button>
    </div>
    <noscript>Turn on JavaScript to compare text locally, or use the manual example below.</noscript>
    <section id="results" hidden>
      <h2 id="summary" tabindex="-1"></h2>
      <p>This checks wording only. Review each term in context before editing.</p>
      <div><strong>In both texts</strong><ul id="found"></ul></div>
      <div><strong>In the posting only</strong><ul id="review"></ul></div>
      <div><strong>Outside the posting · excluded from the count</strong><ul id="outside"></ul></div>
    </section>
  </section>
  <section class="tool-content">
    <h2>When should you add a missing phrase?</h2>
    <p>In the fictional example, the job asks for “customer retention.” The resume mentions “repeat customers.” Those words might describe the same work. Check what the dashboard actually measured.</p>
    <p>If it tracked returning customers each month, try “Built Excel dashboards to track monthly customer retention using SQL queries.” If you only counted orders, keep the original wording. Leave out “account managers” unless you worked with them.</p>
    <p>Next, <a href="/guides/tailor-resume-to-job-description-iphone/">tailor one bullet to the role</a>, then <a href="/tools/free-resume-maker/">make a resume PDF</a> and <a href="/guides/ats-friendly-resume-checklist/">check the exported text</a>.</p>
  </section>
  ${renderFaqs(keywordFaqs)}
  <section class="app-cta">
    <div><p class="eyebrow">JobHunter for iPhone</p><h2>Ready to apply?</h2>
    <p>Fill repeated fields in Safari and track your applications on iPhone.</p></div>
    <a href="${APP_STORE_URL}">Get JobHunter</a>
  </section>
</main>
${footer}
<script src="/tools/resume-keyword-checker/tool.js" defer></script>
<script src="/acquisition.js?v=20261219" defer></script>
</body>
</html>
`;

const toolsIndex = () => `${renderHead({
  title: "Free Resume Maker and Cover Letter Tools | JobHunter",
  description:
    "Make a single-column resume PDF, draft a cover letter from a template or check your character limit. Free browser tools with no signup.",
  pathname: "/tools/",
  schema: {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free JobHunter Tools",
    url: `${SITE_URL}/tools/`
  }
})}
<body>
${header}
<main class="tools-shell">
  <section class="hero">
    <p class="eyebrow">Free tools</p>
    <h1>Make a resume or cover letter in your browser</h1>
    <p>Start with a resume or letter, then check the file and text limits on the employer’s form. No account or app needed.</p>
  </section>
  <section class="tool-grid" aria-label="Free JobHunter tools">
    <a class="tool-card" href="/tools/free-resume-maker/">
      <span>Resume</span>
      <strong>Free Resume Maker</strong>
      <p>Create a clean classic resume with sections for summary, skills, experience, education, and projects, then save it as a PDF.</p>
    </a>
    <a class="tool-card" href="/tools/resume-keyword-checker/">
      <span>Job description</span>
      <strong>Resume Keyword Checker</strong>
      <p>Compare the posting with your resume and review specific skill phrases. Both texts stay in your browser.</p>
    </a>
    <a class="tool-card" href="/tools/free-cover-letter-generator/">
      <span>Cover letter</span>
      <strong>Free Cover Letter Generator</strong>
      <p>Generate a practical cover letter from a template, then copy it into an application or document.</p>
    </a>
    <a class="tool-card" href="/guides/ai-cover-letter-generator-review-checklist/#cover-letter-character-counter">
      <span>Application text box</span>
      <strong>Cover Letter Character Counter</strong>
      <p>Compare 250- and 500-character examples and see how much room you have left for your draft.</p>
    </a>
    <a class="tool-card" href="/#autofill-test">
      <span>iPhone</span>
      <strong>Safari AutoFill Practice Form</strong>
      <p>Check the name, email and phone number your contact card fills before opening a real application.</p>
    </a>
  </section>
  <section class="app-cta">
    <div>
      <p class="eyebrow">More in the app</p>
      <h2>Use AI, more templates, and matched jobs on iPhone.</h2>
      <p>JobHunter adds AI cover letters, premium resume templates, job matching, application autofill, and tracking.</p>
    </div>
    <a href="${APP_STORE_URL}">Download the app now</a>
  </section>
</main>
${footer}
<script src="/acquisition.js" defer></script>
</body>
</html>
`;

const resumeEntries = (id, title, addLabel, entryLabel, fields) => {
  const card = (number = "") => `<fieldset class="resume-entry" data-resume-entry>
          <legend data-entry-title>${entryLabel}${number ? " " + number : ""}</legend>
          ${fields.trim()}
          <div class="resume-entry-actions">
            <button type="button" data-entry-action="up" disabled>Move up</button>
            <button type="button" data-entry-action="down" disabled>Move down</button>
            <button type="button" data-entry-action="remove" disabled>Remove</button>
          </div>
        </fieldset>`;
  return `<fieldset class="resume-section" data-resume-section="${id}" data-entry-label="${entryLabel}">
        <legend>${title}</legend>
        <div class="resume-entry-list">${card(1)}</div>
        <template>${card()}</template>
        <div class="resume-entry-actions">
          <button type="button" data-entry-action="add" disabled>Add ${addLabel}</button>
          <button type="button" data-entry-action="undo" hidden>Undo remove</button>
        </div>
      </fieldset>`;
};

const resumeTool = () => `${renderHead({
  title: "Free Resume Maker | Classic Resume Template | JobHunter",
  description:
    "Build and download a clean, single-column resume PDF in your browser. Free, with no account or app required.",
  pathname: "/tools/free-resume-maker/",
  styleVersion: "20261214-multi",
  schema: toolSchema(
    "Free Resume Maker",
    "Build and download a free single-column resume PDF in your browser without an account.",
    "/tools/free-resume-maker/",
    resumeFaqs
  )
})}
<body>
${header}
<main class="tool-shell">
  <section class="tool-hero">
    <p class="eyebrow">Free resume maker</p>
    <h1>Build a clean classic resume</h1>
    <p>Turn your notes or resume worksheet into a single-column PDF. No account, payment, or app download required. The form starts blank.</p>
    <button type="button" id="toggle-resume-example" aria-controls="resume-preview" disabled>Show a fictional example</button>
  </section>

  <section class="workspace resume-workspace">
    <form class="tool-form" id="resume-form">
      <fieldset>
        <legend>Basics</legend>
        <label>Full name <input name="name" dir="auto" autocomplete="name" required></label>
        <label>Professional title <input name="title" dir="auto" autocomplete="organization-title"></label>
        <label>Email <input name="email" dir="auto" type="email" autocomplete="email"></label>
        <label>Phone <input name="phone" dir="auto" autocomplete="tel"></label>
        <label>Location <input name="location" dir="auto" autocomplete="address-level2"></label>
        <label>LinkedIn or portfolio <input name="link" dir="auto" autocomplete="url"></label>
      </fieldset>

      <fieldset>
        <legend>Profile</legend>
        <label>Summary <textarea name="summary" dir="auto" rows="4"></textarea></label>
        <label>Skills <input name="skills" dir="auto" autocomplete="off"></label>
      </fieldset>

      ${resumeEntries("experience", "Work experience", "work experience", "Job", `
        <label>Role <input name="role" dir="auto" autocomplete="organization-title"></label>
        <label>Company <input name="company" dir="auto" autocomplete="organization"></label>
        <label>Location <input name="jobLocation" dir="auto" autocomplete="address-level2"></label>
        <div class="split">
          <label>Start <input name="startDate" dir="auto" autocomplete="off"></label>
          <label>End <input name="endDate" dir="auto" autocomplete="off"></label>
        </div>
        <label>Achievements <textarea name="bullets" dir="auto" rows="3" placeholder="One bullet per line"></textarea></label>
      `)}
      ${resumeEntries("education", "Education", "education", "Education", `
        <label>Degree <input name="degree" dir="auto" autocomplete="off"></label>
        <label>School <input name="school" dir="auto" autocomplete="off"></label>
        <label>Education dates <input name="educationDates" dir="auto" autocomplete="off"></label>
      `)}
      ${resumeEntries("projects", "Projects", "project", "Project", `
        <label>Project name <input name="projectName" dir="auto" autocomplete="off"></label>
        <label>Project summary <textarea name="projectSummary" dir="auto" rows="3"></textarea></label>
      `)}
      <p class="resume-preview-link"><a href="#resume-review">Review and export my resume</a></p>
      <p id="resume-entry-status" class="tool-visually-hidden" role="status"></p>
    </form>

    <aside class="preview-panel" id="resume-review" tabindex="-1" aria-label="Review and export resume">
      <div class="preview-actions">
        <button type="button" id="download-resume-pdf" aria-describedby="resume-export-status" disabled>Download as PDF</button>
        <button type="button" id="open-resume-print" aria-describedby="resume-export-status" hidden>Open print layout</button>
      </div>
      <p id="resume-export-status" role="status">Enter your name to enable PDF export.</p>
      <iframe id="resume-preview" title="Resume preview"></iframe>
    </aside>
  </section>

  <section class="tool-content">
    <p class="eyebrow">Resume guide</p>
    <h2>Build a resume that works in online applications</h2>
    <p>Use your notes to add the title, employer, dates, and one or two achievements for a role. Include education, a project, or volunteering if it shows relevant experience. Leave sections you don’t need blank. Review the preview and download a PDF when you’re happy with it. The fictional example is only a preview; it never fills in your form.</p>
    <p>Add as many jobs, education entries, or projects as you need. Use Move up and Move down to set their order in the preview and PDF.</p>
    <p>The classic template uses standard sections and a single-column reading order. That makes the document easier to scan and reduces common applicant-tracking-system problems caused by floating text boxes, decorative charts, tables, and information stored only inside images. A simple format cannot guarantee how every employer's parser behaves, so test the exported PDF in a real application and compare each imported field with the document.</p>
    <h2>Write evidence-focused experience bullets</h2>
    <p>A useful bullet explains what you did, where or for whom you did it, and what changed. Replace vague phrases such as “responsible for customer service” with accurate scope and outcomes: “Onboarded 60 customer accounts and created setup checklists that reduced repeated questions,” for example. Use numbers only when you can explain where they came from.</p>
    <p>Put the strongest relevant bullets first. A customer-success resume might lead with onboarding, product adoption, account communication, and renewal-risk work. A support-operations version might prioritize documentation, ticket workflows, quality, and process improvement. The underlying jobs and dates remain the same even when the emphasis changes.</p>
    <h2>Review the PDF before applying</h2>
    <p>Download the PDF, open it on the same iPhone you use for applications, and inspect every page. Check that no heading is stranded at the bottom, no line is clipped, links are readable, and the filename is professional. Select and copy text from the PDF to confirm that headings and experience appear in a sensible order.</p>
    <p>Save active files with clear role-family names, such as Alex-Johnson-Customer-Success-Resume.pdf. Move old versions out of the active folder so the iOS file picker does not tempt you to attach a stale document. Record which version you send with each application.</p>
    <h2>Use JobHunter when the form opens in Safari</h2>
    <p>The free maker is useful for a quick browser-based classic resume. JobHunter adds more templates, resume imports, matched jobs, reusable profile information, and an iPhone application workflow. After exporting, use the <a href="/guides/ats-friendly-resume-checklist/">ATS-friendly resume checklist</a>, learn how to <a href="/guides/attach-resume-from-iphone-safari/">attach the correct resume from Safari</a>, and keep <a href="/guides/tailor-resume-to-job-description-iphone/#organize-versions-by-role-family">role-family resume versions</a> organized.</p>
  </section>

  ${renderFaqs(resumeFaqs)}

  <section class="app-cta">
    <div>
      <p class="eyebrow">Need more templates?</p>
      <h2>Use Classic, Minimal, Modern, and Elegant templates in JobHunter.</h2>
      <p>The app also helps with resume imports, job matching, autofill, and AI cover letters from iPhone.</p>
    </div>
    <a href="${APP_STORE_URL}">Download the app now</a>
  </section>
</main>
${footer}
<script src="/tools/free-resume-maker/tool.js?v=20261214-multi"></script>
<script src="/acquisition.js" defer></script>
</body>
</html>
`;

const coverLetterTool = () => `${renderHead({
  title: "Free Cover Letter Generator | JobHunter",
  description:
    "Generate a free cover letter from a browser template by entering the job title, company, strengths, and reason for applying.",
  pathname: "/tools/free-cover-letter-generator/",
  schema: toolSchema(
    "Free Cover Letter Generator",
    "Generate a free cover letter from a browser template and copy it into your job application.",
    "/tools/free-cover-letter-generator/",
    coverFaqs
  )
})}
<body>
${header}
<main class="tool-shell">
  <section class="tool-hero">
    <p class="eyebrow">Free cover letter generator</p>
    <h1>Create a cover letter from a practical template</h1>
    <p>This free tool uses browser templates. For AI cover letters tailored from your profile and job details, use JobHunter on iPhone.</p>
    <a class="inline-cta" href="${APP_STORE_URL}">Use AI in the app</a>
  </section>

  <section class="workspace cover-workspace">
    <form class="tool-form" id="cover-form">
      <fieldset>
        <legend>Your details</legend>
        <label>Your name <input name="name" autocomplete="name" value="Alex Johnson"></label>
        <label>Your email <input name="email" type="email" autocomplete="email" value="alex@example.com"></label>
        <label>Your phone <input name="phone" autocomplete="tel" value="(555) 010-2030"></label>
      </fieldset>

      <fieldset>
        <legend>Target role</legend>
        <label>Job title <input name="jobTitle" autocomplete="organization-title" value="Customer Success Specialist"></label>
        <label>Company <input name="company" autocomplete="organization" value="Northwind Labs"></label>
        <label>Hiring manager <input name="manager" autocomplete="name" placeholder="Hiring Manager"></label>
      </fieldset>

      <fieldset>
        <legend>Letter content</legend>
        <label>Relevant experience <textarea name="experience" rows="3">4 years helping SaaS customers onboard, adopt new workflows, and resolve account issues quickly</textarea></label>
        <label>Top strengths <textarea name="strengths" rows="3">customer onboarding, account management, support operations, documentation, and cross-functional communication</textarea></label>
        <label>Why this company or role <textarea name="reason" rows="3">the role connects customer problem solving with process improvement and long-term customer success</textarea></label>
        <label>Template
          <select name="template">
            <option value="focused">Focused and direct</option>
            <option value="career-change">Career change or transferable skills</option>
          </select>
        </label>
      </fieldset>
    </form>

    <aside class="letter-panel">
      <div class="preview-actions">
        <button type="button" id="copy-cover-letter">Copy letter</button>
        <button type="button" id="download-cover-pdf">Download as PDF</button>
      </div>
      <textarea id="cover-output" rows="24" aria-label="Generated cover letter"></textarea>
    </aside>
  </section>

  <section class="tool-content">
    <p class="eyebrow">Cover letter guide</p>
    <h2>Turn the template into a specific application</h2>
    <p>The generated letter is a starting structure, not a finished claim about your background. Replace the example identity, employer, role, experience, strengths, and motivation before copying or downloading. Read the job description again and choose one central responsibility that you can support with real evidence.</p>
    <p>A focused letter usually needs three ideas: why this role makes sense, proof that you can contribute, and why this company or problem interests you. The form turns those inputs into a readable draft, but only you can verify whether the facts are true and the motivation is genuine.</p>
    <h2>Choose evidence instead of adjectives</h2>
    <p>Words such as passionate, dynamic, and hardworking are easy to generate and difficult to verify. Use a concrete example instead. Describe the customer group, project, process, or result that demonstrates the required capability. If the role values onboarding, explain the onboarding work you actually completed. If it values documentation, mention the material you created and how people used it.</p>
    <p>For entry-level applications, evidence can come from an internship, project, coursework, volunteering, or transferable customer-facing work. For a career change, translate the action and result into the new employer's language without pretending you already held the target title.</p>
    <h2>Make the company paragraph real</h2>
    <p>Review the official job page and company website. Mention an accurate product, customer, responsibility, or problem that connects to your direction. Avoid claims about culture, growth, or mission that you cannot verify. A single precise sentence is stronger than a paragraph of generic praise.</p>
    <p>Remove the company name as a test. If the whole letter could be sent unchanged to any employer, add one specific connection and confirm that the selected experience supports this particular role.</p>
    <h2>Run an accuracy and privacy review</h2>
    <p>Check the employer name, role title, hiring-manager name, dates, tools, years, results, and every number. Delete anything you would not be comfortable explaining in an interview. Do not include passwords, identification numbers, medical details, private account information, or confidential information from a current employer.</p>
    <p>The browser generator performs its template work locally and does not submit an application. You decide whether to copy the letter, download it, edit it elsewhere, or discard it. The employer receives it only when you add it to an application yourself.</p>
    <h2>Continue with a review-first workflow</h2>
    <p>Use the <a href="/guides/ai-cover-letter-generator-review-checklist/">cover-letter drafting and review guide</a> to prepare your evidence, compare a worked example and check the final wording. Use the <a href="/guides/career-change-cover-letter-structure/">career-change structure</a> when your previous title does not tell the whole story.</p>
  </section>

  ${renderFaqs(coverFaqs)}

  <section class="app-cta">
    <div>
      <p class="eyebrow">Want a tailored AI draft?</p>
      <h2>Use AI cover letters in JobHunter.</h2>
      <p>The app can draft cover letters from your saved profile and the role context, then you review and edit before sending.</p>
    </div>
    <a href="${APP_STORE_URL}">Download the app now</a>
  </section>
</main>
${footer}
<script src="/tools/free-cover-letter-generator/tool.js"></script>
<script src="/acquisition.js" defer></script>
</body>
</html>
`;

const css = `:root {
  color-scheme: light;
  --ink: #14213d;
  --muted: #526173;
  --line: #d9e1ea;
  --paper: #ffffff;
  --soft: #ffffff;
  --blue: #2364aa;
  --green: #2a9d8f;
  --gold: #f0b429;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: var(--ink);
  background: var(--paper);
  line-height: 1.55;
}
a { color: inherit; }
.site-header,
.site-footer {
  max-width: 1180px;
  margin: 0 auto;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.site-header { border-bottom: 1px solid var(--line); }
.site-footer { border-top: 1px solid var(--line); color: var(--muted); }
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  text-decoration: none;
}
.brand img { border-radius: 10px; }
nav { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
nav a { color: var(--muted); font-weight: 700; text-decoration: none; }
.download-link,
.inline-cta,
.app-cta a,
button {
  background: var(--ink);
  color: #fff;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 8px;
  border: 0;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  cursor: pointer;
}
.tools-shell,
.tool-shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 40px 24px 72px;
}
.hero,
.tool-hero {
  max-width: 820px;
  padding: 28px 0 30px;
}
.eyebrow {
  color: var(--blue);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0 0 10px;
}
h1 {
  font-size: clamp(2.25rem, 5vw, 4.75rem);
  line-height: 1.03;
  letter-spacing: 0;
  margin: 0 0 18px;
}
h2 {
  font-size: clamp(1.45rem, 3vw, 2.5rem);
  line-height: 1.12;
  letter-spacing: 0;
  margin: 0 0 12px;
}
p { margin: 0 0 18px; }
.hero p,
.tool-hero p,
.app-cta p,
.tool-card p {
  color: var(--muted);
  font-size: 1.04rem;
}
.tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  margin: 26px 0 46px;
}
.tool-card {
  display: block;
  min-height: 210px;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 22px;
  background: var(--soft);
  text-decoration: none;
}
.tool-card span {
  display: block;
  color: var(--green);
  font-size: 0.78rem;
  font-weight: 800;
  margin-bottom: 10px;
  text-transform: uppercase;
}
.tool-card strong {
  display: block;
  font-size: 1.18rem;
  line-height: 1.25;
  margin-bottom: 10px;
}
.workspace {
  display: grid;
  grid-template-columns: minmax(300px, 420px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  margin-top: 20px;
}
.tool-form {
  display: grid;
  gap: 18px;
}
fieldset {
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 18px;
  margin: 0;
  background: #fff;
}
legend {
  padding: 0 6px;
  font-weight: 800;
}
label {
  display: grid;
  gap: 7px;
  color: var(--ink);
  font-size: 0.92rem;
  font-weight: 700;
  margin: 0 0 13px;
}
input,
textarea,
select {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 10px 12px;
  font: inherit;
  color: var(--ink);
  background: #fff;
}
textarea { resize: vertical; }
.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.preview-panel,
.letter-panel {
  position: sticky;
  top: 18px;
}
.preview-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.resume-section,
.resume-entry { min-inline-size: 0; }
.resume-entry-list { display: grid; gap: 12px; }
.resume-entry {
  background: #f8fafc;
  padding: 12px;
}
.resume-entry-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.resume-section > .resume-entry-actions { margin-top: 12px; }
.resume-entry-actions button {
  min-height: 44px;
  padding: 7px 10px;
  border: 1px solid var(--line);
  background: #fff;
  color: var(--ink);
  font-size: .88rem;
}
.resume-entry-actions button[data-entry-action="add"] {
  background: var(--ink);
  color: #fff;
}
.resume-entry-actions button:disabled { opacity: .5; cursor: default; }
.resume-entry-actions [hidden] { display: none; }
.resume-entry-actions button:focus-visible,
.resume-preview-link a:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
.resume-preview-link { margin: 0; font-weight: 700; }
.tool-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 860px) {
  .resume-workspace { grid-template-columns: minmax(0, 1fr); }
  .resume-workspace input, .resume-workspace textarea { font-size: 16px; }
}
#resume-preview {
  width: 100%;
  min-height: 780px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
}
#cover-output {
  min-height: 680px;
  line-height: 1.6;
}
.app-cta {
  margin-top: 46px;
  border-left: 6px solid var(--gold);
  background: #fff8e7;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
}
.tool-content {
  max-width: 820px;
  margin-top: 54px;
}
.tool-content h2 { margin-top: 34px; }
.tool-content a { color: var(--blue); font-weight: 800; }
.faq-content details {
  border-top: 1px solid var(--line);
  padding: 16px 0;
}
.faq-content details:last-child { border-bottom: 1px solid var(--line); }
.faq-content summary { cursor: pointer; font-weight: 800; }
.faq-content details p { color: var(--muted); margin: 12px 0 0; }
.app-cta p:last-child { margin-bottom: 0; }
@media (max-width: 860px) {
  .site-header,
  .site-footer,
  .app-cta {
    align-items: flex-start;
    flex-direction: column;
  }
  .workspace {
    grid-template-columns: 1fr;
  }
  .preview-panel,
  .letter-panel {
    position: static;
  }
  #resume-preview {
    min-height: 620px;
  }
}
`;

const resumeJs = await readFile(new URL("./resume-tool.js", import.meta.url), "utf8");

const coverJs = `const form = document.querySelector("#cover-form");
const output = document.querySelector("#cover-output");
const copyButton = document.querySelector("#copy-cover-letter");
const downloadButton = document.querySelector("#download-cover-pdf");

const value = (name) => new FormData(form).get(name)?.toString().trim() || "";

const sentence = (text, fallback) => (text || fallback).replace(/[.\\s]+$/, "");

const focusedTemplate = () => {
  const manager = value("manager") || "Hiring Manager";
  const name = value("name") || "Your Name";
  const jobTitle = value("jobTitle") || "the open role";
  const company = value("company") || "your company";
  const experience = sentence(value("experience"), "my background aligns with the responsibilities in the posting");
  const strengths = sentence(value("strengths"), "clear communication, ownership, and practical problem solving");
  const reason = sentence(value("reason"), "the role is a strong match for the kind of work I want to do next");
  const contact = [value("email"), value("phone")].filter(Boolean).join(" | ");
  return "Dear " + manager + ",\\n\\n" +
    "I am excited to apply for the " + jobTitle + " role at " + company + ". I bring " + experience + ", and I am confident I can contribute quickly to the team.\\n\\n" +
    "In my recent work, I have built strengths in " + strengths + ". Those strengths match the needs of this role because " + reason + ".\\n\\n" +
    "I would welcome the chance to discuss how my background can support " + company + "'s goals. Thank you for your time and consideration.\\n\\n" +
    "Sincerely,\\n" + name + (contact ? "\\n" + contact : "");
};

const careerChangeTemplate = () => {
  const manager = value("manager") || "Hiring Manager";
  const name = value("name") || "Your Name";
  const jobTitle = value("jobTitle") || "the open role";
  const company = value("company") || "your company";
  const experience = sentence(value("experience"), "experience that connects closely to the role's responsibilities");
  const strengths = sentence(value("strengths"), "communication, follow-through, learning quickly, and solving practical problems");
  const reason = sentence(value("reason"), "the role gives me a strong way to apply my transferable experience in a focused direction");
  const contact = [value("email"), value("phone")].filter(Boolean).join(" | ");
  return "Dear " + manager + ",\\n\\n" +
    "I am applying for the " + jobTitle + " role at " + company + " because it connects strongly with the direction of my career. While my path may not be a traditional one, I bring " + experience + ".\\n\\n" +
    "My strongest transferable skills are " + strengths + ". I am especially interested in this opportunity because " + reason + ".\\n\\n" +
    "I would appreciate the opportunity to discuss how my background and motivation can add value to " + company + ". Thank you for considering my application.\\n\\n" +
    "Sincerely,\\n" + name + (contact ? "\\n" + contact : "");
};

const render = () => {
  output.value = value("template") === "career-change" ? careerChangeTemplate() : focusedTemplate();
};

const pdfEscape = (value) => String(value || "")
  .normalize("NFKD")
  .replace(/[^\\x09\\x0a\\x0d\\x20-\\x7e]/g, "")
  .replaceAll(String.fromCharCode(92), String.fromCharCode(92) + String.fromCharCode(92))
  .replaceAll("(", String.fromCharCode(92) + "(")
  .replaceAll(")", String.fromCharCode(92) + ")")
  .replaceAll(String.fromCharCode(13), " ")
  .replaceAll(String.fromCharCode(10), " ");

const wrapText = (text, maxChars) => {
  const words = String(text || "").split(/\\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    if (!line) {
      line = word;
    } else if ((line + " " + word).length <= maxChars) {
      line += " " + word;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
};

const createPdf = (pages) => {
  const objects = [];
  const addObject = (body) => {
    objects.push(body);
    return objects.length;
  };
  const catalogId = addObject("<< /Type /Catalog /Pages 2 0 R >>");
  const pagesId = addObject("");
  const regularFontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const pageIds = [];

  for (const commands of pages) {
    const stream = commands.join("\\n");
    const contentId = addObject("<< /Length " + stream.length + " >>\\nstream\\n" + stream + "\\nendstream");
    const pageId = addObject("<< /Type /Page /Parent " + pagesId + " 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 " + regularFontId + " 0 R >> >> /Contents " + contentId + " 0 R >>");
    pageIds.push(pageId);
  }

  objects[pagesId - 1] = "<< /Type /Pages /Kids [" + pageIds.map((id) => id + " 0 R").join(" ") + "] /Count " + pageIds.length + " >>";

  let pdf = "%PDF-1.4\\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += index + 1 + " 0 obj\\n" + object + "\\nendobj\\n";
  });

  const xrefOffset = pdf.length;
  pdf += "xref\\n0 " + (objects.length + 1) + "\\n0000000000 65535 f \\n";
  offsets.slice(1).forEach((offset) => {
    pdf += String(offset).padStart(10, "0") + " 00000 n \\n";
  });
  pdf += "trailer\\n<< /Size " + (objects.length + 1) + " /Root " + catalogId + " 0 R >>\\nstartxref\\n" + xrefOffset + "\\n%%EOF";
  return pdf;
};

const downloadPdf = (filename, pdf) => {
  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const buildCoverLetterPdf = () => {
  const pages = [[]];
  let y = 738;
  const margin = 72;
  const maxChars = 82;
  const current = () => pages[pages.length - 1];
  const newPage = () => {
    pages.push([]);
    y = 738;
  };
  const addLine = (line) => {
    if (y < 72) newPage();
    current().push("BT /F1 12 Tf 1 0 0 1 " + margin + " " + y.toFixed(1) + " Tm (" + pdfEscape(line) + ") Tj ET");
    y -= 18;
  };
  output.value.split("\\n").forEach((paragraph) => {
    if (!paragraph.trim()) {
      y -= 12;
      return;
    }
    wrapText(paragraph, maxChars).forEach(addLine);
    y -= 10;
  });
  return createPdf(pages);
};

form.addEventListener("input", render);
copyButton.addEventListener("click", async () => {
  await navigator.clipboard.writeText(output.value);
  copyButton.textContent = "Copied";
  setTimeout(() => { copyButton.textContent = "Copy letter"; }, 1200);
});
downloadButton.addEventListener("click", () => downloadPdf("jobhunter-cover-letter.pdf", buildCoverLetterPdf()));
render();
`;

await write("/tools/", toolsIndex());
await write("/tools/resume-keyword-checker/", keywordTool());
await write("/tools/free-resume-maker/", resumeTool());
await write("/tools/free-cover-letter-generator/", coverLetterTool());
await writeFile(path.join(OUTPUT_DIR, "tools", "tool.css"), css);
await writeFile(path.join(OUTPUT_DIR, "tools", "free-resume-maker", "tool.js"), resumeJs);
await writeFile(path.join(OUTPUT_DIR, "tools", "free-cover-letter-generator", "tool.js"), coverJs);

console.log("Built free tool pages.");
