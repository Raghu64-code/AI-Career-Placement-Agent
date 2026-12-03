import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx";

/**
 * Creates a section heading with a crisp ATS bottom border rule
 */
function createSectionHeader(title) {
  return new Paragraph({
    text: title.toUpperCase(),
    heading: HeadingLevel.HEADING_2,
    thematicBreak: true,
    spacing: { before: 200, after: 100 },
    border: {
      bottom: {
        color: "1e293b",
        space: 2,
        value: BorderStyle.SINGLE,
        size: 12,
      },
    },
    run: {
      font: "Calibri",
      size: 22, // 11pt
      bold: true,
      color: "0f172a",
    },
  });
}

/**
 * Generates an ATS-compliant Word Document (.docx) directly from student resume data
 */
export async function generateDocxResume(resume) {
  const sectionsContent = [];

  const displayName = resume.personal?.fullName?.trim() || "Student Name";
  const displayEmail = resume.personal?.email?.trim() || "";
  const displayPhone = resume.personal?.phone?.trim() || "";
  const displayLocation = resume.personal?.location?.trim() || "";
  const displayLinkedin = resume.personal?.linkedin?.trim() || "";
  const displayGithub = resume.personal?.github?.trim() || "";
  const displayPortfolio = resume.personal?.portfolio?.trim() || "";

  // 1. Header: Candidate Name
  sectionsContent.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: displayName,
          font: "Calibri",
          size: 36, // 18pt
          bold: true,
          color: "0f172a",
        }),
      ],
    })
  );

  // 2. Header: Contact items
  const contactParts = [];
  if (displayEmail) contactParts.push(displayEmail);
  if (displayPhone) contactParts.push(displayPhone);
  if (displayLocation) contactParts.push(displayLocation);
  if (displayLinkedin) contactParts.push(displayLinkedin);
  if (displayGithub) contactParts.push(displayGithub);
  if (displayPortfolio) contactParts.push(displayPortfolio);

  if (contactParts.length > 0) {
    sectionsContent.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 180 },
        children: [
          new TextRun({
            text: contactParts.join("  |  "),
            font: "Calibri",
            size: 19, // 9.5pt
            color: "334155",
          }),
        ],
      })
    );
  }

  // Determine section ordering and visibility from sectionSettings
  const defaultSections = [
    { id: "summary", enabled: true, order: 1 },
    { id: "education", enabled: true, order: 2 },
    { id: "skills", enabled: true, order: 3 },
    { id: "projects", enabled: true, order: 4 },
    { id: "experience", enabled: true, order: 5 },
    { id: "certifications", enabled: true, order: 6 },
    { id: "achievements", enabled: true, order: 7 },
    { id: "additional", enabled: true, order: 8 },
  ];

  const activeSettings = (
    resume.sectionSettings && resume.sectionSettings.length > 0
      ? resume.sectionSettings
      : defaultSections
  )
    .filter((s) => s.id !== "personal" && s.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  // Render sections dynamically based on order
  for (const s of activeSettings) {
    switch (s.id) {
      case "summary":
        if (resume.summary && resume.summary.trim()) {
          sectionsContent.push(createSectionHeader("Professional Summary"));
          sectionsContent.push(
            new Paragraph({
              spacing: { after: 120 },
              children: [
                new TextRun({
                  text: resume.summary.trim(),
                  font: "Calibri",
                  size: 21, // 10.5pt
                  color: "1e293b",
                }),
              ],
            })
          );
        }
        break;

      case "education":
        if (Array.isArray(resume.education) && resume.education.length > 0) {
          sectionsContent.push(createSectionHeader("Education"));
          resume.education.forEach((edu) => {
            const degreeBranch = [edu.degree, edu.branch].filter(Boolean).join(" in ");
            const rightSide = [edu.year, edu.score].filter(Boolean).join(" | ");

            sectionsContent.push(
              new Paragraph({
                spacing: { before: 80, after: 30 },
                children: [
                  new TextRun({
                    text: edu.institution || "College / University",
                    font: "Calibri",
                    size: 21,
                    bold: true,
                    color: "0f172a",
                  }),
                  new TextRun({
                    text: rightSide ? ` — ${rightSide}` : "",
                    font: "Calibri",
                    size: 20,
                    color: "475569",
                  }),
                ],
              })
            );

            if (degreeBranch) {
              sectionsContent.push(
                new Paragraph({
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: degreeBranch,
                      font: "Calibri",
                      size: 20,
                      italics: true,
                      color: "334155",
                    }),
                  ],
                })
              );
            }

            if (edu.relevantCoursework) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: `Relevant Coursework: ${edu.relevantCoursework}`,
                      font: "Calibri",
                      size: 19,
                      color: "334155",
                    }),
                  ],
                })
              );
            }

            if (edu.academicAchievements) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: `Honors: ${edu.academicAchievements}`,
                      font: "Calibri",
                      size: 19,
                      color: "334155",
                    }),
                  ],
                })
              );
            }
          });
        }
        break;

      case "skills": {
        const cat = resume.skillsCategorized || {};
        const raw = Array.isArray(resume.skillsRaw) ? resume.skillsRaw : [];
        const hasAnyCat = Object.values(cat).some((arr) => Array.isArray(arr) && arr.length > 0);

        if (hasAnyCat || raw.length > 0) {
          sectionsContent.push(createSectionHeader("Technical Skills"));

          const renderSkillLine = (label, items) => {
            if (!items || items.length === 0) return;
            sectionsContent.push(
              new Paragraph({
                spacing: { before: 30, after: 30 },
                children: [
                  new TextRun({
                    text: `${label}: `,
                    font: "Calibri",
                    size: 20,
                    bold: true,
                    color: "0f172a",
                  }),
                  new TextRun({
                    text: items.join(", "),
                    font: "Calibri",
                    size: 20,
                    color: "334155",
                  }),
                ],
              })
            );
          };

          if (hasAnyCat) {
            renderSkillLine("Programming Languages", cat.languages);
            renderSkillLine("Frontend Technologies", cat.frontend);
            renderSkillLine("Backend & APIs", cat.backend);
            renderSkillLine("Databases & Storage", cat.databases);
            renderSkillLine("Frameworks & Libraries", cat.frameworks);
            renderSkillLine("Developer Tools & Cloud", cat.tools);
            renderSkillLine("Other Technical Skills", cat.other);
          } else if (raw.length > 0) {
            renderSkillLine("Core Technical Skills", raw);
          }
        }
        break;
      }

      case "projects":
        if (Array.isArray(resume.projects) && resume.projects.length > 0) {
          sectionsContent.push(createSectionHeader("Projects"));
          resume.projects.forEach((proj) => {
            const titleParts = [proj.title];
            if (proj.tech) titleParts.push(`(${proj.tech})`);

            sectionsContent.push(
              new Paragraph({
                spacing: { before: 80, after: 30 },
                children: [
                  new TextRun({
                    text: titleParts.join(" "),
                    font: "Calibri",
                    size: 21,
                    bold: true,
                    color: "0f172a",
                  }),
                  new TextRun({
                    text: proj.duration ? ` — ${proj.duration}` : "",
                    font: "Calibri",
                    size: 19,
                    color: "64748b",
                  }),
                ],
              })
            );

            // Project links line
            const links = [
              proj.githubUrl ? `GitHub: ${proj.githubUrl}` : null,
              proj.liveUrl ? `Live: ${proj.liveUrl}` : null,
            ].filter(Boolean);

            if (links.length > 0) {
              sectionsContent.push(
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: links.join("  |  "),
                      font: "Calibri",
                      size: 18,
                      italics: true,
                      color: "475569",
                    }),
                  ],
                })
              );
            }

            if (proj.role) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 20 },
                  children: [
                    new TextRun({
                      text: `Role & Contributions: ${proj.role}`,
                      font: "Calibri",
                      size: 20,
                      color: "1e293b",
                    }),
                  ],
                })
              );
            }

            if (proj.description) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 20 },
                  children: [
                    new TextRun({
                      text: proj.description,
                      font: "Calibri",
                      size: 20,
                      color: "1e293b",
                    }),
                  ],
                })
              );
            }

            if (proj.keyFeatures) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 20 },
                  children: [
                    new TextRun({
                      text: `Key Features: ${proj.keyFeatures}`,
                      font: "Calibri",
                      size: 20,
                      color: "1e293b",
                    }),
                  ],
                })
              );
            }

            if (proj.measurableOutcomes) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: `Impact / Outcomes: ${proj.measurableOutcomes}`,
                      font: "Calibri",
                      size: 20,
                      color: "1e293b",
                      bold: true,
                    }),
                  ],
                })
              );
            }
          });
        }
        break;

      case "experience":
        if (Array.isArray(resume.experience) && resume.experience.length > 0) {
          sectionsContent.push(createSectionHeader("Work Experience & Internships"));
          resume.experience.forEach((exp) => {
            const roleCompany = [exp.role, exp.company].filter(Boolean).join(" at ");
            const meta = [exp.employmentType, exp.duration].filter(Boolean).join(" | ");

            sectionsContent.push(
              new Paragraph({
                spacing: { before: 80, after: 30 },
                children: [
                  new TextRun({
                    text: roleCompany || "Position",
                    font: "Calibri",
                    size: 21,
                    bold: true,
                    color: "0f172a",
                  }),
                  new TextRun({
                    text: meta ? ` — ${meta}` : "",
                    font: "Calibri",
                    size: 19,
                    color: "475569",
                  }),
                ],
              })
            );

            if (exp.responsibilities) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 20 },
                  children: [
                    new TextRun({
                      text: exp.responsibilities,
                      font: "Calibri",
                      size: 20,
                      color: "1e293b",
                    }),
                  ],
                })
              );
            }

            if (exp.achievements) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 20 },
                  children: [
                    new TextRun({
                      text: `Achievements: ${exp.achievements}`,
                      font: "Calibri",
                      size: 20,
                      color: "1e293b",
                      bold: true,
                    }),
                  ],
                })
              );
            }

            if (exp.technologies) {
              sectionsContent.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: `Technologies Used: ${exp.technologies}`,
                      font: "Calibri",
                      size: 19,
                      color: "475569",
                    }),
                  ],
                })
              );
            }
          });
        }
        break;

      case "certifications":
        if (Array.isArray(resume.certifications) && resume.certifications.length > 0) {
          sectionsContent.push(createSectionHeader("Certifications"));
          resume.certifications.forEach((c) => {
            const issuerYear = [c.issuer, c.year].filter(Boolean).join(" — ");
            sectionsContent.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 20, after: 20 },
                children: [
                  new TextRun({
                    text: c.name || "Certification",
                    font: "Calibri",
                    size: 20,
                    bold: true,
                    color: "0f172a",
                  }),
                  new TextRun({
                    text: issuerYear ? ` (${issuerYear})` : "",
                    font: "Calibri",
                    size: 19,
                    color: "475569",
                  }),
                  new TextRun({
                    text: c.credentialId ? ` | ID: ${c.credentialId}` : "",
                    font: "Calibri",
                    size: 18,
                    color: "64748b",
                  }),
                ],
              })
            );
          });
        }
        break;

      case "achievements":
        if (Array.isArray(resume.achievements) && resume.achievements.length > 0) {
          sectionsContent.push(createSectionHeader("Honors & Achievements"));
          resume.achievements.forEach((ach) => {
            sectionsContent.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 20, after: 20 },
                children: [
                  new TextRun({
                    text: ach.title || "Achievement",
                    font: "Calibri",
                    size: 20,
                    bold: true,
                    color: "0f172a",
                  }),
                  new TextRun({
                    text: ach.description ? `: ${ach.description}` : "",
                    font: "Calibri",
                    size: 19,
                    color: "334155",
                  }),
                  new TextRun({
                    text: ach.year ? ` (${ach.year})` : "",
                    font: "Calibri",
                    size: 18,
                    color: "64748b",
                  }),
                ],
              })
            );
          });
        }
        break;

      case "additional":
        if (resume.additionalInfo) {
          const addl = resume.additionalInfo;
          const langs = Array.isArray(addl.languages) && addl.languages.length > 0 ? addl.languages.join(", ") : "";
          const interests = Array.isArray(addl.interests) && addl.interests.length > 0 ? addl.interests.join(", ") : "";
          const other = addl.otherInfo?.trim();

          if (langs || interests || other) {
            sectionsContent.push(createSectionHeader("Additional Information"));
            if (langs) {
              sectionsContent.push(
                new Paragraph({
                  spacing: { before: 20, after: 20 },
                  children: [
                    new TextRun({ text: "Languages: ", font: "Calibri", size: 20, bold: true, color: "0f172a" }),
                    new TextRun({ text: langs, font: "Calibri", size: 20, color: "334155" }),
                  ],
                })
              );
            }
            if (interests) {
              sectionsContent.push(
                new Paragraph({
                  spacing: { before: 20, after: 20 },
                  children: [
                    new TextRun({ text: "Interests: ", font: "Calibri", size: 20, bold: true, color: "0f172a" }),
                    new TextRun({ text: interests, font: "Calibri", size: 20, color: "334155" }),
                  ],
                })
              );
            }
            if (other) {
              sectionsContent.push(
                new Paragraph({
                  spacing: { before: 20, after: 20 },
                  children: [
                    new TextRun({ text: "Other: ", font: "Calibri", size: 20, bold: true, color: "0f172a" }),
                    new TextRun({ text: other, font: "Calibri", size: 20, color: "334155" }),
                  ],
                })
              );
            }
          }
        }
        break;
    }
  }

  // Create Word Document with standard ATS 0.75-inch margins (1080 twips)
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1080,
              right: 1080,
              bottom: 1080,
              left: 1080,
            },
          },
        },
        children: sectionsContent,
      },
    ],
  });

  return doc;
}

/**
 * Generates and triggers instant browser download of the ATS resume as a .docx file
 */
export async function downloadResumeAsDocx(resume) {
  const doc = await generateDocxResume(resume);
  const blob = await Packer.toBlob(doc);

  const rawName = resume.personal?.fullName?.trim() || "Candidate";
  const safeName = rawName.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `${safeName}_ATS_Resume.docx`;

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}
