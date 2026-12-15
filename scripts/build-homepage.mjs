import { writeFile } from "node:fs/promises";
import path from "node:path";
import { guidePlans } from "../content/seo-plan.mjs";

const SITE_URL = "https://appjobhunter.com";
const APP_STORE_URL = "https://apps.apple.com/app/apple-store/id6645735955?pt=120006398&ct=lanlanding&mt=8";
const APP_ICON = `${SITE_URL}/images/app-icon.png`;
const HERO_SCREENSHOT = "/public/ios/iphone/1125x2436/en/02-hero.png";
const SCREENSHOTS = [
  {
    src: HERO_SCREENSHOT,
    alt: "JobHunter iPhone application autofill screenshot"
  },
  {
    src: "/public/ios/iphone/1125x2436/en/03-device-bottom.png",
    alt: "JobHunter saved profile and application answers screenshot"
  },
  {
    src: "/public/ios/iphone/1125x2436/en/04-device-top.png",
    alt: "JobHunter resume maker screenshot"
  },
  {
    src: "/public/ios/iphone/1125x2436/en/05-device-bottom.png",
    alt: "JobHunter resume attachment workflow screenshot"
  },
  {
    src: "/public/ios/iphone/1125x2436/en/06-two-devices.png",
    alt: "JobHunter iPhone job search workflow screenshot"
  },
  {
    src: "/public/ios/iphone/1125x2436/en/07-device-top.png",
    alt: "JobHunter AI cover letter workflow screenshot"
  }
];

const schema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/#software`,
  name: "JobHunter",
  alternateName: "Resume Maker: JobHunter",
  applicationCategory: "BusinessApplication",
  operatingSystem: "iOS",
  url: SITE_URL,
  downloadUrl: APP_STORE_URL,
  image: APP_ICON,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock"
  },
  publisher: {
    "@type": "Organization",
    name: "JobHunter",
    url: SITE_URL,
    sameAs: [
      "https://apps.apple.com/app/apple-store/id6645735955",
      "https://github.com/mahmoudashraf93/job-hunter-landing"
    ]
  }
};

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>JobHunter | Autofill Job Applications on iPhone</title>
  <meta name="description" content="Fill job applications in Safari with your saved profile, attach a resume and review each answer. Try a practice form or make a free resume in your browser.">
  <link rel="canonical" href="${SITE_URL}/">
  <meta name="apple-itunes-app" content="app-id=6645735955">
  <meta property="og:type" content="website"><meta property="og:title" content="JobHunter | Autofill Job Applications on iPhone"><meta property="og:description" content="Fill job applications in Safari with your saved profile, attach a resume and review each answer. Try a practice form or make a free resume in your browser."><meta property="og:url" content="${SITE_URL}/"><meta property="og:image" content="${APP_ICON}">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="JobHunter | Autofill Job Applications on iPhone"><meta name="twitter:description" content="Fill job applications in Safari with your saved profile, attach a resume and review each answer. Try a practice form or make a free resume in your browser."><meta name="twitter:image" content="${APP_ICON}">
  <link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32x32.png"><link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
  <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/home.css">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="header wrap">
  <a class="brand" href="/" aria-label="JobHunter home"><img src="/images/app-icon.png" width="40" height="40" alt=""><span>JobHunter</span></a>
  <nav aria-label="Primary"><a href="/guides/">Guides</a><a href="/tools/">Free tools</a><a class="button button-small" href="${APP_STORE_URL}"><img src="/images/ui/apple.svg" alt=""> Get the app</a></nav>
