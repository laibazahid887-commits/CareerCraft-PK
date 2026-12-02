
export function downloadPortfolioHTML(portfolioData) {
  if (!portfolioData) {
    throw new Error("Portfolio data is not available.");
  }

  const escapeHTML = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[char];
    });

  const getText = (value) =>
    escapeHTML(
      typeof value === "string"
        ? value
        : value?.name || value?.title || ""
    );

  const skills = Array.isArray(portfolioData.skills)
    ? portfolioData.skills
    : [];

  const projects = Array.isArray(portfolioData.projects)
    ? portfolioData.projects
    : [];

  const experience = Array.isArray(portfolioData.experience)
    ? portfolioData.experience
    : [];

  const education = Array.isArray(portfolioData.education)
    ? portfolioData.education
    : [];

  const contact = portfolioData.contact || {};

  const skillHTML = skills
    .map((skill) => `<span class="skill">${getText(skill)}</span>`)
    .join("");

  const projectHTML = projects
    .map((project) => {
      const title = getText(project);
      const description =
        typeof project === "object" && project !== null
          ? escapeHTML(project.description || project.details || "")
          : "";

      return `
        <article class="card">
          <h3>${title}</h3>
          <p>${description}</p>
        </article>
      `;
    })
    .join("");

  const experienceHTML = experience
    .map((item) => {
      const title =
        typeof item === "string"
          ? getText(item)
          : escapeHTML(
              item?.role || item?.title || item?.position || "Experience"
            );

      const description =
        typeof item === "object" && item !== null
          ? escapeHTML(item.description || item.company || "")
          : "";

      return `
        <article class="card">
          <h3>${title}</h3>
          <p>${description}</p>
        </article>
      `;
    })
    .join("");

  const educationHTML = education
    .map((item) => {
      const title =
        typeof item === "string"
          ? getText(item)
          : escapeHTML(
              item?.degree || item?.title || item?.name || "Education"
            );

      const description =
        typeof item === "object" && item !== null
          ? escapeHTML(item.institution || item.description || "")
          : "";

      return `
        <article class="card">
          <h3>${title}</h3>
          <p>${description}</p>
        </article>
      `;
    })
    .join("");

  const contactHTML = [
    contact.email && `<p>Email: ${escapeHTML(contact.email)}</p>`,
    contact.phone && `<p>Phone: ${escapeHTML(contact.phone)}</p>`,
    contact.location && `<p>Location: ${escapeHTML(contact.location)}</p>`,
    contact.linkedin &&
      `<p>LinkedIn: <a href="${escapeHTML(contact.linkedin)}">${escapeHTML(contact.linkedin)}</a></p>`,
    contact.website &&
      `<p>Website: <a href="${escapeHTML(contact.website)}">${escapeHTML(contact.website)}</a></p>`,
  ]
    .filter(Boolean)
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${escapeHTML(portfolioData.tagline || portfolioData.about || "Personal Portfolio")}">
  <title>${escapeHTML(portfolioData.name || "My Portfolio")} | Portfolio</title>

  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      font-family: Arial, Helvetica, sans-serif;
      background: #f8fafc;
      color: #142033;
      line-height: 1.7;
    }

    a {
      color: inherit;
    }

    .hero {
      min-height: 500px;
      padding: 30px 8%;
      background: #142033;
      color: #fff;
    }

    nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 20px;
    }

    nav strong {
      font-size: 21px;
    }

    nav div {
      display: flex;
      flex-wrap: wrap;
      gap: 22px;
    }

    nav a {
      color: #dce5ef;
      text-decoration: none;
      font-size: 14px;
    }

    .hero-content {
      max-width: 760px;
      margin: 110px auto 80px;
      text-align: center;
    }

    .eyebrow {
      color: #65d6c7;
      font-size: 12px;
      font-weight: bold;
      letter-spacing: 3px;
      text-transform: uppercase;
    }

    h1 {
      margin: 15px 0;
      font-size: clamp(38px, 7vw, 68px);
      line-height: 1.15;
    }

    .hero h2 {
      color: #65d6c7;
      font-size: 24px;
      font-weight: 500;
    }

    .tagline {
      margin: 20px auto;
      color: #dce5ef;
      max-width: 600px;
    }

    .hero-button {
      display: inline-block;
      margin-top: 20px;
      padding: 12px 25px;
      border-radius: 6px;
      background: #65d6c7;
      color: #142033;
      text-decoration: none;
      font-weight: bold;
    }

    .section {
      max-width: 1050px;
      margin: auto;
      padding: 75px 25px;
    }

    .section h2 {
      margin: 8px 0 22px;
      font-size: 34px;
    }

    .section > p:not(.eyebrow) {
      color: #596579;
    }

    .skills {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .skill {
      padding: 10px 18px;
      border: 1px solid #dce3eb;
      border-radius: 6px;
      background: #fff;
      font-size: 14px;
    }

    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
    }

    .card {
      padding: 25px;
      border: 1px solid #e4eaf0;
      border-radius: 10px;
      background: #fff;
    }

    .card h3 {
      margin-bottom: 10px;
      font-size: 19px;
    }

    .card p {
      color: #687386;
      font-size: 14px;
    }

    .contact {
      background: #eaf0f5;
      border-radius: 12px;
    }

    .contact a {
      color: #087f78;
      overflow-wrap: anywhere;
    }

    .contact p {
      margin: 10px 0;
    }

    footer {
      padding: 25px;
      background: #142033;
      color: #dce5ef;
      text-align: center;
      font-size: 13px;
    }

    @media (max-width: 600px) {
      .hero {
        padding: 25px 6%;
      }

      nav {
        align-items: flex-start;
        flex-direction: column;
      }

      nav div {
        gap: 12px;
      }

      .hero-content {
        margin: 75px auto;
        text-align: left;
      }

      .section {
        padding: 50px 20px;
      }

      .section h2 {
        font-size: 28px;
      }
    }
  </style>
