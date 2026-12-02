export interface ExamCategory {
  id: string;
  slug: string;
  title: string;
  tamilTitle: string;
  badge: string;
  description: string;
  qualification: string;
  ageLimit: string;
  selectionProcess: string[];
  examPattern: {
    stage: string;
    duration: string;
    totalMarks: number;
    totalQuestions: number;
    negativeMarking: string;
    sections: { name: string; questions: number; marks: number }[];
  }[];
  syllabus: {
    unit: string;
    title: string;
    topics: string[];
  }[];
  subjectSlugs: string[];
  featuredMockTests: string[];
  previousYearPapers: {
    year: string;
    title: string;
    paperType: string;
    downloadUrl: string;
    answerKeyUrl: string;
    totalMarks: number;
  }[];
}

export const TNPSC_EXAM_CATEGORIES: ExamCategory[] = [
  {
    id: "tnpsc-group-1",
    slug: "group-1",
    title: "TNPSC Group 1",
    tamilTitle: "டி.என்.பி.எஸ்.சி தொகுதி 1",
    badge: "Premier Civil Services",
    description: "Highest state civil services recruitment for Deputy Collector, Deputy Superintendent of Police (DSP), Commercial Tax Officer (CTO), Deputy Registrar, and District Officer posts.",
    qualification: "Any Bachelor's Degree from a recognized university",
    ageLimit: "21 to 39 years (concessions applicable for reserved categories)",
    selectionProcess: [
      "Preliminary Examination (Objective Type - 300 Marks)",
      "Main Written Examination (Descriptive - 3 Papers, 750 Marks) + Mandatory Tamil Eligibility Paper",
      "Oral Test / Interview (100 Marks)"
    ],
    examPattern: [
      {
        stage: "Preliminary Examination",
        duration: "3 Hours (180 Minutes)",
        totalMarks: 300,
        totalQuestions: 200,
        negativeMarking: "No negative marking",
        sections: [
          { name: "General Studies (Degree Standard)", questions: 175, marks: 262.5 },
          { name: "Aptitude and Mental Ability (SSLC Standard)", questions: 25, marks: 37.5 }
        ]
      },
      {
        stage: "Main Written Examination",
        duration: "3 Hours per paper",
        totalMarks: 750,
        totalQuestions: 0,
        negativeMarking: "Descriptive Assessment",
        sections: [
          { name: "Paper I: Modern History, Social Issues, General Aptitude", questions: 0, marks: 250 },
          { name: "Paper II: Indian Polity, Science & Tech, Tamil Society", questions: 0, marks: 250 },
          { name: "Paper III: Indian Geography, Environment, Indian Economy", questions: 0, marks: 250 }
        ]
      }
    ],
    syllabus: [
      {
        unit: "Unit I",
        title: "General Science",
        topics: ["Scientific Knowledge & Temper", "Nature of Universe", "Mechanics & Properties of Matter", "Electricity & Magnetism", "Elements and Compounds", "Fertilizers & Pesticides", "Applied Genetics & Nutrition", "Environmental Ecology"]
      },
      {
        unit: "Unit II",
        title: "Current Events",
        topics: ["History - Latest diary of events", "National Symbols & Profiles of States", "Eminent Personalities & Places in news", "Sports, Games, Books & Authors", "National & International Awards", "Government Welfare Schemes"]
      },
      {
        unit: "Unit III",
        title: "Geography of India",
        topics: ["Location, Physical features & Monsoon", "Weather & Climate, Water resources", "Rivers in India & Tamil Nadu", "Soil, Minerals & Natural resources", "Forest & Wildlife", "Agricultural pattern & Transport"]
      },
      {
        unit: "Unit IV",
        title: "History and Culture of India",
        topics: ["Indus Valley Civilization", "Guptas, Delhi Sultans, Mughals & Marathas", "Age of Vijayanagaram & Bahmani Kingdoms", "South Indian History", "Change & Continuity in Socio-Cultural History of India", "India as a Secular State"]
      },
      {
        unit: "Unit V",
        title: "Indian Polity",
        topics: ["Constitution of India - Preamble", "Salient features of Constitution", "Union, State and Union Territory", "Citizenship, Fundamental Rights & Duties", "Directive Principles of State Policy", "Union Executive & Legislature", "Judiciary & Rule of Law"]
      },
      {
        unit: "Unit VI",
        title: "Indian Economy",
        topics: ["Nature of Indian Economy", "Five year plan models & NITI Aayog", "Sources of revenue & Reserve Bank of India", "Fiscal Policy & Monetary Policy", "Goods and Services Tax (GST)", "Structure of Indian Economy & Employment"]
      },
      {
        unit: "Unit VII",
        title: "Indian National Movement",
        topics: ["National Renaissance & Early uprising against British", "Indian National Congress", "Emergence of leaders - Gandhi, Nehru, Bose, Patel", "Different modes of Agitation", "Communalism & Partition"]
      },
      {
        unit: "Unit VIII",
        title: "History, Culture, Heritage & Socio-Political Movements in Tamil Nadu",
        topics: ["History of Tamil Society & Archaeological discoveries", "Sangam Literature to Modern Literature", "Thirukkural - Secular nature, relevance to modern world", "Role of Tamil Nadu in freedom struggle", "Justice Party, Self Respect Movement & Dravidian Movement"]
      },
      {
        unit: "Unit IX",
        title: "Development Administration in Tamil Nadu",
        topics: ["Human Development Indicators in Tamil Nadu", "Impact of Social Welfare Schemes", "Economic trends & Social Justice", "Education & Health systems in TN", "Geography of Tamil Nadu and its impact on Economic growth", "e-Governance in Tamil Nadu"]
      },
      {
        unit: "Unit X",
        title: "Aptitude and Mental Ability",
        topics: ["Simplification, Percentage, HCF & LCM", "Ratio and Proportion", "Simple Interest & Compound Interest", "Area and Volume (2D & 3D)", "Time and Work", "Logical Reasoning, Puzzles, Dice, Number Series"]
      }
    ],
    subjectSlugs: [
      "general-studies",
      "indian-polity",
      "indian-history",
      "tamil-nadu-history-culture",
      "indian-economy",
      "geography",
      "general-science",
      "aptitude-mental-ability"
    ],
    featuredMockTests: ["test-group1-100m", "test-short-gs-50", "test-sub-polity-100", "test-sub-unit8-100"],
    previousYearPapers: [
      {
        year: "2022",
        title: "TNPSC Group 1 Preliminary Examination Paper (GS + Aptitude)",
        paperType: "Preliminary Exam",
        downloadUrl: "#pdf-viewer-pyq-g1-2022",
        answerKeyUrl: "#key-g1-2022",
        totalMarks: 300
      },
      {
        year: "2021",
        title: "TNPSC Group 1 Preliminary Examination Question Paper",
        paperType: "Preliminary Exam",
        downloadUrl: "#pdf-viewer-pyq-g1-2021",
        answerKeyUrl: "#key-g1-2021",
        totalMarks: 300
      },
      {
        year: "2019",
        title: "TNPSC Group 1 Main Examination Papers (Official Compilation)",
        paperType: "Main Exam",
        downloadUrl: "#pdf-viewer-pyq-g1-2019",
        answerKeyUrl: "#key-g1-2019",
        totalMarks: 750
      }
    ]
  },
  {
    id: "tnpsc-group-2",
    slug: "group-2",
    title: "TNPSC Group 2 (Interview Posts)",
    tamilTitle: "டி.என்.பி.எஸ்.சி தொகுதி 2 (நேர்முகத் தேர்வுகள்)",
    badge: "Executive Officers",
    description: "Prestigious state executive posts including Sub-Registrar Grade-II, Municipal Commissioner, Revenue Inspector, Probation Officer, and Assistant Section Officer (Secretariat).",
    qualification: "Any Bachelor's Degree recognized by UGC / State Govt",
    ageLimit: "18 to 32 years (no upper age limit for SC/ST/MBC/BC)",
    selectionProcess: [
      "Preliminary Examination (Objective - 300 Marks)",
      "Main Written Examination (Descriptive Paper - 300 Marks) + Tamil Eligibility Test",
      "Interview / Oral Test (40 Marks)"
    ],
    examPattern: [
      {
        stage: "Preliminary Examination",
        duration: "3 Hours (180 Minutes)",
        totalMarks: 300,
        totalQuestions: 200,
        negativeMarking: "No negative marking",
        sections: [
          { name: "General Tamil / General English (SSLC Standard)", questions: 100, marks: 150 },
          { name: "General Studies (Degree Standard)", questions: 75, marks: 112.5 },
          { name: "Aptitude and Mental Ability (SSLC Standard)", questions: 25, marks: 37.5 }
        ]
      },
      {
        stage: "Main Written Examination",
        duration: "3 Hours",
        totalMarks: 300,
        totalQuestions: 0,
        negativeMarking: "Descriptive Assessment",
        sections: [
          { name: "Paper I: Mandatory Tamil Language Eligibility Test (Qualifying - 100 Marks)", questions: 0, marks: 100 },
          { name: "Paper II: General Studies (Degree Standard - Descriptive, 300 Marks)", questions: 0, marks: 300 }
        ]
      }
    ],
    syllabus: [
      {
        unit: "Language Unit",
        title: "General Tamil / பொதுத் தமிழ் (அல்லது பொது ஆங்கிலம்)",
        topics: ["இலக்கணம் (பொருத்துதல், பிரித்தெழுதுக, எதிர்ச்சொல், பிழை திருத்தம்)", "இலக்கியம் (திருக்குறள், கம்பராமாயணம், எட்டுத்தொகை, பத்துப்பாட்டு, நாலடியார்)", "தமிழ் அறிஞர்களும் தமிழ்த்தொண்டுகளும் (பாரதியார், பாரதிதாசன், உ.வே.சா, பெரியார், அண்ணா)"]
      },
      {
        unit: "GS Unit I",
        title: "General Studies & Indian Polity",
        topics: ["Preamble to the Constitution", "Citizenship, Rights & Directive Principles", "Parliament & State Legislature", "Judiciary & Local Self Government", "Elections, Anti-corruption & Lokpal"]
      },
      {
        unit: "GS Unit II",
        title: "History, Heritage & Socio-Political Movements in TN",
        topics: ["Sangam age to modern literature", "Thirukkural social values & universal ethics", "Anti-colonial agitation in Tamil Nadu", "Social reformers & Dravidian Ideology"]
      },
      {
        unit: "GS Unit III",
        title: "Development Administration & Socio-Economic Policies",
        topics: ["TN Government Schemes & Welfare programs", "Industrial & Educational growth in TN", "e-Governance & Public Service Delivery"]
      },
      {
        unit: "GS Unit IV",
        title: "Aptitude & Mental Ability",
        topics: ["Percentages, Ratio, HCF & LCM", "Simple & Compound Interest", "Logical Reasoning & Venn diagrams", "Data Interpretation"]
      }
    ],
    subjectSlugs: [
      "tamil",
      "general-english",
      "general-studies",
      "indian-polity",
      "tamil-nadu-history-culture",
      "aptitude-mental-ability"
    ],
    featuredMockTests: ["test-group2-100m", "test-short-tamil-50", "test-sub-tamil-100", "test-sub-aptitude-100"],
    previousYearPapers: [
      {
        year: "2022",
        title: "TNPSC Group 2 Preliminary Examination Question Paper",
        paperType: "Preliminary Exam",
        downloadUrl: "#pdf-viewer-pyq-g2-2022",
        answerKeyUrl: "#key-g2-2022",
        totalMarks: 300
      },
      {
        year: "2018",
        title: "TNPSC Group 2 General Studies & General Tamil Paper",
        paperType: "Preliminary Exam",
        downloadUrl: "#pdf-viewer-pyq-g2-2018",
        answerKeyUrl: "#key-g2-2018",
        totalMarks: 300
      }
    ]
  },
  {
    id: "tnpsc-group-2a",
    slug: "group-2a",
    title: "TNPSC Group 2A (Non-Interview Posts)",
    tamilTitle: "டி.என்.பி.எஸ்.சி தொகுதி 2A (நேர்முகத் தேர்வல்லாத பணிகள்)",
    badge: "Ministerial & Administrative",
    description: "Recruitment for high-demand non-interview positions like Assistant in Civil Secretariat, Legislative Assembly, Finance Department, Audit Assistant, and Senior Inspector.",
    qualification: "Any recognized Bachelor's Degree",
    ageLimit: "18 to 32 years (Relaxation up to 40+ for reserved communities)",
    selectionProcess: [
      "Preliminary Examination (Objective - 300 Marks)",
      "Main Written Examination (Descriptive - 300 Marks, Merit-based)",
      "Certificate Verification & Counseling"
    ],
    examPattern: [
      {
        stage: "Preliminary Examination",
        duration: "3 Hours (180 Minutes)",
        totalMarks: 300,
        totalQuestions: 200,
        negativeMarking: "No negative marking",
        sections: [
          { name: "General Tamil / General English (SSLC Standard)", questions: 100, marks: 150 },
          { name: "General Studies (Degree Standard)", questions: 75, marks: 112.5 },
          { name: "Aptitude and Mental Ability (SSLC Standard)", questions: 25, marks: 37.5 }
        ]
      },
      {
        stage: "Main Written Examination",
        duration: "3 Hours",
        totalMarks: 300,
        totalQuestions: 0,
        negativeMarking: "Descriptive Assessment",
        sections: [
          { name: "General Studies Paper (Descriptive Standard)", questions: 0, marks: 300 }
        ]
      }
    ],
    syllabus: [
      {
        unit: "Unit I",
        title: "General Language (Tamil / English)",
        topics: ["Comprehensive Grammar Rules", "Literature & Author studies", "Biographies of Eminent Personalities"]
      },
      {
        unit: "Unit II",
        title: "General Studies & Indian Administration",
        topics: ["Indian National Movement & Freedom Fighters", "Preamble, Fundamental Rights, Union & State Relations", "Indian Economy & Rural Development Schemes"]
      },
      {
        unit: "Unit III",
        title: "Aptitude & Mental Ability",
        topics: ["Percentage, Profit & Loss, HCF & LCM", "Time and Work, Pipes & Cisterns", "Series Completion & Direction Sense"]
      }
    ],
    subjectSlugs: [
      "tamil",
      "general-english",
      "general-studies",
      "indian-history",
      "indian-polity",
      "aptitude-mental-ability"
    ],
    featuredMockTests: ["test-group2-100m", "test-short-tamil-50", "test-sub-tamil-100", "test-sub-polity-100"],
    previousYearPapers: [
      {
        year: "2022",
        title: "TNPSC Group 2A Combined Official Question Paper & Key",
        paperType: "Combined Prelims Exam",
        downloadUrl: "#pdf-viewer-pyq-g2a-2022",
        answerKeyUrl: "#key-g2a-2022",
        totalMarks: 300
      },
      {
        year: "2017",
        title: "TNPSC Group 2A Non-Interview Paper with Answer Key",
        paperType: "Written Examination",
        downloadUrl: "#pdf-viewer-pyq-g2a-2017",
        answerKeyUrl: "#key-g2a-2017",
        totalMarks: 300
      }
    ]
  },
  {
    id: "tnpsc-group-4",
    slug: "group-4",
    title: "TNPSC Group 4 & VAO",
    tamilTitle: "டி.என்.பி.எஸ்.சி தொகுதி 4 மற்றும் கிராம நிர்வாக அலுவலர் (VAO)",
    badge: "Most Popular (SSLC Level)",
    description: "The most widely taken examination in Tamil Nadu for Village Administrative Officer (VAO), Junior Assistant, Bill Collector, Field Surveyor, Draftsman, Typist, and Steno-Typist.",
    qualification: "Must have passed S.S.L.C (10th Standard) with eligibility for Higher Secondary Course",
    ageLimit: "18 to 32 years (up to 37+ for MBC/BC/BCM and 42 for SC/ST/DW)",
    selectionProcess: [
      "Single-Stage Objective Written Examination (300 Marks)",
      "Certificate Verification & Direct Counseling"
    ],
    examPattern: [
      {
        stage: "Written Examination (Single Stage - Objective)",
        duration: "3 Hours (180 Minutes)",
        totalMarks: 300,
        totalQuestions: 200,
        negativeMarking: "No negative marking (1.5 marks per question)",
        sections: [
          { name: "Part A: General Tamil (SSLC Standard)", questions: 100, marks: 150 },
          { name: "Part B: General Studies (SSLC Standard)", questions: 75, marks: 112.5 },
          { name: "Part B: Aptitude & Mental Ability", questions: 25, marks: 37.5 }
        ]
      }
    ],
    syllabus: [
      {
        unit: "பகுதி-அ",
        title: "இலக்கணம் (General Tamil Grammar)",
        topics: ["பொருத்துதல் - பொருத்தமான பொருளைத் தேர்வு செய்தல்", "புகழ்பெற்ற நூல் மற்றும் நூலாசிரியர்", "பிரித்தெழுதுக, எதிர்ச்சொல், பொருந்தாச் சொல்லைக் கண்டறிதல்", "சந்திப்பிழை, ஒருமை-பன்மை பிழை, பிறமொழிச் சொற்களை நீக்குதல்", "பெயர்ச்சொல்லின் வகை, இலக்கணக்குறிப்பு, தன்வினை-பிறவினை-செய்வினை"]
      },
      {
        unit: "பகுதி-ஆ",
        title: "இலக்கியம் (Literature)",
        topics: ["திருக்குறள் தொடர்பான செய்திகள் (19 அதிகாரங்கள்)", "அறநூல்கள் - நாலடியார், நான்மணிக்கடிகை, இனியவை நாற்பது", "கம்பராமாயணம், சிலப்பதிகாரம் - மணிமேகலை", "பக்தி இலக்கியம் - தேவாரம், திருவாசகம், நாலாயிர திவ்வியப் பிரபந்தம்", "சிற்றிலக்கியங்கள் - குற்றாலக் குறவஞ்சி, முக்கூடற்பள்ளு, நந்திக் கலம்பகம்"]
      },
      {
        unit: "பகுதி-இ",
        title: "தமிழ் அறிஞர்களும் தமிழ்த்தொண்டுகளும்",
        topics: ["பாரதியார், பாரதிதாசன், நாமக்கல் கவிஞர், கவிமணி தேசிக விநாயகம் பிள்ளை", "மரபுக் கவிதை - முடியரசன், வாணிதாசன், சுரதா, கண்ணதாசன்", "புதுக்கவிதை - ந.பிச்சமூர்த்தி, சி.சு.செல்லப்பா, தருமு சிவராமு", "தமிழில் கடித இலக்கியம் - நேரு, காந்தி, அண்ணா, பெரியார் கடிதங்கள்", "ஊரும் பேரும் - தோற்றம் பற்றிய செய்திகள், உலகளாவிய தமிழர்கள்"]
      },
      {
        unit: "General Studies",
        title: "General Science, History, Geography, Polity & Economics (SSLC Standard)",
        topics: ["Physics, Chemistry & Biology basics", "History of India & National Movement", "Indian Polity & Constitution of India", "Geography of India & Tamil Nadu", "Current Affairs & Government Welfare Schemes"]
      },
      {
        unit: "Aptitude",
        title: "Aptitude & Mental Ability Test (25 Questions)",
        topics: ["Simplification & BODMAS", "Percentage & Ratio", "Highest Common Factor (HCF) & Lowest Common Multiple (LCM)", "Simple Interest & Compound Interest", "Area, Perimeter & Volume", "Time and Work", "Logical Reasoning & Puzzles"]
      }
    ],
    subjectSlugs: [
      "tamil",
      "general-studies",
      "indian-history",
      "indian-polity",
      "geography",
      "general-science",
      "aptitude-mental-ability",
      "tamil-nadu-history-culture"
    ],
    featuredMockTests: ["test-group4-100m", "test-short-g4-50", "test-short-tamil-50", "test-sub-tamil-100", "test-pyq-g4-2022"],
    previousYearPapers: [
      {
        year: "2022",
        title: "TNPSC Group 4 & VAO Official Question Paper (Tamil + GS)",
        paperType: "Single Stage Exam",
        downloadUrl: "#pdf-viewer-pyq-g4-2022",
        answerKeyUrl: "#key-g4-2022",
        totalMarks: 300
      },
      {
        year: "2019",
        title: "TNPSC Group 4 & VAO Official Question Paper with Master Key",
        paperType: "Single Stage Exam",
        downloadUrl: "#pdf-viewer-pyq-g4-2019",
        answerKeyUrl: "#key-g4-2019",
        totalMarks: 300
      },
      {
        year: "2018",
        title: "TNPSC Group 4 Original Exam Question Paper & Solutions",
        paperType: "Single Stage Exam",
        downloadUrl: "#pdf-viewer-pyq-g4-2018",
        answerKeyUrl: "#key-g4-2018",
        totalMarks: 300
      }
    ]
  }
];
