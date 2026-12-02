export interface StudyMaterial {
  id: string;
  title: string;
  tamilTitle?: string;
  category: "Group 1" | "Group 2" | "Group 2A" | "Group 4" | "All Exams";
  subject: string;
  subjectSlug: string;
  type: "notes" | "pyq" | "answer-key" | "syllabus" | "handbook";
  badge: string;
  fileSize: string;
  pageCount: number;
  authorOrSource: string;
  updatedDate: string;
  hasLocalPdf: boolean;
  pdfUrl?: string;
  notesContent: {
    heading: string;
    subheading?: string;
    sections: {
      title: string;
      content: string;
      bulletPoints?: string[];
    }[];
  };
}

export const TNPSC_STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: "mat-polity-preamble",
    title: "Indian Polity: Constitution & Preamble Master Notes",
    tamilTitle: "இந்திய ஆட்சியியல்: அரசியலமைப்பு & முகவுரை குறிப்புகள்",
    category: "All Exams",
    subject: "Indian Polity",
    subjectSlug: "indian-polity",
    type: "notes",
    badge: "High Yield",
    fileSize: "2.4 MB",
    pageCount: 18,
    authorOrSource: "StudyCenter TNPSC Academic Board",
    updatedDate: "November 2026",
    hasLocalPdf: true,
    pdfUrl: "/materials/indian-polity-preamble.pdf",
    notesContent: {
      heading: "Constitution of India - Historical Background & Preamble",
      subheading: "Complete revision capsule for TNPSC Group 1, Group 2, and Group 4",
      sections: [
        {
          title: "1. Making of the Constitution",
          content: "The Constituent Assembly was constituted in November 1946 under the scheme formulated by the Cabinet Mission Plan. The total strength was 389 (296 from British India and 93 from Princely States).",
          bulletPoints: [
            "First meeting held on 9 December 1946; Dr. Sachchidananda Sinha elected temporary President.",
            "Dr. Rajendra Prasad elected permanent President on 11 December 1946; H.C. Mukherjee elected Vice-President.",
            "Sir B.N. Rau appointed constitutional advisor to the Assembly.",
            "Drafting Committee appointed on 29 August 1947 with Dr. B.R. Ambedkar as Chairman."
          ]
        },
        {
          title: "2. Preamble Analysis & 42nd Amendment",
          content: "The Preamble is the preface or introduction to the Constitution. It embodies the core values and objectives of the framers.",
          bulletPoints: [
            "Source of authority: 'We, The People of India'.",
            "Nature of Indian State: Sovereign, Socialist, Secular, Democratic, Republic.",
            "Objectives: Justice (Social, Economic, Political), Liberty, Equality, Fraternity.",
            "Date of adoption: 26th November 1949 (National Constitution Day / Samvidhan Divas)."
          ]
        }
      ]
    }
  },
  {
    id: "mat-tamil-unit8",
    title: "Unit 8: History, Culture & Keezhadi Archaeological Synthesis",
    tamilTitle: "அலகு 8: தமிழ் மரபு, பண்பாடு & கீழடி அகழாய்வு தொகுப்பு",
    category: "Group 1",
    subject: "Tamil Nadu History and Culture",
    subjectSlug: "tamil-nadu-history-culture",
    type: "notes",
    badge: "Unit 8 Exclusive",
    fileSize: "3.8 MB",
    pageCount: 32,
    authorOrSource: "TN State Archaeology & Academic Team",
    updatedDate: "November 2026",
    hasLocalPdf: true,
    pdfUrl: "/materials/unit8-keezhadi-synthesis.pdf",
    notesContent: {
      heading: "Tamil Civilization in the Vaigai and Porunai River Valleys",
      subheading: "Archaeological evidence establishing ancient Tamil literacy and urban culture",
      sections: [
        {
          title: "1. The Keezhadi Discoveries",
          content: "Keezhadi in Sivaganga district has revealed an advanced urban civilization that flourished along the Vaigai river basin starting from 580 BCE (6th Century BCE).",
          bulletPoints: [
            "Over 18,000 artifacts excavated across 8+ phases including ring wells, brick masonry, and drainage tiles.",
            "Black and Red ware pottery shards inscribed with Tamil-Brahmi script.",
            "Proves widespread secular literacy in Tamil society contemporary to Gangetic urbanization."
          ]
        },
        {
          title: "2. Adichanallur & Sivagalai Porunai Civilization",
          content: "Burial urns and carbon-dated paddy husks along the Thamirabarani river valley confirm an unbroken Iron Age civilizational continuum dating back to 1155 BCE.",
          bulletPoints: [
            "Gold diadems, bronze cockerels, and iron implements recovered at Adichanallur.",
            "World-class on-site museum constructed in Adichanallur by ASI.",
            "Porunai Museum established in Tirunelveli to preserve state heritage."
          ]
        }
      ]
    }
  },
  {
    id: "mat-pyq-g4-2022",
    title: "TNPSC Group 4 (2022) Original Exam Paper with Verified Key",
    tamilTitle: "குரூப் 4 - 2022 வினாத்தாள் மற்றும் அதிகாரப்பூர்வ விடைக் குறிப்பு",
    category: "Group 4",
    subject: "General Studies",
    subjectSlug: "general-studies",
    type: "pyq",
    badge: "Official PYQ",
    fileSize: "4.1 MB",
    pageCount: 40,
    authorOrSource: "Tamil Nadu Public Service Commission (Official)",
    updatedDate: "Exam: 24 July 2022",
    hasLocalPdf: true,
    pdfUrl: "/materials/tnpsc-group4-2022-paper.pdf",
    notesContent: {
      heading: "TNPSC Group 4 & VAO Examination 2022 Paper Analysis",
      subheading: "Exam conducted on 24.07.2022 across 7,000+ centers in Tamil Nadu",
      sections: [
        {
          title: "Paper Breakdown & Cutoff Analysis",
          content: "The 2022 Group 4 exam comprised 200 questions: 100 General Tamil, 75 General Studies, and 25 Aptitude.",
          bulletPoints: [
            "General Tamil was 100% textbook-oriented from 6th to 10th Samacheer Kalvi books.",
            "Aptitude section was straightforward with high focus on Simplification, HCF/LCM, and Percentages.",
            "General Studies had strong emphasis on Unit 8, Unit 9, Indian Polity, and Modern Tamil Nadu History."
          ]
        }
      ]
    }
  },
  {
    id: "mat-pyq-g2-2022",
    title: "TNPSC Group 2 & 2A (2022) Combined Preliminary Exam Paper",
    tamilTitle: "குரூப் 2 & 2A - 2022 முதல்நிலைத் தேர்வு வினாத்தாள் & தீர்வுகள்",
    category: "Group 2",
    subject: "General Studies",
    subjectSlug: "general-studies",
    type: "pyq",
    badge: "Official PYQ",
    fileSize: "4.5 MB",
    pageCount: 44,
    authorOrSource: "Tamil Nadu Public Service Commission (Official)",
    updatedDate: "Exam: 21 May 2022",
    hasLocalPdf: true,
    pdfUrl: "/materials/tnpsc-group2-2022-paper.pdf",
    notesContent: {
      heading: "TNPSC Group 2 / 2A Preliminary Exam 2022 Official Solutions",
      subheading: "Comprehensive 200 questions paper key with line-by-line textbook references",
      sections: [
        {
          title: "Subject-wise Weightage Summary",
          content: "Language Paper: 100 questions; General Studies: 75 questions; Aptitude: 25 questions.",
          bulletPoints: [
            "Unit 8 (Tamil Society & Thirukkural): 24 Questions.",
            "Unit 9 (Development Administration in TN): 16 Questions.",
            "Indian Polity: 14 Questions.",
            "Modern Indian History & National Movement: 12 Questions.",
            "Aptitude: 25 Questions."
          ]
        }
      ]
    }
  },
  {
    id: "mat-aptitude-shortcuts",
    title: "Aptitude & Mental Ability Formula Handbook & Speed Shortcuts",
    tamilTitle: "திறனறிவுக் கணிதம்: சூத்திரங்கள் மற்றும் குறுக்குவழிக் கையேடு",
    category: "All Exams",
    subject: "Aptitude and Mental Ability",
    subjectSlug: "aptitude-mental-ability",
    type: "handbook",
    badge: "25/25 Target",
    fileSize: "1.9 MB",
    pageCount: 24,
    authorOrSource: "StudyCenter Quantitative Faculty",
    updatedDate: "November 2026",
    hasLocalPdf: true,
    pdfUrl: "/materials/aptitude-speed-handbook.pdf",
    notesContent: {
      heading: "Mastering 25/25 in TNPSC Aptitude & Mental Ability",
      subheading: "Proven formulas, mental math methods, and 5-second shortcuts",
      sections: [
        {
          title: "1. Ratio, Proportion & Percentages",
          content: "Essential fractions to percentage conversions and inverse ratio techniques.",
          bulletPoints: [
            "1/2 = 50%, 1/3 = 33.33%, 1/4 = 25%, 1/5 = 20%, 1/6 = 16.66%, 1/7 = 14.28%, 1/8 = 12.5%.",
            "Percentage increase / decrease formula: Net Change = a + b + (ab/100)%.",
            "Compound Interest half-yearly: R becomes R/2 and N becomes 2N."
          ]
        },
        {
          title: "2. Mensuration (2D & 3D Area & Volume)",
          content: "Circle, Cylinder, Cone, Sphere, and Hemisphere formulas constantly tested in Group 4 and Group 2.",
          bulletPoints: [
            "Total Surface Area of Cylinder = 2πr(h + r).",
            "Curved Surface Area of Cone = πrl where l = √(r² + h²).",
            "Volume of Sphere = (4/3)πr³; Volume of Hemisphere = (2/3)πr³."
          ]
        }
      ]
    }
  },
  {
    id: "mat-key-g1-prelims",
    title: "TNPSC Group 1 Preliminary Official Final Answer Key",
    tamilTitle: "குரூப் 1 முதல்நிலைத் தேர்வு இறுதி விடைக்குறிப்பு",
    category: "Group 1",
    subject: "General Studies",
    subjectSlug: "general-studies",
    type: "answer-key",
    badge: "Verified Final Key",
    fileSize: "1.1 MB",
    pageCount: 12,
    authorOrSource: "TNPSC Official Key Committee",
    updatedDate: "November 2026",
    hasLocalPdf: true,
    pdfUrl: "/materials/tnpsc-group1-official-key.pdf",
    notesContent: {
      heading: "Group 1 Prelims Official Key Analysis",
      subheading: "Question-by-question verified answers from the Tamil Nadu Public Service Commission",
      sections: [
        {
          title: "Official Final Key Notes",
          content: "Complete list of accepted solutions following representation reviews by the commission.",
          bulletPoints: [
            "Full marks awarded for deleted questions.",
            "Standard reference: Tamil Nadu State Council of Educational Research and Training (TNSCERT) textbooks."
          ]
        }
      ]
    }
  }
];