</head>

<body>
  <header class="hero">
    <nav>
      <strong>${escapeHTML(portfolioData.name || "My Portfolio")}</strong>
      <div>
        <a href="#about">About</a>
        <a href="#skills">Skills</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
      </div>
    </nav>

    <div class="hero-content">
      <p class="eyebrow">Hello, I'm</p>
      <h1>${escapeHTML(portfolioData.name || "Your Name")}</h1>
      <h2>${escapeHTML(portfolioData.title || "Professional Title")}</h2>
      <p class="tagline">${escapeHTML(portfolioData.tagline || "")}</p>
      <a class="hero-button" href="#projects">Explore My Work</a>
    </div>
  </header>

  <main>
    <section class="section" id="about">
      <p class="eyebrow">Get to know me</p>
      <h2>About Me</h2>
      <p>${escapeHTML(portfolioData.about || "")}</p>
    </section>

    <section class="section" id="skills">
      <p class="eyebrow">What I work with</p>
      <h2>My Skills</h2>
      <div class="skills">${skillHTML}</div>
    </section>

    <section class="section" id="projects">
      <p class="eyebrow">My work</p>
      <h2>Featured Projects</h2>
      <div class="cards">${projectHTML}</div>
    </section>

    <section class="section" id="experience">
      <p class="eyebrow">My journey</p>
      <h2>Experience</h2>
      <div class="cards">${experienceHTML}</div>
    </section>

    <section class="section" id="education">
      <p class="eyebrow">My education</p>
      <h2>Education</h2>
      <div class="cards">${educationHTML}</div>
    </section>

    <section class="section contact" id="contact">
      <p class="eyebrow">Let's connect</p>
      <h2>Contact Me</h2>
      ${contactHTML}
    </section>
  </main>

  <footer>
    © ${new Date().getFullYear()} ${escapeHTML(portfolioData.name || "My Portfolio")}. All rights reserved.
  </footer>
</body>
</html>`;

  const blob = new Blob([html], {
    type: "text/html;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  const fileName = (portfolioData.name || "my-portfolio")
    .trim()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "my-portfolio";

  link.href = url;
  link.download = `${fileName}-portfolio.html`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}
