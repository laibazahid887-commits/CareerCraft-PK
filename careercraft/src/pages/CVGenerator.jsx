
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import DOMPurify from "dompurify";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import { useAuth } from "../context/AuthContext";
import { getProfile } from "../services/profileService";
import "./CVGenerator.css";
import { generatePortfolio } from "../services/portfolioService";
import { downloadPortfolioHTML } from "../services/portfolioDownloadService";

const emptyCV = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  portfolio: "",
  jobTitle: "",
  summary: "",
  education: "",
  experience: "",
  skills: "",
  projects: "",
};

const DRAFT_KEY = "careerCraftCVDraft";

const templates = [
  {
    id: "classic",
    name: "Classic Professional",
    description: "Traditional, structured, and ATS-friendly.",
  },
  {
    id: "teal",
    name: "Modern Teal",
    description: "A two-column CV with a dedicated sidebar.",
  },
  {
    id: "minimal",
    name: "Minimal Black & White",
    description: "Simple typography and minimal decoration.",
  },
  {
    id: "developer",
    name: "Developer Portfolio",
    description: "Puts technical skills and projects first.",
  },
  {
    id: "ats",
    name: "ATS Professional",
    description: "A clean, single-column layout for job applications.",
  },
  {
    id: "software",
    name: "Software Engineer",
    description: "Highlights technical skills, projects, and experience.",
  },
  {
    id: "graduate",
    name: "Graduate & Internship",
    description: "Prioritizes education, projects, and relevant skills.",
  },
];

const colorPalettes = {
  default: {
    name: "Template default",
    primary: null,
    accent: null,
  },
  navy: {
    name: "Navy Blue",
    primary: "#172B4D",
    accent: "#4776B8",
  },
  teal: {
    name: "Teal",
    primary: "#0F6964",
    accent: "#0F9D91",
  },
  purple: {
    name: "Purple",
    primary: "#392F70",
    accent: "#7959C7",
  },
  burgundy: {
    name: "Burgundy",
    primary: "#762C45",
    accent: "#C15B78",
  },
  forest: {
    name: "Forest Green",
    primary: "#23372D",
    accent: "#71977C",
  },
  monochrome: {
    name: "Black & Grey",
    primary: "#282828",
    accent: "#777777",
  },
};

const templateColors = {
  classic: {
    primary: [23, 43, 77],
    accent: [15, 130, 122],
  },
  teal: {
    primary: [15, 105, 100],
    accent: [15, 157, 145],
  },
  minimal: {
    primary: [40, 40, 40],
    accent: [80, 80, 80],
  },
  developer: {
    primary: [57, 47, 112],
    accent: [91, 75, 196],
  },
  ats: {
    primary: [31, 41, 55],
    accent: [75, 85, 99],
  },
  software: {
    primary: [22, 78, 99],
    accent: [8, 145, 178],
  },
  graduate: {
    primary: [55, 65, 81],
    accent: [180, 83, 9],
  },
};

const richTextFields = new Set([
  "summary",
  "education",
  "experience",
  "projects",
]);

function hexToRgb(hex) {
  const value = hex.replace("#", "");

  return [0, 2, 4].map((index) =>
    parseInt(value.slice(index, index + 2), 16)
  );
}

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeEditorContent(value) {
  if (!value) return "";

  const text = String(value);

  if (/<\/?[a-z][\s\S]*>/i.test(text)) {
    return DOMPurify.sanitize(text);
  }

  return text
    .split(/\r?\n/)
    .map((line) => `<p>${escapeHTML(line) || "<br>"}</p>`)
    .join("");
}

