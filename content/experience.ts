/**
 * Work history and education, shown on /experience and teased on the home page.
 *
 * TO ADD YOUR LINKEDIN DESCRIPTIONS: paste the text for a role into its
 * `description` (one paragraph) and/or `highlights` (bullet points). Both are
 * empty for now, so the page shows titles and dates only. Nothing else needs
 * to change; filled-in text appears automatically.
 */
export type Role = {
  title: string;
  team?: string;
  start: string;
  end: string;
  description?: string;
  highlights?: string[];
};

export type Company = {
  company: string;
  note?: string;
  roles: Role[];
};

export const work: Company[] = [
  {
    company: "Meta",
    roles: [
      {
        title: "Security Engineer",
        team: "Applied AI",
        start: "Dec 2026",
        end: "Present",
        description: "",
        highlights: [],
      },
      {
        title: "Security Engineer",
        team: "Integrity Detection and AI Automation",
        start: "Dec 2023",
        end: "Dec 2026",
        description: "",
        highlights: [],
      },
      {
        title: "Security Engineer",
        team: "Investigation Tooling",
        start: "Apr 2021",
        end: "Dec 2023",
        description: "",
        highlights: [],
      },
    ],
  },
  {
    company: "Facebook",
    roles: [
      {
        title: "Security Engineering Intern",
        start: "May 2020",
        end: "Aug 2020",
        description: "",
        highlights: [],
      },
    ],
  },
  {
    company: "Copart",
    roles: [
      {
        title: "Software Development Intern",
        start: "Aug 2019",
        end: "Jan 2020",
        description: "",
        highlights: [],
      },
    ],
  },
];

export const education = [
  {
    school: "University of Texas at Arlington",
    degree: "B.S. Computer Science",
    start: "2016",
    end: "2020",
    notes: [
      "Exchange semester at Nanyang Technological University (NTU), Singapore, Fall 2018",
      "Vice President, UTA Cybersecurity Club",
    ],
  },
];

export const languages = ["English", "Hindi", "Marathi"];