</header>
<main id="main">
  <section class="hero wrap" aria-labelledby="hero-title">
    <p class="eyebrow">JobHunter for Safari</p>
    <h1 id="hero-title">Autofill job applications<br>on your iPhone.</h1>
    <p class="hero-copy">Use JobHunter’s Safari extension to fill supported fields from your saved profile and attach your resume. Review the answers and submit when you’re ready.</p>
    <a class="button hero-button" href="${APP_STORE_URL}"><img src="/images/ui/apple.svg" alt=""> Get JobHunter on the App Store <img class="arrow" src="/images/home/arrow-right.svg" alt=""></a>
    <a class="practice-link" href="#autofill-test">Try the Safari AutoFill practice form</a>
    <img class="hero-image" src="/images/home/hero.webp" width="1536" height="1024" alt="Illustration of JobHunter's job search, autofill and application tracker on iPhone">
  </section>
  <section class="journey wrap" aria-label="Your application journey">
    <a class="step" href="/guides/find-top-remote-jobs-iphone/"><span class="icon"><img src="/images/home/search.svg" alt=""></span><strong>Search</strong><span>Find relevant jobs by title, company, or location.</span></a>
    <a class="step" href="/tools/free-resume-maker/"><span class="icon"><img src="/images/home/file-text.svg" alt=""></span><strong>Prepare</strong><span>Get your resume and details ready to apply.</span></a>
    <a class="step" href="/guides/autofill-job-applications-iphone/"><span class="icon"><img src="/images/home/send.svg" alt=""></span><strong>Apply</strong><span>Fill forms faster, then review and submit yourself.</span></a>
    <a class="step" href="/guides/ten-minute-job-application-workflow/"><span class="icon"><img src="/images/home/chart-bar.svg" alt=""></span><strong>Track</strong><span>Keep tabs on your progress from application to offer.</span></a>
  </section>
  <section class="autofill-test wrap" id="autofill-test" aria-labelledby="practice-title">
    <div>
      <p class="eyebrow">Practice form</p>
      <h2 id="practice-title">Test Safari AutoFill before you apply.</h2>
      <p>On iPhone, open this page in Safari, tap the first field and look for <strong>AutoFill Contact</strong> above the keyboard. Check which email and phone number Safari picked.</p>
      <p>Missing a suggestion? In Settings, open Apps → Safari → AutoFill. Turn on Use Contact Info and choose your card under My Info.</p>
      <a href="/guides/autofill-job-applications-iphone/">Troubleshoot Safari AutoFill on job applications</a>
      <p>Need to attach a resume too? <a href="/guides/autofill-job-applications-iphone/#jobhunter-safari">Set up JobHunter in Safari</a>.</p>
    </div>
    <form method="dialog" aria-label="Contact AutoFill practice" aria-describedby="practice-note">
      <label>Full name<input type="text" id="full-name" autocomplete="name" placeholder="Alex Morgan"></label>
      <label>Email address<input type="email" id="email" autocomplete="email" placeholder="alex@example.com"></label>
      <label>Phone number<input type="tel" id="phone" autocomplete="tel" placeholder="(202) 555-0146"></label>
      <p id="practice-note">This tests Safari’s built-in contact feature. No app is required. This page doesn’t send or save your entries.</p>
      <button type="reset" class="outline-button">Clear fields</button>
    </form>
  </section>
  <section class="section guide-section wrap" id="guides" aria-labelledby="guides-title">
    <div class="guide-heading"><div><p class="eyebrow">JobHunter guides</p><h2 id="guides-title">Practical guides for<br> every step of the journey.</h2><p>Find the right opportunities, prepare stronger applications, and stay organized from your iPhone.</p></div><a class="outline-button" href="/guides/">View all guides <img src="/images/home/arrow-right.svg" alt=""></a></div>
    <div class="stories">
      <a class="story featured" href="/guides/autofill-job-applications-iphone/"><img class="story-image" src="/images/home/autofill.webp" alt="" width="1600" height="900"><div class="story-body"><span class="story-type">Featured guide · Autofill</span><h3>How to Autofill Job Applications on iPhone</h3><p>Set up Safari AutoFill, understand which fields it supports, and fix missing or incorrect suggestions.</p><span class="read-link">Read guide <img src="/images/home/arrow-right.svg" alt=""></span></div></a>
      <div class="story-stack">
        <a class="story" href="/guides/ats-friendly-resume-checklist/"><img class="story-image" src="/images/home/resume.webp" alt="" width="1600" height="900" loading="lazy"><div class="story-body"><span class="story-type">Resume builder</span><h3>ATS-Friendly Resume Checklist: Format and Parsing Checks</h3><p>Check your resume's format, reading order, dates, and relevant skills.</p><span class="read-link">Read guide <img src="/images/home/arrow-right.svg" alt=""></span></div></a>
        <a class="story" href="/guides/find-top-remote-jobs-iphone/"><img class="story-image" src="/images/home/remote.webp" alt="" width="1600" height="900" loading="lazy"><div class="story-body"><span class="story-type">Job matching</span><h3>How to Find Remote Jobs on iPhone: Location and Fit Checks</h3><p>Find remote roles and check location, working hours, and employer details.</p><span class="read-link">Read guide <img src="/images/home/arrow-right.svg" alt=""></span></div></a>
      </div>
    </div>
  </section>
  <section class="extras wrap" aria-labelledby="tools-title"><div><p class="eyebrow">Free tools</p><h2 id="tools-title">Make your next application easier.</h2><p>Create a resume or draft a cover letter right in your browser.</p></div><div class="tool-links"><a href="/tools/free-resume-maker/">Free Resume Maker <img src="/images/home/arrow-right.svg" alt=""></a><a href="/tools/free-cover-letter-generator/">Free Cover Letter Generator <img src="/images/home/arrow-right.svg" alt=""></a><a href="/guides/ai-cover-letter-generator-review-checklist/#cover-letter-character-counter">Check your cover letter length <img src="/images/home/arrow-right.svg" alt=""></a><a href="/tools/">Explore all free tools <img src="/images/home/arrow-right.svg" alt=""></a></div></section>
  <section class="final-cta"><div class="wrap"><p class="eyebrow">Your next step starts here</p><h2>Ready to find your next opportunity?</h2><p>Get JobHunter on your iPhone and put the application journey in your hands.</p><a class="button" href="${APP_STORE_URL}"><img src="/images/ui/apple.svg" alt=""> Get JobHunter on the App Store <img class="arrow" src="/images/home/arrow-right.svg" alt=""></a><p class="cta-note">Free to download · Optional in-app purchases</p></div></section>
</main>
<footer class="footer wrap"><div><a class="brand" href="/"><img src="/images/app-icon.png" width="36" height="36" alt=""><span>JobHunter</span></a><p>A better job search, in your pocket.</p></div><nav aria-label="Footer"><a href="/guides/">Guides</a><a href="/tools/">Free tools</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="${APP_STORE_URL}">App Store</a></nav><p>© 2026 JobHunter</p></footer>
<script src="/acquisition.js" defer></script>
</body>
</html>
`;

await writeFile(path.join(process.cwd(), "index.html"), html);
console.log("Built static homepage.");