function htmlToPlainText(value) {
  if (!value) return "";

  const safeHTML = DOMPurify.sanitize(String(value));

  const parsed = new DOMParser().parseFromString(
    safeHTML,
    "text/html"
  );

  function readNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || "";
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    const tag = node.tagName.toLowerCase();

    if (tag === "br") return "\n";

    const content = Array.from(node.childNodes)
      .map(readNode)
      .join("");

    if (tag === "li") {
      return `• ${content.trim()}\n`;
    }

    if (["p", "div", "h1", "h2", "h3", "h4"].includes(tag)) {
      return `${content.trim()}\n`;
    }

    return content;
  }

  return Array.from(parsed.body.childNodes)
    .map(readNode)
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function RichTextField({ value, onChange, placeholder }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: normalizeEditorContent(value),
    immediatelyRender: false,

    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    },

    editorProps: {
      attributes: {
        class: "cv-rich-editor-content",
        "aria-label": placeholder || "CV text editor",
        "data-placeholder": placeholder || "Write here...",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;

    const normalizedValue = normalizeEditorContent(value);

    if (normalizedValue && normalizedValue !== editor.getHTML()) {
      editor.commands.setContent(normalizedValue);
    } else if (!normalizedValue && editor.getText().length > 0) {
      editor.commands.clearContent();
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="cv-rich-editor-loading">
        Loading text editor...
      </div>
    );
  }

  const buttons = [
    {
      label: "Bold",
      text: <strong>B</strong>,
      active: editor.isActive("bold"),
      action: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      text: <em>I</em>,
      active: editor.isActive("italic"),
      action: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Bullet list",
      text: "• List",
      active: editor.isActive("bulletList"),
      action: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Numbered list",
      text: "1. List",
      active: editor.isActive("orderedList"),
      action: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "Heading",
      text: "H",
      active: editor.isActive("heading", { level: 3 }),
      action: () =>
        editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      label: "Paragraph",
      text: "P",
      active: editor.isActive("paragraph"),
      action: () => editor.chain().focus().setParagraph().run(),
    },
  ];

  return (
    <div className="cv-rich-editor">
      <div
        className="cv-rich-toolbar"
        role="toolbar"
        aria-label="Text formatting"
      >
        {buttons.map((button) => (
          <button
            key={button.label}
            type="button"
            title={button.label}
            aria-label={button.label}
            aria-pressed={button.active}
            className={button.active ? "is-active" : ""}
            onMouseDown={(event) => event.preventDefault()}
            onClick={button.action}
          >
            {button.text}
          </button>
        ))}
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}

function CVGenerator() {
  const { user } = useAuth();

  const storageKey = `${DRAFT_KEY}_${user?.id || user?.email || "user"}`;

  const [formData, setFormData] = useState(emptyCV);
  const [selectedTemplate, setSelectedTemplate] = useState("classic");
  const [selectedPalette, setSelectedPalette] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [builderMode, setBuilderMode] = useState("cv");
// AI Portfolio Builder states
const [portfolioData, setPortfolioData] = useState(null);
const [portfolioLoading, setPortfolioLoading] = useState(false);
const [portfolioError, setPortfolioError] = useState("");
const [portfolioEditMode, setPortfolioEditMode] = useState(false);
  // Load profile information and saved CV draft.
  useEffect(() => {
    let cancelled = false;

    async function loadCV() {
      let profileData = {};

      try {
        const response = await getProfile();
        profileData = response?.data || {};
      } catch {
        // Profile autofill is optional.
      }

      let savedDraft = {};
      let savedTemplate = "classic";
      let savedPalette = "default";

      try {
        const parsed = JSON.parse(
          localStorage.getItem(storageKey) || "{}"
        );

        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed)
        ) {
          if (parsed.formData && typeof parsed.formData === "object") {
            savedDraft = parsed.formData;

            if (templates.some((item) => item.id === parsed.selectedTemplate)) {
              savedTemplate = parsed.selectedTemplate;
            }

            if (
              Object.prototype.hasOwnProperty.call(
                colorPalettes,
                parsed.selectedPalette
              )
            ) {
              savedPalette = parsed.selectedPalette;
            }
          } else {
            savedDraft = parsed;
          }
        }
      } catch {
        savedDraft = {};
      }

      const profileDefaults = {
        fullName: user?.full_name || "",
        email: user?.email || "",
        location: profileData.location || "",
        jobTitle: profileData.career_goal || "",
        summary: profileData.bio || "",
        education: [
          profileData.education_level,
          profileData.field_of_study,
        ]
          .filter(Boolean)
          .join(" — "),
      };

      if (!cancelled) {
        setFormData({
          ...emptyCV,
          ...profileDefaults,
          ...savedDraft,
          fullName: user?.full_name || savedDraft.fullName || "",
          email: user?.email || savedDraft.email || "",
        });

        setSelectedTemplate(savedTemplate);
        setSelectedPalette(savedPalette);
        setLoading(false);
      }
    }

    loadCV();

    return () => {
      cancelled = true;
    };
  }, [storageKey, user?.full_name, user?.email]);

  // Automatically save CV changes.
  useEffect(() => {
    if (loading) return;

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          formData,
          selectedTemplate,
          selectedPalette,
        })
      );

      setSaved(true);

      const saveIndicator = window.setTimeout(
        () => setSaved(false),
        1800
      );

      return () => window.clearTimeout(saveIndicator);
    } catch {
      setError("Unable to save your draft in this browser.");
    }
  }, [
    formData,
    selectedTemplate,
    selectedPalette,
    loading,
    storageKey,
  ]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  function handleRichTextChange(name, html) {
    setFormData((current) => ({
      ...current,
      [name]: html,
    }));

    setError("");
  }

  function getLines(value) {
    return String(value || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  function getSkills() {
    return String(formData.skills || "")
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  function renderPreviewSection(title, value, fieldName, type = "text") {
    if (richTextFields.has(fieldName)) {
      const safeHTML = DOMPurify.sanitize(
        normalizeEditorContent(value)
      );

      if (!htmlToPlainText(safeHTML)) return null;

      return (
        <section
          className={`cv-preview-section cv-section-${fieldName}`}
          key={fieldName}
        >
          <h3>{title}</h3>

          <div
            className="cv-preview-rich-content"
            dangerouslySetInnerHTML={{ __html: safeHTML }}
          />
        </section>
      );
    }

    const lines = getLines(value);

    if (!lines.length) return null;

    return (
      <section
        className={`cv-preview-section cv-section-${fieldName}`}
        key={fieldName}
      >
        <h3>{title}</h3>

        {type === "list" ? (
          <ul className="cv-preview-skill-list">
            {getSkills().map((skill, index) => (
              <li key={`${skill}-${index}`}>{skill}</li>
            ))}
          </ul>
        ) : (
          lines.map((line, index) => (
            <p key={`${fieldName}-${index}`}>{line}</p>
          ))
        )}
      </section>
    );
  }

  function renderContacts(className = "") {
    const contacts = [
      ["Email", formData.email],
      ["Phone", formData.phone],
      ["Location", formData.location],
      ["LinkedIn", formData.linkedin],
      ["Portfolio / GitHub", formData.portfolio],
    ].filter(([, value]) => value);

    if (!contacts.length) return null;

    return (
      <div className={`cv-document-contact ${className}`}>
        {contacts.map(([label, value]) => (
          <p key={label}>
            {selectedTemplate === "teal" && (
              <strong>{label}</strong>
            )}

            <span>{value}</span>
          </p>
        ))}
      </div>
    );
  }

  function renderSkills({ chips = false } = {}) {
    const skills = getSkills();

    if (!skills.length) return null;

    return (
      <section className="cv-preview-section cv-section-skills">
        <h3>Technical Skills</h3>

        {chips ? (
          <div className="cv-skill-chips">
            {skills.map((skill, index) => (
              <span key={`${skill}-${index}`}>{skill}</span>
            ))}
          </div>
        ) : (
          <ul className="cv-preview-skill-list">
            {skills.map((skill, index) => (
              <li key={`${skill}-${index}`}>{skill}</li>
            ))}
          </ul>
        )}
      </section>
    );
  }

  function renderStandardSections({
    developer = false,
    graduate = false,
  } = {}) {
    if (developer) {
      return (
        <>
          {renderPreviewSection(
            "Projects",
            formData.projects,
            "projects"
          )}

          {renderPreviewSection(
            "Experience & Internships",
            formData.experience,
            "experience"
          )}

          {renderPreviewSection(
            "Education",
            formData.education,
            "education"
          )}
        </>
      );
    }

    if (graduate) {
      return (
        <>
          {renderPreviewSection(
            "Education",
            formData.education,
            "education"
          )}

          {renderPreviewSection(
            "Projects",
            formData.projects,
            "projects"
          )}

          {renderPreviewSection(
            "Experience & Internships",
            formData.experience,
            "experience"
          )}
        </>
      );
    }

    return (
      <>
        {renderPreviewSection(
          "Education",
          formData.education,
          "education"
        )}

        {renderPreviewSection(
          "Experience & Internships",
          formData.experience,
          "experience"
        )}

        {renderPreviewSection(
          "Projects",
          formData.projects,
          "projects"
        )}
      </>
    );
  }
// Generate AI portfolio using existing CV information.
async function handleGeneratePortfolio() {
  try {
    setPortfolioLoading(true);
    setPortfolioError("");

    const cvData = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      location: formData.location,
      linkedin: formData.linkedin,
      portfolio: formData.portfolio,
      jobTitle: formData.jobTitle,
      summary: htmlToPlainText(formData.summary),
      education: htmlToPlainText(formData.education),
      experience: htmlToPlainText(formData.experience),
      skills: getSkills(),
      projects: htmlToPlainText(formData.projects),
    };

    const response = await generatePortfolio(cvData);

    if (!response?.success || !response?.data) {
      throw new Error(
        response?.message || "Portfolio generation failed."
      );
    }

   setPortfolioData(response.data);
setPortfolioEditMode(false);
  } catch (error) {
    console.error("Portfolio generation failed:", error);

    setPortfolioError(
      error.response?.data?.message ||
        error.message ||
        "Unable to generate your portfolio. Please try again."
    );
  } finally {
    setPortfolioLoading(false);
  }
}const handleDownloadPortfolio = () => {
  try {
    downloadPortfolioHTML(portfolioData);
  } catch (error) {
    console.error("Portfolio download error:", error);
    setPortfolioError("Unable to download portfolio. Please try again.");
  }
};
  // Generate and download CV PDF.
  function downloadPDF() {
    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 14;
      const bottomMargin = 14;

      const baseColors =
        templateColors[selectedTemplate] || templateColors.classic;

      const palette =
        colorPalettes[selectedPalette] || colorPalettes.default;

      const colors = palette.primary
        ? {
            primary: hexToRgb(palette.primary),
            accent: hexToRgb(palette.accent),
          }
        : baseColors;

      const isTeal = selectedTemplate === "teal";
      const isMinimal = selectedTemplate === "minimal";
      const isDeveloper = selectedTemplate === "developer";
      const isATS = selectedTemplate === "ats";
      const isSoftware = selectedTemplate === "software";
      const isGraduate = selectedTemplate === "graduate";

      let y = 0;
      let currentX = margin;
      let currentWidth = pageWidth - margin * 2;

      function addPage() {
        pdf.addPage();
        y = 15;
      }

      function ensureSpace(height) {
        if (y + height > pageHeight - bottomMargin) {
          addPage();
        }
      }

      function addText(text, options = {}) {
        const {
          size = 9.3,
          color = [48, 55, 68],
          bold = false,
          x = currentX,
          width = currentWidth,
          indent = 0,
        } = options;

        const cleanText = String(text || "").trim();

        if (!cleanText) return;

        pdf.setFont("helvetica", bold ? "bold" : "normal");
        pdf.setFontSize(size);
        pdf.setTextColor(...color);

        const lines = pdf.splitTextToSize(
          cleanText,
          Math.max(10, width - indent)
        );

        const lineHeight = (size * 1.3) / 2.7;

        lines.forEach((line) => {
          ensureSpace(lineHeight + 1);
          pdf.text(line, x + indent, y);
          y += lineHeight;
        });

        y += 1;
      }

      function addSection(title, value, fieldName, options = {}) {
        const { x = currentX, width = currentWidth } = options;

        const content = richTextFields.has(fieldName)
          ? htmlToPlainText(value)
          : String(value || "").trim();

        if (!content) return;

        const items =
          fieldName === "skills"
            ? getSkills()
            : content
                .split(/\r?\n/)
                .map((item) => item.trim())
                .filter(Boolean);

        if (!items.length) return;

        ensureSpace(14);
        y += 2;

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.setTextColor(...colors.accent);

        pdf.text(title.toUpperCase(), x, y);
        y += 2.5;

        pdf.setDrawColor(...colors.accent);
        pdf.setLineWidth(isMinimal ? 0.18 : 0.3);
        pdf.line(x, y, x + width, y);
        y += 4;

        items.forEach((item) => {
          addText(
            fieldName === "skills" ? `• ${item}` : item,
            {
              size: 9.2,
              x,
              width,
            }
          );
        });
      }

      const name = String(
        formData.fullName || "Your Name"
      ).trim();

      const jobTitle = String(formData.jobTitle || "").trim();

      const contactItems = [
        formData.email,
        formData.phone,
        formData.location,
        formData.linkedin,
        formData.portfolio,
      ].filter(Boolean);

      // Modern Teal two-column layout.
      if (isTeal) {
        const sidebarWidth = 57;
        const mainX = sidebarWidth + 10;
        const mainWidth = pageWidth - mainX - margin;

        pdf.setFillColor(...colors.primary);
        pdf.rect(0, 0, sidebarWidth, pageHeight, "F");

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(17);
        pdf.setTextColor(255, 255, 255);

        const nameLines = pdf.splitTextToSize(
          name,
          sidebarWidth - 12
        );

        pdf.text(nameLines, 6, 18);

        let sidebarY = 20 + nameLines.length * 6;

        if (jobTitle) {
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(9);
          pdf.setTextColor(170, 238, 229);

          const titleLines = pdf.splitTextToSize(
            jobTitle,
            sidebarWidth - 12
          );

          pdf.text(titleLines, 6, sidebarY);
          sidebarY += titleLines.length * 4.2 + 8;
        }

        function sidebarHeading(label) {
          sidebarY += 5;

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(9);
          pdf.setTextColor(255, 255, 255);

          pdf.text(label.toUpperCase(), 6, sidebarY);
          sidebarY += 2;

          pdf.setDrawColor(91, 196, 181);
          pdf.line(6, sidebarY, sidebarWidth - 6, sidebarY);

          sidebarY += 5;
        }

        if (contactItems.length) {
          sidebarHeading("Contact");

          contactItems.forEach((item) => {
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(7.5);
            pdf.setTextColor(235, 244, 243);

            const lines = pdf.splitTextToSize(
              String(item),
              sidebarWidth - 12
            );

            lines.forEach((line) => {
              if (sidebarY < pageHeight - 10) {
                pdf.text(line, 6, sidebarY);
                sidebarY += 4;
              }
            });

            sidebarY += 1.5;
          });
        }

        const skills = getSkills();

        if (skills.length) {
          sidebarHeading("Skills");

          skills.forEach((skill) => {
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.setTextColor(255, 255, 255);

            const lines = pdf.splitTextToSize(
              `• ${skill}`,
              sidebarWidth - 12
            );

            lines.forEach((line) => {
              if (sidebarY < pageHeight - 10) {
                pdf.text(line, 6, sidebarY);
                sidebarY += 4.2;
              }
            });
          });
        }

        currentX = mainX;
        currentWidth = mainWidth;
        y = 18;

        addSection(
          "Professional Summary",
          formData.summary,
          "summary"
        );

        addSection(
          "Experience & Internships",
          formData.experience,
          "experience"
        );

        addSection(
          "Education",
          formData.education,
          "education"
        );

        addSection(
          "Projects",
          formData.projects,
          "projects"
        );
      } else {
        const headerHeight =
          isMinimal || isATS
            ? 31
            : isDeveloper || isSoftware
              ? 43
              : 39;

        if (isMinimal || isATS || isGraduate) {
          pdf.setFillColor(255, 255, 255);
          pdf.rect(0, 0, pageWidth, headerHeight, "F");

          pdf.setDrawColor(...colors.primary);
          pdf.setLineWidth(0.8);
          pdf.line(
            margin,
            headerHeight,
            pageWidth - margin,
            headerHeight
          );
        } else {
          pdf.setFillColor(...colors.primary);
          pdf.rect(0, 0, pageWidth, headerHeight, "F");

          if (isDeveloper) {
            pdf.setFillColor(...colors.accent);
            pdf.rect(0, headerHeight - 3, pageWidth, 3, "F");
          }
        }

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(
          isDeveloper || isSoftware ? 22 : 20
        );

        pdf.setTextColor(
          ...(isMinimal || isATS || isGraduate
            ? colors.primary
            : [255, 255, 255])
        );

        const nameLines = pdf.splitTextToSize(
          name,
          currentWidth
        );

        pdf.text(nameLines, margin, 13);

        if (jobTitle) {
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(10);

          pdf.setTextColor(
            ...(isMinimal || isATS || isGraduate
              ? colors.accent
              : isDeveloper
                ? [221, 215, 255]
                : isSoftware
                  ? [207, 250, 254]
                  : [190, 238, 232])
          );

          pdf.text(
            jobTitle,
            margin,
            13 + nameLines.length * 7
          );
        }

        y = headerHeight + 7;

        if (contactItems.length) {
          addText(contactItems.join("  |  "), {
            size: 8,
            color: [100, 116, 139],
          });

          y += 2;
        }

        if (isDeveloper || isSoftware) {
          addSection(
            "Professional Summary",
            formData.summary,
            "summary"
          );

          addSection(
            "Technical Skills",
            formData.skills,
            "skills"
          );

          addSection(
            "Featured Projects",
            formData.projects,
            "projects"
          );

          addSection(
            "Experience & Internships",
            formData.experience,
            "experience"
          );

          addSection(
            "Education",
            formData.education,
            "education"
          );
        } else if (isGraduate) {
          addSection(
            "Professional Summary",
            formData.summary,
            "summary"
          );

          addSection(
            "Education",
            formData.education,
            "education"
          );

          addSection(
            "Projects",
            formData.projects,
            "projects"
          );

          addSection(
            "Skills",
            formData.skills,
            "skills"
          );

          addSection(
            "Experience & Internships",
            formData.experience,
            "experience"
          );
        } else {
          addSection(
            "Professional Summary",
            formData.summary,
            "summary"
          );

          addSection(
            "Education",
            formData.education,
            "education"
          );

          addSection(
            "Experience & Internships",
            formData.experience,
            "experience"
          );

          addSection(
            "Skills",
            formData.skills,
            "skills"
          );

          addSection(
            "Projects",
            formData.projects,
            "projects"
          );
        }
      }

      const safeName = (formData.fullName || "My")
        .trim()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "");

      pdf.save(`${safeName || "My"}-CV.pdf`);

      setError("");
    } catch (err) {
      console.error("CV PDF generation failed:", err);
      setError("Unable to generate the PDF. Please try again.");
    }
  }

  const selectedTemplateName =
    templates.find((item) => item.id === selectedTemplate)?.name ||
    "Classic Professional";

  const currentColors =
    templateColors[selectedTemplate] || templateColors.classic;

  const primaryColor =
    colorPalettes[selectedPalette].primary ||
    `rgb(${currentColors.primary.join(",")})`;

  const accentColor =
    colorPalettes[selectedPalette].accent ||
    `rgb(${currentColors.accent.join(",")})`;

  return (
    <>
      <main className="cv-page">
        <div className="cv-container">

          {/* PAGE HEADER */}
          <header className="cv-heading">
            <div>
              <p className="cv-eyebrow">YOUR CAREER WORKSPACE</p>

              <h1>CV Generator</h1>

              <p>
                Create your professional CV or build your personal portfolio.
              </p>
            </div>

            <Link to="/dashboard" className="cv-back-link">
              ← Back to Dashboard
            </Link>
          </header>

          {/* BUILDER MODE SWITCH */}
          <div className="cv-mode-switch">
            <button
              type="button"
              className={builderMode === "cv" ? "active" : ""}
              onClick={() => setBuilderMode("cv")}
            >
              CV Builder
            </button>

            <button
              type="button"
              className={builderMode === "portfolio" ? "active" : ""}
              onClick={() => setBuilderMode("portfolio")}
            >
              AI Portfolio Builder
            </button>
          </div>

          {builderMode === "cv" ? (
            <>
              {/* CV PROGRESS */}
              <nav
                className="cv-builder-progress"
                aria-label="CV creation steps"
              >
                <div className="cv-progress-step is-complete">
                  <span>01</span>

                  <div>
                    <strong>Choose a design</strong>
                    <small>Pick your CV template</small>
                  </div>
                </div>

                <span
                  className="cv-progress-line"
                  aria-hidden="true"
                />

                <div className="cv-progress-step is-active">
                  <span>02</span>

                  <div>
                    <strong>Add your details</strong>
                    <small>Complete your information</small>
                  </div>
                </div>

                <span
                  className="cv-progress-line"
                  aria-hidden="true"
                />

                <div className="cv-progress-step">
                  <span>03</span>

                  <div>
                    <strong>Preview & download</strong>
                    <small>Review your finished CV</small>
                  </div>
                </div>
              </nav>

              {loading ? (
                <div className="cv-status">
                  Preparing your CV...
                </div>
              ) : (
                <>
                  {/* TEMPLATE SECTION */}
                  <section className="cv-template-section">
                    <div className="cv-template-heading">
                      <div>
                        <p className="cv-eyebrow">
                          CHOOSE YOUR DESIGN
                        </p>

                        <h2>CV Templates</h2>
                      </div>

                      <span>
                        {templates.length} free templates
                      </span>
                    </div>

                    <div className="cv-template-grid">
                      {templates.map((template) => (
                        <button
                          type="button"
                          key={template.id}
                          className={`cv-template-card ${
                            selectedTemplate === template.id
                              ? "selected"
                              : ""
                          }`}
                          onClick={() =>
                            setSelectedTemplate(template.id)
                          }
                          aria-pressed={
                            selectedTemplate === template.id
                          }
                        >
                          <div
                            className={`cv-template-thumbnail cv-thumb-${template.id}`}
                            aria-hidden="true"
                          >
                            {template.id === "teal" ? (
                              <div className="cv-thumb-two-column">
                                <div className="cv-thumb-sidebar">
                                  <i />
                                  <i />
                                  <i />
                                  <i />
                                </div>

                                <div className="cv-thumb-main">
                                  <i className="cv-thumb-title" />
                                  <i />
                                  <i />
                                  <i className="cv-thumb-section" />
                                  <i />
                                  <i />
                                </div>
                              </div>
                            ) : template.id === "developer" ||
                              template.id === "software" ? (
                              <div className="cv-thumb-developer-layout">
                                <i className="cv-thumb-header" />
                                <i className="cv-thumb-title" />

                                <div className="cv-thumb-chips">
                                  <i />
                                  <i />
                                  <i />
                                </div>

                                <i className="cv-thumb-section" />
                                <i />
                                <i />
                                <i className="cv-thumb-section" />
                                <i />
                              </div>
                            ) : (
                              <div className="cv-thumb-standard-layout">
                                <i className="cv-thumb-header" />
                                <i className="cv-thumb-title" />
                                <i className="cv-thumb-line short" />
                                <i className="cv-thumb-section" />
                                <i />
                                <i className="cv-thumb-line medium" />
                                <i className="cv-thumb-section" />
                                <i />
                                <i className="cv-thumb-line short" />
                              </div>
                            )}
                          </div>

                          <span className="cv-template-card-name">
                            {template.name}
                          </span>

                          <span className="cv-template-card-description">
                            {template.description}
                          </span>

                          <span className="cv-template-card-action">
                            {selectedTemplate === template.id
                              ? "✓ Selected"
                              : "Use this template"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* COLOR SECTION */}
                  <section
                    className="cv-color-section"
                    aria-labelledby="cv-color-heading"
                  >
                    <div className="cv-color-heading">
                      <div>
                        <p className="cv-eyebrow">
                          PERSONALIZE COLORS
                        </p>

                        <h2 id="cv-color-heading">
                          Choose a Color Theme
                        </h2>

                        <p>
                          Colors change independently. Your selected
                          template layout stays the same.
                        </p>
                      </div>

                      <span className="cv-color-selected">
                        {colorPalettes[selectedPalette].name}
                      </span>
                    </div>

                    <div className="cv-palette-grid">
                      {Object.entries(colorPalettes).map(
                        ([id, palette]) => {
                          const defaultColors =
                            templateColors[selectedTemplate] ||
                            templateColors.classic;

                          const primary =
                            palette.primary ||
                            `rgb(${defaultColors.primary.join(",")})`;

                          const accent =
                            palette.accent ||
                            `rgb(${defaultColors.accent.join(",")})`;

                          return (
                            <button
                              type="button"
                              key={id}
                              className={`cv-palette-option ${
                                selectedPalette === id
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() => setSelectedPalette(id)}
                              aria-pressed={selectedPalette === id}
                            >
                              <span
                                className="cv-palette-swatches"
                                aria-hidden="true"
                              >
                                <i style={{ background: primary }} />
                                <i style={{ background: accent }} />
                              </span>

                              <span>{palette.name}</span>

                              {selectedPalette === id && (
                                <span className="cv-palette-check">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </section>

                  {/* CV WORKSPACE */}
                  <div className="cv-workspace cv-workspace-redesigned">

                    {/* CV EDITOR */}
                    <section className="cv-editor-panel">
                      <div className="cv-panel-heading">
                        <p className="cv-eyebrow">
                          YOUR INFORMATION
                        </p>

                        <h2>Edit Your CV</h2>

                        <p>
                          Enter your details to update the live preview.
                        </p>
                      </div>

                      <div className="cv-form-grid">

                        <div className="cv-form-field">
                          <label htmlFor="fullName">Full Name</label>

                          <input
                            id="fullName"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="Your full name"
                          />
                        </div>

                        <div className="cv-form-field">
                          <label htmlFor="jobTitle">
                            Professional Title
                          </label>

                          <input
                            id="jobTitle"
                            name="jobTitle"
                            value={formData.jobTitle}
                            onChange={handleChange}
                            placeholder="e.g. Web Developer"
                          />
                        </div>

                        <div className="cv-form-field">
                          <label htmlFor="email">Email</label>

                          <input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="your@email.com"
                          />
                        </div>

                        <div className="cv-form-field">
                          <label htmlFor="phone">Phone</label>

                          <input
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Your phone number"
                          />
                        </div>

                        <div className="cv-form-field">
                          <label htmlFor="location">Location</label>

                          <input
                            id="location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            placeholder="City, Country"
                          />
                        </div>

                        <div className="cv-form-field">
                          <label htmlFor="linkedin">LinkedIn URL</label>

                          <input
                            id="linkedin"
                            name="linkedin"
                            value={formData.linkedin}
                            onChange={handleChange}
                            placeholder="LinkedIn profile URL"
                          />
                        </div>

                        <div className="cv-form-field">
                          <label htmlFor="portfolio">
                            Portfolio / GitHub
                          </label>

                          <input
                            id="portfolio"
                            name="portfolio"
                            value={formData.portfolio}
                            onChange={handleChange}
                            placeholder="Portfolio or GitHub URL"
                          />
                        </div>

                        <div className="cv-form-field cv-form-field-full">
                          <label>Professional Summary</label>

                          <RichTextField
                            value={formData.summary}
                            onChange={(html) =>
                              handleRichTextChange("summary", html)
                            }
                            placeholder="Write your professional summary..."
                          />
                        </div>

                        <div className="cv-form-field cv-form-field-full">
                          <label>Education</label>

                          <RichTextField
                            value={formData.education}
                            onChange={(html) =>
                              handleRichTextChange("education", html)
                            }
                            placeholder="Add your education details..."
                          />
                        </div>

                        <div className="cv-form-field cv-form-field-full">
                          <label>Experience & Internships</label>

                          <RichTextField
                            value={formData.experience}
                            onChange={(html) =>
                              handleRichTextChange("experience", html)
                            }
                            placeholder="Add your experience and internships..."
                          />
                        </div>

                        <div className="cv-form-field cv-form-field-full">
                          <label htmlFor="skills">
                            Technical Skills
                          </label>

                          <textarea
                            id="skills"
                            name="skills"
                            value={formData.skills}
                            onChange={handleChange}
                            placeholder="React, JavaScript, Node.js, CSS..."
                            rows={4}
                          />

                          <small>
                            Separate skills with commas.
                          </small>
                        </div>

                        <div className="cv-form-field cv-form-field-full">
                          <label>Projects</label>

                          <RichTextField
                            value={formData.projects}
                            onChange={(html) =>
                              handleRichTextChange("projects", html)
                            }
                            placeholder="Describe your projects..."
                          />
                        </div>

                      </div>
                    </section>

                    {/* LIVE CV PREVIEW */}
                    <section className="cv-preview-panel">
                      <div className="cv-preview-panel-heading">
                        <div>
                          <p className="cv-eyebrow">LIVE PREVIEW</p>

                          <h2>Your CV Sample</h2>

                          <p>
                            {selectedTemplateName}
                          </p>
                        </div>

                        <span className="cv-save-status">
                          {saved ? "Saved" : "Auto-save enabled"}
                        </span>
                      </div>

                      <article
                        className={`cv-preview-document cv-preview-${selectedTemplate}`}
                        style={{
                          "--cv-primary": primaryColor,
                          "--cv-accent": accentColor,
                        }}
                      >

                        {selectedTemplate === "teal" ? (
                          <div className="cv-preview-teal-layout">

                            <aside className="cv-preview-sidebar">
                              <h2>
                                {formData.fullName || "Your Name"}
                              </h2>

                              <p>
                                {formData.jobTitle || "Professional Title"}
                              </p>

                              {renderContacts(
                                "cv-preview-sidebar-contact"
                              )}

                              {renderSkills()}
                            </aside>

                            <div className="cv-preview-main">
                              {renderPreviewSection(
                                "Professional Summary",
                                formData.summary,
                                "summary"
                              )}

                              {renderStandardSections()}
                            </div>

                          </div>
                        ) : (
                          <>
                            <header className="cv-preview-header">
                              <h2>
                                {formData.fullName || "Your Name"}
                              </h2>

                              <p>
                                {formData.jobTitle || "Professional Title"}
                              </p>

                              {renderContacts()}
                            </header>

                            <div className="cv-preview-body">
                              {renderPreviewSection(
                                "Professional Summary",
                                formData.summary,
                                "summary"
                              )}

                              {selectedTemplate === "developer" ||
                              selectedTemplate === "software" ? (
                                <>
                                  {renderSkills({ chips: true })}

                                  {renderStandardSections({
                                    developer: true,
                                  })}
                                </>
                              ) : selectedTemplate === "graduate" ? (
                                <>
                                  {renderStandardSections({
                                    graduate: true,
                                  })}

                                  {renderSkills()}
                                </>
                              ) : (
                                <>
                                  {renderStandardSections()}

                                  {renderSkills()}
                                </>
                              )}
                            </div>
                          </>
                        )}

                      </article>

                      {error && (
                        <div
                          className="cv-error-message"
                          role="alert"
                        >
                          {error}
                        </div>
                      )}

                      <button
                        type="button"
                        className="cv-download-button"
                        onClick={downloadPDF}
                      >
                        Download CV as PDF
                      </button>
                    </section>

                  </div>
                </>
              )}
            </>
          ) : (
            /* AI PORTFOLIO BUILDER */
           

<section className="portfolio-placeholder">
  <div className="portfolio-builder-header">
    <div>
      <p className="cv-eyebrow">BUILD YOUR ONLINE PRESENCE</p>
      <h2>AI Portfolio Builder</h2>
      <p>
        Generate a professional personal website using your existing CV information.
      </p>
    </div>

    <button
      type="button"
      className="cv-download-button"
      onClick={handleGeneratePortfolio}
      disabled={portfolioLoading}
    >
      {portfolioLoading
        ? "Generating Portfolio..."
        : portfolioData
          ? "Regenerate Portfolio"
          : "Generate My Portfolio"}
    </button>
  </div>

  {/* Portfolio Editor */}
  {portfolioData && (
    <div className="portfolio-editor">
      <div className="portfolio-editor-heading">
        <div>
          <p className="cv-eyebrow">CUSTOMIZE YOUR WEBSITE</p>
          <h3>Edit Your Portfolio</h3>
          <p>Update your information before downloading your website.</p>
        </div>

        <button
          type="button"
          className="cv-download-button"
          onClick={() => setPortfolioEditMode(!portfolioEditMode)}
        >
          {portfolioEditMode ? "Done Editing" : "Edit Portfolio"}
        </button>
      </div>

      {portfolioEditMode && (
        <div className="portfolio-edit-form">
          <div className="cv-form-field">
            <label>Full Name</label>
            <input
              value={portfolioData.name || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  name: e.target.value,
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>Professional Title</label>
            <input
              value={portfolioData.title || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  title: e.target.value,
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>Tagline</label>
            <textarea
              value={portfolioData.tagline || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  tagline: e.target.value,
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>About Me</label>
            <textarea
              rows="5"
              value={portfolioData.about || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  about: e.target.value,
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>Skills (Write one skill per line)</label>
            <textarea
              rows="5"
              value={(portfolioData.skills || [])
                .map((skill) =>
                  typeof skill === "string"
                    ? skill
                    : skill?.name || skill?.title || ""
                )
                .join("\n")}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  skills: e.target.value
                    .split("\n")
                    .map((skill) => skill.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>Email</label>
            <input
              type="email"
              value={portfolioData.contact?.email || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  contact: {
                    ...portfolioData.contact,
                    email: e.target.value,
                  },
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>Phone</label>
            <input
              value={portfolioData.contact?.phone || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  contact: {
                    ...portfolioData.contact,
                    phone: e.target.value,
                  },
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>Location</label>
            <input
              value={portfolioData.contact?.location || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  contact: {
                    ...portfolioData.contact,
                    location: e.target.value,
                  },
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>LinkedIn URL</label>
            <input
              value={portfolioData.contact?.linkedin || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  contact: {
                    ...portfolioData.contact,
                    linkedin: e.target.value,
                  },
                })
              }
            />
          </div>

          <div className="cv-form-field">
            <label>Website</label>
            <input
              value={portfolioData.contact?.website || ""}
              onChange={(e) =>
                setPortfolioData({
                  ...portfolioData,
                  contact: {
                    ...portfolioData.contact,
                    website: e.target.value,
                  },
                })
              }
            />
          </div>
        </div>
      )}
    </div>
  )}

  {portfolioError && (
    <div className="cv-error-message" role="alert">
      {portfolioError}
    </div>
  )}

  {!portfolioData && !portfolioLoading && (
    <div className="portfolio-placeholder-content">
      <div>
        <span>01</span>
        <h3>Personal Information</h3>
        <p>Use your existing CV details and professional introduction.</p>
      </div>

      <div>
        <span>02</span>
        <h3>Skills & Projects</h3>
        <p>Showcase your technical skills and completed projects.</p>
      </div>

      <div>
        <span>03</span>
        <h3>AI Generation</h3>
        <p>Generate your personalized portfolio website with AI.</p>
      </div>
    </div>
  )}

  {/* Portfolio Preview */}
 {portfolioData && (
  <div className="portfolio-preview">
      <div className="portfolio-download-actions">
  <button
    type="button"
    className="cv-download-button"
    onClick={handleDownloadPortfolio}
  >
    Download Portfolio (HTML)
  </button>
</div>
      <header className="portfolio-hero">
        <nav className="portfolio-navbar">
          <strong>{portfolioData.name || "My Portfolio"}</strong>

          <div>
            <a href="#portfolio-about">About</a>
            <a href="#portfolio-skills">Skills</a>
            <a href="#portfolio-projects">Projects</a>
            <a href="#portfolio-contact">Contact</a>
          </div>
        </nav>

        <div className="portfolio-hero-content">
          <p>HELLO, I'M</p>
          <h1>{portfolioData.name || "Your Name"}</h1>
          <h2>{portfolioData.title || "Professional Title"}</h2>
          <p>{portfolioData.tagline || ""}</p>
          <a href="#portfolio-projects">Explore My Work</a>
        </div>
      </header>

      <section id="portfolio-about" className="portfolio-section">
        <p className="cv-eyebrow">GET TO KNOW ME</p>
        <h2>About Me</h2>
        <p>{portfolioData.about || ""}</p>
      </section>

      <section id="portfolio-skills" className="portfolio-section">
        <p className="cv-eyebrow">WHAT I WORK WITH</p>
        <h2>My Skills</h2>

        <div className="portfolio-skills-list">
          {Array.isArray(portfolioData.skills) &&
            portfolioData.skills.map((skill, index) => (
              <span key={index}>
                {typeof skill === "string"
                  ? skill
                  : skill?.name || skill?.title || ""}
              </span>
            ))}
        </div>
      </section>

      <section id="portfolio-projects" className="portfolio-section">
        <p className="cv-eyebrow">MY WORK</p>
        <h2>Featured Projects</h2>

        <div className="portfolio-cards">
          {Array.isArray(portfolioData.projects) &&
            portfolioData.projects.map((project, index) => (
              <div className="portfolio-item" key={index}>
                <h3>
                  {typeof project === "string"
                    ? project
                    : project?.title || project?.name || "Project"}
                </h3>

                {typeof project === "object" && project !== null && (
                  <p>
                    {project.description || project.details || ""}
                  </p>
                )}
              </div>
            ))}
        </div>
      </section>

      <section className="portfolio-section">
        <p className="cv-eyebrow">MY JOURNEY</p>
        <h2>Experience</h2>

        <div className="portfolio-cards">
          {Array.isArray(portfolioData.experience) &&
            portfolioData.experience.map((item, index) => (
              <div className="portfolio-item" key={index}>
                <h3>
                  {typeof item === "string"
                    ? item
                    : item?.role ||
                      item?.title ||
                      item?.position ||
                      "Experience"}
                </h3>

                {typeof item === "object" && item !== null && (
                  <p>{item.description || item.company || ""}</p>
                )}
              </div>
            ))}
        </div>
      </section>

      <section className="portfolio-section">
        <p className="cv-eyebrow">MY EDUCATION</p>
        <h2>Education</h2>

        <div className="portfolio-cards">
          {Array.isArray(portfolioData.education) &&
            portfolioData.education.map((item, index) => (
              <div className="portfolio-item" key={index}>
                <h3>
                  {typeof item === "string"
                    ? item
                    : item?.degree ||
                      item?.title ||
                      item?.name ||
                      "Education"}
                </h3>

                {typeof item === "object" && item !== null && (
                  <p>
                    {item.institution || item.description || ""}
                  </p>
                )}
              </div>
            ))}
        </div>
      </section>

      <section
        id="portfolio-contact"
        className="portfolio-section portfolio-contact"
      >
        <p className="cv-eyebrow">LET'S CONNECT</p>
        <h2>Contact Me</h2>

        {portfolioData.contact?.email && (
          <p>Email: {portfolioData.contact.email}</p>
        )}

        {portfolioData.contact?.phone && (
          <p>Phone: {portfolioData.contact.phone}</p>
        )}

        {portfolioData.contact?.location && (
          <p>Location: {portfolioData.contact.location}</p>
        )}

        {portfolioData.contact?.linkedin && (
          <p>LinkedIn: {portfolioData.contact.linkedin}</p>
        )}

        {portfolioData.contact?.website && (
          <p>Website: {portfolioData.contact.website}</p>
        )}
      </section>
    </div>
  )}
</section>


          )}

        </div>
      </main>
    </>
  );
}

export default CVGenerator;
