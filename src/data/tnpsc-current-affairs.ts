export interface CurrentAffairsItem {
  id: string;
  title: string;
  tamilTitle?: string;
  category:
    | "International"
    | "National"
    | "Tamil Nadu"
    | "Economy"
    | "Science & Technology"
    | "Government Schemes"
    | "Awards"
    | "Sports"
    | "Environment"
    | "Important Days";
  timeframe: "daily" | "weekly" | "monthly";
  date: string;
  summary: string;
  tamilSummary?: string;
  keyPoints: string[];
  examSignificance: string;
  practiceQuestion?: {
    question: string;
    options: string[];
    answer: number;
    explanation: string;
  };
}

export const TNPSC_CURRENT_AFFAIRS: CurrentAffairsItem[] = [
  // --- 1. INTERNATIONAL / WORLDWIDE 2026 ---
  {
    id: "ca-2026-intl-1",
    title: "UN Finalizes Legally Binding Global Treaty to End Plastic Pollution in 2026",
    tamilTitle: "2026-ல் உலகளாவிய பிளாஸ்டிக் மாசுபாட்டை முடிவுக்குக் கொண்டுவரும் வரலாற்றுச் சிறப்புமிக்க ஐ.நா. ஒப்பந்தம்",
    category: "International",
    timeframe: "monthly",
    date: "February 2026",
    summary: "Diplomats from 175+ nations finalized the landmark UN Global Treaty on Plastic Pollution in Geneva, mandating legally binding caps on virgin plastic production, global microplastic filtration standards, and financial assistance for developing economies.",
    tamilSummary: "ஜெனீவாவில் நடைபெற்ற ஐக்கிய நாடுகள் சபையின் உச்சி மாநாட்டில் 175-க்கும் மேற்பட்ட நாடுகள் இணைந்து வரலாற்றுச் சிறப்புமிக்க உலகளாவிய பிளாஸ்டிக் ஒப்பந்தத்தை இறுதி செய்தன.",
    keyPoints: [
      "Mandates a 30% reduction in single-use virgin plastic polymers by 2035.",
      "Establishes a global microplastics monitoring index across world oceans and freshwater bodies.",
      "Creates a dedicated $15 Billion multilateral fund to assist Global South nations in green packaging transitions."
    ],
    examSignificance: "Crucial for International Organizations, Environmental Treaties, and Sustainable Development Goals (SDG 14 & 15).",
    practiceQuestion: {
      question: "Which UN body led the negotiations that culminated in the 2026 Global Treaty on Plastic Pollution?",
      options: ["United Nations Environment Programme (UNEP)", "World Health Organization (WHO)", "UNESCO", "UNDP"],
      answer: 0,
      explanation: "The United Nations Environment Programme (UNEP) headquartered in Nairobi spearheaded the Intergovernmental Negotiating Committee (INC)."
    }
  },
  {
    id: "ca-2026-intl-2",
    title: "Geneva Global AI Safety & Autonomous Systems Accord Signed by 60+ Nations",
    tamilTitle: "ஜெனீவாவில் 60-க்கும் மேற்பட்ட நாடுகள் கையெழுத்திட்ட உலகளாவிய செயற்கை நுண்ணறிவு (AI) பாதுகாப்பு உடன்படிக்கை",
    category: "International",
    timeframe: "weekly",
    date: "January 2026",
    summary: "Leading digital economies including India, the US, the European Union, the UK, Japan, and Singapore ratified the Geneva Accord on Frontier AI Governance, establishing unified testing benchmarks to mitigate frontier AI risks, deepfakes, and automated cyber weapons.",
    tamilSummary: "செயற்கை நுண்ணறிவின் விபரீதங்களைத் தடுத்து நெறிமுறைப்படுத்த உலக நாடுகள் ஒன்றிணைந்து ஜெனீவா AI பாதுகாப்பு உடன்படிக்கையை ஏற்றுக்கொண்டன.",
    keyPoints: [
      "Establishes the International Network of AI Safety Institutes with synchronized stress-testing mandates.",
      "Legally prohibits fully autonomous nuclear launch command systems globally.",
      "India represented by the Ministry of Electronics & IT (MeitY) and the IndiaAI Mission."
    ],
    examSignificance: "High-yield topic for International Relations, Emerging Technologies, and Cybersecurity governance.",
    practiceQuestion: {
      question: "The historic 2026 multilateral treaty on Frontier AI Governance and algorithmic accountability was signed in which city?",
      options: ["Geneva (Switzerland)", "Paris (France)", "Tokyo (Japan)", "San Francisco (USA)"],
      answer: 0,
      explanation: "The Geneva AI Safety Accord was signed in Geneva, building on earlier dialogues from Bletchley Park and Seoul."
    }
  },
  {
    id: "ca-2026-intl-3",
    title: "G20 Summit 2026: Global Biofuel Alliance and Digital Public Infrastructure Expansion",
    tamilTitle: "2026 ஜி-20 உச்சி மாநாடு: உலகளாவிய உயிரி எரிபொருள் கூட்டணி மற்றும் டிஜிட்டல் பொதுக் கட்டமைப்பு",
    category: "International",
    timeframe: "monthly",
    date: "November 2026",
    summary: "The 2026 G20 Leaders Summit advanced the Global Biofuel Alliance (GBA) initiated during India's presidency, adopting an international framework for interoperable digital identity and cross-border instant payments (linking UPI with global payment rails).",
    tamilSummary: "இந்தியாவின் ஜி-20 தலைமையின் கீழ் தொடங்கப்பட்ட உலகளாவிய உயிரி எரிபொருள் கூட்டணி மற்றும் UPI பணப் பரிவர்த்தனை சர்வதேச அளவில் விரிவுபடுத்தப்பட்டது.",
    keyPoints: [
      "35 countries joined the standardized ethanol-blending benchmark of 20% by 2030.",
      "Endorsement of India's Digital Public Infrastructure (DPI) model as a global benchmark for inclusive growth.",
      "Green Development Pact expanded to mobilize $1.2 Trillion in annual renewable energy transition finance."
    ],
    examSignificance: "Directly mapped to General Studies Paper on International Groupings and Global Economic Alliances.",
    practiceQuestion: {
      question: "Which green energy initiative launched during India's 2023 G20 Presidency achieved universal adoption at the 2026 Summit?",
      options: ["Global Biofuel Alliance (GBA)", "International Solar Alliance", "One Sun One World One Grid", "Carbon Border Coalition"],
      answer: 0,
      explanation: "The Global Biofuel Alliance (GBA) was founded in New Delhi and achieved universal member adoption."
    }
  },

  // --- 2. NATIONAL (INDIA) 2026 ---
  {
    id: "ca-2026-nat-1",
    title: "Union Budget 2026-27: Record Capital Expenditure & National Semiconductor Mission Phase II",
    tamilTitle: "மத்திய பட்ஜெட் 2026-27: மூலதனச் செலவினம் புதிய உச்சம் & தேசிய குறைக்கடத்தித் திட்டம் கட்டம் 2",
    category: "National",
    timeframe: "monthly",
    date: "February 2026",
    summary: "The Union Minister of Finance presented the 2026-27 Union Budget in Parliament, allocating a record ₹12.5 Lakh Crore for capital infrastructure, expanding the India Semiconductor Mission with ₹1.25 Lakh Crore outlays, and accelerating fiscal deficit consolidation toward 4.2% of GDP.",
    tamilSummary: "2026-27 மத்திய பட்ஜெட்டில் உள்கட்டமைப்பு பணிகளுக்கு ₹12.5 லட்சம் கோடி ஒதுக்கீடு செய்யப்பட்டு குறைக்கடத்தி தயாரிப்பிற்கு ஊக்கம் தரப்பட்டுள்ளது.",
    keyPoints: [
      "Capital Expenditure (Capex) surged to ₹12.5 Lakh Crore, focusing on multimodal logistics, railways, and highways.",
      "Launch of India Semiconductor Mission (ISM) 2.0 with direct fab subsidies for commercial silicon wafer foundries.",
      "Fiscal deficit target targeted at 4.2% of GDP, underscoring macro-fiscal stability."
    ],
    examSignificance: "Fundamental core question for TNPSC Indian Economy, Public Finance, and Union Budget analysis.",
    practiceQuestion: {
      question: "What is the constitutional term used in Article 112 for the Union Budget presented in Parliament?",
      options: ["Annual Financial Statement (ஆண்டு நிதிநிலை அறிக்கை)", "National Fiscal Ledger", "Consolidated Revenue Bill", "Appropriation Statement"],
      answer: 0,
      explanation: "Article 112 refers to the budget as the 'Annual Financial Statement'; the word 'Budget' is not used in the Constitution."
    }
  },
  {
    id: "ca-2026-nat-2",
    title: "National Green Hydrogen Mission: India Commissions First Commercial Green Ammonia Export Facility",
    tamilTitle: "தேசிய பசுமை ஹைட்ரஜன் திட்டம்: இந்தியாவின் முதல் வர்த்தக பசுமை அம்மோனியா ஏற்றுமதி மையம்",
    category: "National",
    timeframe: "weekly",
    date: "January 2026",
    summary: "India commissioned its premier mega-watt scale commercial Green Ammonia export terminal at Paradip and Tuticorin under the National Green Hydrogen Mission, positioning the nation to supply 5 Million Metric Tonnes of green hydrogen annually by 2030.",
    tamilSummary: "தூத்துக்குடி மற்றும் பாரதீப்பில் இந்தியாவின் முதல் வர்த்தக பசுமை அம்மோனியா ஏற்றுமதி முனையம் பயன்பாட்டுக்கு வந்தது.",
    keyPoints: [
      "Total financial outlay under the National Green Hydrogen Mission is ₹19,744 Crore.",
      "Green ammonia facilitates heavy industrial decarbonization in shipping, fertilizers, and steel production.",
      "Tamil Nadu's Tuticorin emerged as the designated Green Hydrogen/Ammonia port corridor in South India."
    ],
    examSignificance: "High importance for Science, Renewable Energy, and Sustainable Economic Growth in TNPSC Prelims & Mains.",
    practiceQuestion: {
      question: "Which port in Tamil Nadu has been developed as the dedicated Green Hydrogen and Green Ammonia hub under national initiatives?",
      options: ["V.O. Chidambaranar Port (Tuticorin)", "Chennai Port", "Kamarajar Port (Ennore)", "Nagapattinam Port"],
      answer: 0,
      explanation: "V.O. Chidambaranar Port Authority at Tuticorin was selected for developing the Green Hydrogen and Green Ammonia bunker."
    }
  },
  {
    id: "ca-2026-nat-3",
    title: "Vande Bharat Sleeper Trains Commercial Rollout & Mumbai-Ahmedabad Bullet Train Trial Runs",
    tamilTitle: "வந்தே பாரத் ஸ்லீப்பர் ரயில்கள் மற்றும் புல்லட் ரயில் சோதனை ஓட்டம்",
    category: "National",
    timeframe: "monthly",
    date: "January 2026",
    summary: "Indian Railways commenced commercial passenger services of indigenous Vande Bharat Sleeper trains on high-density trunk routes (including Chennai-New Delhi and Bengaluru-Kolkata), while the National High-Speed Rail Corporation completed the first high-speed trials on the Surat-Bilimora section of the Bullet Train corridor.",
    tamilSummary: "சென்னை - புதுடெல்லி வழித்தடத்தில் வந்தே பாரத் ஸ்லீப்பர் விரைவு ரயில் சேவை தொடங்கப்பட்டதுடன் புல்லட் ரயில் சோதனைகளும் நிறைவடைந்தன.",
    keyPoints: [
      "Vande Bharat Sleeper features aerodynamic stainless steel car bodies with crash-buffer couplers designed for 160 km/h.",
      "The Mumbai-Ahmedabad High-Speed Rail (MAHSR) project operates on Japanese Shinkansen E5 technology.",
      "Kavach automatic train protection system deployed across all 10,000+ km of high-density trunk lines."
    ],
    examSignificance: "Relevant for Indian Geography (Transport and Communication) and Industrial Modernization.",
    practiceQuestion: {
      question: "The Mumbai-Ahmedabad High-Speed Rail Project (Bullet Train) utilizes the technology of which nation's railway system?",
      options: ["Japan (Shinkansen)", "Germany (ICE)", "France (TGV)", "South Korea (KTX)"],
      answer: 0,
      explanation: "The project is funded by JICA using Japanese Shinkansen bullet train technology."
    }
  },

  // --- 3. TAMIL NADU 2026 ---
  {
    id: "ca-2026-tn-1",
    title: "Kalaignar Magalir Urimai Thittam Enters Phase II Expanding Universal Coverage",
    tamilTitle: "கலைஞர் மகளிர் உரிமைத் திட்டம் - விரிவுபடுத்தப்பட்ட இரண்டாம் கட்டம்",
    category: "Tamil Nadu",
    timeframe: "daily",
    date: "February 2026",
    summary: "Tamil Nadu Government's flagship Universal Basic Income entitlement for women heads of families expanded to over 1.25 crore beneficiaries, disbursing ₹1,000 monthly Direct Benefit Transfers (DBT) directly into verified bank accounts.",
    tamilSummary: "தமிழ்நாட்டில் 1.25 கோடிக்கும் அதிகமான குடும்பத் தலைவிகளுக்கு மாதம் ₹1,000 வழங்கும் கலைஞர் மகளிர் உரிமைத் திட்டம் வெற்றிகரமாக செயல்படுத்தப்பட்டு வருகிறது.",
    keyPoints: [
      "Launched on 15 September 2023 on the birth anniversary of former CM C.N. Annadurai in Kanchipuram.",
      "Annual budget allocation exceeds ₹13,500 Crore, making it Asia's largest continuous social welfare cash transfer.",
      "Recognized globally by development economists for boosting female labor force participation and nutritional security."
    ],
    examSignificance: "Core high-yield question for Unit 9 (Development Administration in Tamil Nadu - Social Welfare Schemes).",
    practiceQuestion: {
      question: "On whose birth anniversary was the Kalaignar Magalir Urimai Thittam launched in Tamil Nadu?",
      options: ["C.N. Annadurai (15 September)", "E.V.R. Periyar (17 September)", "K. Kamarajar (15 July)", "M. Karunanidhi (3 June)"],
      answer: 0,
      explanation: "The scheme was launched on 15 September 2023, the birth anniversary of Perarignar Anna, in Kanchipuram."
    }
  },
  {
    id: "ca-2026-tn-2",
    title: "Porunai Museum Inauguration Showcasing 3,200-Year-Old Thamirabarani Civilization",
    tamilTitle: "பொருநை அருங்காட்சியகம் - 3,200 ஆண்டுகள் பழமையான நாகரிகக் கண்காட்சி",
    category: "Tamil Nadu",
    timeframe: "monthly",
    date: "January 2026",
    summary: "The state-of-the-art Porunai Museum in Tirunelveli district opened to the public, showcasing artifacts excavated from Adichanallur, Korkai, and Sivagalai that confirm the presence of a flourishing literate civilization along the Thamirabarani river dating back to 1155 BCE.",
    tamilSummary: "ஆதிச்சநல்லூர், கொற்கை, சிவகளை ஆகிய இடங்களில் கண்டெடுக்கப்பட்ட தொல் பொருட்கள் பொருநை அருங்காட்சியகத்தில் காட்சிப்படுத்தப்பட்டுள்ளன.",
    keyPoints: [
      "Sivagalai carbon dating of paddy husks yielded an absolute date of 1155 BCE (over 3,200 years old).",
      "Korkai excavations revealed ancient port structures, conch-cutting workshops, and Roman Mediterranean pottery.",
      "Proves that urban civilization and Tamil-Brahmi literacy were contemporary with the end of the Indus Valley era."
    ],
    examSignificance: "Directly mapped to Unit 8 (History, Culture & Heritage of Tamil Nadu: Archaeological Discoveries).",
    practiceQuestion: {
      question: "Which ancient port of the Early Pandyas was renowned for natural pearl fisheries mentioned extensively in Sangam literature?",
      options: ["Korkai (கொற்கை)", "Poompuhar", "Musiri", "Alagankulam"],
      answer: 0,
      explanation: "Korkai in Thoothukudi district was the legendary port of the Early Pandyas famous for its pearl fishery (முத்துக் குளித்தல்)."
    }
  },
  {
    id: "ca-2026-tn-3",
    title: "Tamil Nadu Ranks #1 in India for Electronics Exports Exceeding $7.5 Billion",
    tamilTitle: "மின்னணுவியல் ஏற்றுமதியில் தமிழ்நாடு இந்தியாவிலேயே முதலிடம் - $7.5 பில்லியன் மைல்கல்",
    category: "Tamil Nadu",
    timeframe: "weekly",
    date: "February 2026",
    summary: "Tamil Nadu maintained its undisputed leadership as India's manufacturing powerhouse, contributing over 34% of the country's total electronics exports fueled by high-tech manufacturing ecosystems in Sriperumbudur, Oragadam, and Hosur.",
    tamilSummary: "இந்தியாவின் ஒட்டுமொத்த மின்னணு ஏற்றுமதியில் 34% பங்களிப்புடன் தமிழ்நாடு முதலிடம் பிடித்துள்ளது.",
    keyPoints: [
      "Electronics exports from TN surpassed $7.5 Billion during the fiscal cycle.",
      "Women comprise over 45% of the formal shopfloor industrial workforce in these high-tech clusters.",
      "Hosur in Krishnagiri district has emerged as India's premier electric vehicle (EV) manufacturing hub."
    ],
    examSignificance: "Unit 9 (Industrial Geography and Economic Transformation of Tamil Nadu).",
    practiceQuestion: {
      question: "Which industrial corridor in Tamil Nadu is globally recognized as the primary cluster for electric vehicles and mobile hardware manufacturing?",
      options: ["Hosur - Krishnagiri", "Madurai - Tuticorin", "Coimbatore - Tiruppur", "Salem - Erode"],
      answer: 0,
      explanation: "Hosur in Krishnagiri district has emerged as India's premier EV and electronics manufacturing capital."
    }
  },

  // --- 4. ECONOMY & BANKING 2026 ---
  {
    id: "ca-2026-eco-1",
    title: "India's Nominal GDP Crosses $5 Trillion Threshold Solidifying #3 Global Economy Status",
    tamilTitle: "இந்தியாவின் மொத்த உள்நாட்டு உற்பத்தி $5 டிரில்லியன் மைல்கல்லைத் தாண்டியது",
    category: "Economy",
    timeframe: "monthly",
    date: "January 2026",
    summary: "India's nominal Gross Domestic Product (GDP) officially surpassed the historic $5 Trillion milestone in early 2026, driven by 7.2% annual growth, robust domestic capital formation, digital public infrastructure, and expanding manufacturing exports under Production Linked Incentive (PLI) schemes.",
    tamilSummary: "இந்தியா 2026-ல் 5 டிரில்லியன் டாலர் பொருளாதார இலக்கை எட்டி உலகின் 3-வது பெரிய பொருளாதாரமாக முன்னேறியுள்ளது.",
    keyPoints: [
      "India consolidated its position as the third-largest economy globally, trailing only the United States and China.",
      "Services sector contributed 54% of GVA, with manufacturing accelerating under PLI across 14 key sectors.",
      "Foreign Direct Investment (FDI) inflows crossed $85 Billion in green energy and semiconductor supply chains."
    ],
    examSignificance: "High importance for Indian Economy, National Income Accounting, and Growth Indicators.",
    practiceQuestion: {
      question: "Which milestone nominal GDP benchmark did India project to cross during 2026, overtaking Germany and Japan?",
      options: ["$5 Trillion", "$3 Trillion", "$10 Trillion", "$7 Trillion"],
      answer: 0,
      explanation: "India targeted and attained the $5 Trillion economy benchmark in early 2026."
    }
  },
  {
    id: "ca-2026-eco-2",
    title: "Reserve Bank of India (RBI) Launches Nationwide Offline Retail Digital Rupee (e₹)",
    tamilTitle: "இந்திய ரிசர்வ் வங்கி (RBI) இணையமில்லா ஆஃப்லைன் டிஜிட்டல் ரூபாய் (e₹) சேவையைத் தொடங்கியது",
    category: "Economy",
    timeframe: "weekly",
    date: "February 2026",
    summary: "The Reserve Bank of India rolled out offline point-to-point transaction capability for the Central Bank Digital Currency (Retail e-Rupee), enabling instant, zero-network digital payments in rural, hilly, and disaster-affected zones via Near Field Communication (NFC) and feature phones.",
    tamilSummary: "இணைய வசதி இல்லாத தொலைதூர கிராமங்களிலும் பயன்படுத்தக்கூடிய ஆஃப்லைன் டிஜிட்டல் ரூபாயை ரிசர்வ் வங்கி அறிமுகப்படுத்தியது.",
    keyPoints: [
      "CBDC represents legal tender issued directly in digital sovereign tokens by the RBI.",
      "Offline functionality operates without cellular data or internet connectivity via secure hardware element chips.",
      "Fully interoperable with existing UPI QR codes across millions of merchant outlets nationwide."
    ],
    examSignificance: "Directly mapped to Monetary Policy, Banking Sector Reforms, and Digital Currency (CBDC).",
    practiceQuestion: {
      question: "What is the official sovereign status of the Digital Rupee (e₹) issued by the Reserve Bank of India?",
      options: ["Sovereign Legal Tender (மத்திய வங்கியின் சட்டபூர்வ நாணயம்)", "Decentralized Cryptocurrency", "Commercial Bank Token", "Prepaid Gift Instrument"],
      answer: 0,
      explanation: "The Digital Rupee (CBDC) is direct sovereign legal tender and a liability on the RBI's balance sheet."
    }
  },

  // --- 5. SCIENCE, SPACE & TECHNOLOGY 2026 ---
  {
    id: "ca-2026-sci-1",
    title: "ISRO Inaugurates Second Spaceport at Kulasekarapattinam in Tamil Nadu",
    tamilTitle: "குலசேகரப்பட்டினத்தில் இஸ்ரோவின் இரண்டாவது ராக்கெட் ஏவுதளம் பயன்பாட்டுக்கு வந்தது",
    category: "Science & Technology",
    timeframe: "daily",
    date: "January 2026",
    summary: "The Indian Space Research Organisation (ISRO) operationalized India's Second Spaceport spread across 2,233 acres in Kulasekarapattinam, Thoothukudi district, dedicated exclusively for commercial launches of Small Satellite Launch Vehicles (SSLV).",
    tamilSummary: "தூத்துக்குடி மாவட்டம் குலசேகரப்பட்டினத்தில் 2,233 ஏக்கர் பரப்பளவில் இஸ்ரோவின் இரண்டாவது ஏவுதளம் முறைப்படி தொடங்கப்பட்டது.",
    keyPoints: [
      "Allows direct southward trajectory over the Indian Ocean without performing fuel-draining dog-leg maneuvers around Sri Lanka.",
      "Saves up to 30% payload capacity and fuel compared to launches from Sriharikota (SDSC-SHAR).",
      "Spurs a multi-crore Space Industrial & Propellant Park in Thoothukudi district."
    ],
    examSignificance: "Crucial for Science & Technology, ISRO Milestones, and Regional Industrial Development in TNPSC.",
    practiceQuestion: {
      question: "Why was Kulasekarapattinam selected as the optimal location for ISRO's second spaceport for SSLV launches?",
      options: ["Direct southward launch trajectory avoiding Sri Lankan airspace", "Proximity to the equator than Sriharikota", "Deep water natural harbor presence", "Lower atmospheric humidity"],
      answer: 0,
      explanation: "Direct southward trajectory saves substantial rocket fuel because it does not have to dog-leg around Sri Lanka."
    }
  },
  {
    id: "ca-2026-sci-2",
    title: "India's National Quantum Mission Achieves 100-Qubit Indigenous Quantum Computing Prototype",
    tamilTitle: "இந்தியாவின் தேசிய குவாண்டம் இயக்கம்: 100-குபிட் உள்நாட்டு குவாண்டம் கணினி மாதிரி வெற்றி",
    category: "Science & Technology",
    timeframe: "monthly",
    date: "February 2026",
    summary: "Scientists at the Department of Science & Technology (DST) and premier research consortiums successfully demonstrated India's first 100-qubit superconducting quantum processor under the ₹6,000 Crore National Quantum Mission, achieving quantum supremacy benchmarks in cryptography and molecular simulation.",
    tamilSummary: "இந்தியாவின் தேசிய குவாண்டம் திட்டத்தின் கீழ் 100-குபிட் குவாண்டம் கம்ப்யூட்டர் மாதிரி வெற்றிகரமாக பரிசோதிக்கப்பட்டது.",
    keyPoints: [
      "National Quantum Mission (NQM) was approved with an outlay of ₹6,003 Crore for 2023-2031.",
      "Aims to develop intermediate-scale quantum computers with 50-1000 physical qubits in 8 years.",
      "Enables secure quantum communication channels over 2,000 km using satellite and fiber quantum key distribution (QKD)."
    ],
    examSignificance: "Mapped to Science & Technology: Quantum Computing, Cyber Security, and Indigenous R&D.",
    practiceQuestion: {
      question: "The National Quantum Mission (NQM) is implemented under which ministry of the Government of India?",
      options: ["Ministry of Science and Technology (DST)", "Ministry of Electronics and Information Technology", "Ministry of Earth Sciences", "Ministry of Defence"],
      answer: 0,
      explanation: "NQM is implemented by the Department of Science & Technology (DST) under the Ministry of Science and Technology."
    }
  },

  // --- 6. GOVERNMENT SCHEMES 2026 ---
  {
    id: "ca-2026-sch-1",
    title: "PM-Surya Ghar: Muft Bijli Yojana Surpasses 1 Crore Rooftop Solar Installations Nationwide",
    tamilTitle: "பிஎம்-சூர்யா கர்: இலவச மின்சாரத் திட்டம் 1 கோடி வீடுகளில் சூரிய மின்கலங்கள் மைல்கல்",
    category: "Government Schemes",
    timeframe: "monthly",
    date: "February 2026",
    summary: "Prime Minister's flagship rooftop solar initiative 'PM-Surya Ghar: Muft Bijli Yojana' crossed 1 Crore household installations in early 2026, delivering up to 300 units of free clean electricity per month to participating families while injecting clean energy into state DISCOM grids.",
    tamilSummary: "ஒரு கோடி வீடுகளின் கூரைகளில் சூரிய மின்கலங்கள் அமைத்து மாதம் 300 யூனிட் வரை இலவச மின்சாரம் வழங்கும் திட்டம் வரலாற்று மைல்கல்லை எட்டியுள்ளது.",
    keyPoints: [
      "Total project outlay of ₹75,021 Crore launched to light up 1 Crore households with solar power.",
      "Provides central subsidies of up to ₹78,000 for 3 kW rooftop solar plants.",
      "Saves households an estimated ₹15,000 annually on electricity bills while cutting 720 Million Tonnes of CO2 emissions."
    ],
    examSignificance: "Top question for Government Welfare Schemes, Solar Energy, and Climate Action in India.",
    practiceQuestion: {
      question: "How many units of free electricity per month is targeted to households under the PM-Surya Ghar: Muft Bijli Yojana?",
      options: ["Up to 300 Units (300 யூனிட்கள் வரை)", "Up to 100 Units", "Up to 500 Units", "Up to 200 Units"],
      answer: 0,
      explanation: "The scheme provides financial subsidies for rooftop solar systems providing up to 300 units of free power monthly."
    }
  },
  {
    id: "ca-2026-sch-2",
    title: "Thamizh Pudhalvan & Pudhumai Penn Schemes Expand Higher Education Enrolment Across Tamil Nadu",
    tamilTitle: "தமிழ்ப் புதல்வன் & புதுமைப் பெண் திட்டங்கள் - உயர்கல்வி சேர்க்கையில் சாதனை",
    category: "Government Schemes",
    timeframe: "weekly",
    date: "January 2026",
    summary: "Tamil Nadu's companion social welfare programs—Pudhumai Penn (for girl students) and Thamizh Pudhalvan (for boy students)—disbursed ₹1,000 monthly bank allowances to over 8 Lakh college students from government schools, propelling the Gross Enrolment Ratio (GER) in higher education to 52%, the highest in India.",
    tamilSummary: "அரசுப் பள்ளிகளில் பயின்று கல்லூரியில் சேரும் மாணவ-மாணவிகளுக்கு மாதம் ₹1,000 வழங்கும் திட்டங்கள் உயர்கல்வி சேர்க்கையை 52%-ஆக உயர்த்தியுள்ளன.",
    keyPoints: [
      "Pudhumai Penn was transformed from the Moovalur Ramamirtham Ammaiyar Higher Education Assurance Scheme.",
      "Thamizh Pudhalvan covers male students from government schools studying in ITI, Polytechnic, Diploma, and Degree courses.",
      "Directly addresses financial dropouts among underprivileged youth transitioning from school to university."
    ],
    examSignificance: "Directly mapped to Unit 9 (Education and Social Justice Milestones in Tamil Nadu).",
    practiceQuestion: {
      question: "Which state in India boasts the highest Gross Enrolment Ratio (GER) of over 51% in higher education as of recent reports?",
      options: ["Tamil Nadu (தமிழ்நாடு)", "Kerala", "Maharashtra", "Karnataka"],
      answer: 0,
      explanation: "Tamil Nadu has a Gross Enrolment Ratio (GER) in higher education exceeding 51%, nearly double the national average."
    }
  },

  // --- 7. AWARDS & HONOURS 2026 ---
  {
    id: "ca-2026-awa-1",
    title: "Padma Awards 2026 Announced: Celebrating Grassroots Innovators & Tamil Cultural Luminaries",
    tamilTitle: "2026 பத்ம விருதுகள் அறிவிப்பு: தமிழகத்தின் கலை, இலக்கியம் மற்றும் சமூகப் பணியாளர்களுக்கு கௌரவம்",
    category: "Awards",
    timeframe: "monthly",
    date: "January 2026",
    summary: "The President of India approved the conferment of Padma Awards 2026 on Republic Day, recognizing distinguished achievers across folk arts, indigenous agriculture, classical Tamil literature, and medical innovation.",
    tamilSummary: "குடியரசு தினத்தை முன்னிட்டு பாரம்பரிய கலைகள், இலக்கியம் மற்றும் மருத்துவத் துறைகளில் சாதித்த தமிழர்களுக்கு பத்ம விருதுகள் அறிவிக்கப்பட்டன.",
    keyPoints: [
      "Padma Vibhushan awarded for exceptional and distinguished service; Padma Bhushan for distinguished service of high order.",
      "Over 40% of awardees selected from the 'Unsung Heroes' category working at the grassroots level.",
      "Traditional folk artists of Thappattam, Villupattu, and organic seed conservers recognized."
    ],
    examSignificance: "Standard annual question in TNPSC Prelims (Current Affairs: National Awards and Honours).",
    practiceQuestion: {
      question: "Which of the following represents the highest civilian award in the Republic of India?",
      options: ["Bharat Ratna (பாரத ரத்னா)", "Padma Vibhushan", "Padma Bhushan", "Param Vir Chakra"],
      answer: 0,
      explanation: "Bharat Ratna is the highest civilian award, followed by Padma Vibhushan, Padma Bhushan, and Padma Shri."
    }
  },

  // --- 8. SPORTS 2026 ---
  {
    id: "ca-2026-spo-1",
    title: "ICC Men's T20 World Cup 2026 Hosted Across India and Sri Lanka",
    tamilTitle: "இந்தியா & இலங்கையில் நடைபெறும் ஐசிசி ஆடவர் டி20 உலகக் கோப்பை 2026",
    category: "Sports",
    timeframe: "monthly",
    date: "February 2026",
    summary: "The 10th edition of the ICC Men's T20 World Cup 2026 commenced in February 2026, jointly hosted by the Board of Control for Cricket in India (BCCI) and Sri Lanka Cricket, featuring 20 international teams competing across 55 matches.",
    tamilSummary: "இந்தியா மற்றும் இலங்கையில் 20 நாடுகளின் அணிகள் பங்கேற்கும் பத்தாவது டி20 உலகக் கோப்பை கிரிக்கெட் போட்டிகள் தொடங்கின.",
    keyPoints: [
      "Chennai's M.A. Chidambaram Stadium (Chepauk) hosted crucial marquee group encounters.",
      "Defending champions India sought back-to-back world titles following their 2024 triumph.",
      "Tournament format featured 4 groups of 5 teams leading to Super 8s and semifinals."
    ],
    examSignificance: "Standard TNPSC Sports category question on international championships and venues.",
    practiceQuestion: {
      question: "Which two nations are the official co-hosts of the 2026 ICC Men's T20 Cricket World Cup?",
      options: ["India and Sri Lanka (இந்தியா & இலங்கை)", "India and Bangladesh", "Australia and New Zealand", "England and Wales"],
      answer: 0,
      explanation: "The ICC awarded the 2026 Men's T20 World Cup co-hosting rights jointly to India and Sri Lanka."
    }
  },
  {
    id: "ca-2026-spo-2",
    title: "Tamil Nadu Dominates 45th Chess Olympiad & National Games Medal Tally",
    tamilTitle: "45-வது செஸ் ஒலிம்பியாட் மற்றும் தேசிய விளையாட்டுப் போட்டிகளில் தமிழக வீரர்கள் சாதனை",
    category: "Sports",
    timeframe: "weekly",
    date: "January 2026",
    summary: "Tamil Nadu continues its reputation as the 'Chess Capital of India' with Grandmasters D. Gukesh, R. Praggnanandhaa, and Vaishali Rameshbabu winning international accolades, while the state delegation ranked among the top 3 in the National Games.",
    tamilSummary: "இந்தியாவின் 'செஸ் தலைநகரமான' தமிழ்நாட்டின் கிராண்ட்மாஸ்டர்கள் சர்வதேச போட்டிகளில் பதக்கங்களை வென்று சாதனை படைத்துள்ளனர்.",
    keyPoints: [
      "Tamil Nadu has produced over 30 of India's 85+ International Chess Grandmasters.",
      "State-funded Champions Development Scheme (CDS) delivers world-class coaching grants.",
      "Chennai hosted the 44th Chess Olympiad in 2022 at Mamallapuram."
    ],
    examSignificance: "High importance for Sports Personality achievements in Tamil Nadu (Unit 8 and General Awareness).",
    practiceQuestion: {
      question: "Which historic UNESCO World Heritage coastal town in Tamil Nadu hosted the 44th FIDE Chess Olympiad in 2022?",
      options: ["Mamallapuram (மாமல்லபுரம்)", "Poompuhar", "Kanyakumari", "Rameswaram"],
      answer: 0,
      explanation: "Mamallapuram (Mahabalipuram) hosted the historic 44th FIDE Chess Olympiad in July-August 2022."
    }
  },

  // --- 9. ENVIRONMENT & BIODIVERSITY 2026 ---
  {
    id: "ca-2026-env-1",
    title: "Tamil Nadu Designates 18th Ramsar Wetland Site & Expands Project Nilgiri Tahr",
    tamilTitle: "தமிழ்நாட்டின் 18-வது ராம்சார் ஈரநிலம் அறிவிப்பு & நீலகிரி வரையாடு பாதுகாப்புத் திட்டம்",
    category: "Environment",
    timeframe: "monthly",
    date: "February 2026",
    summary: "Tamil Nadu consolidated its rank as the state with the highest number of Ramsar Wetland Sites of International Importance in India (18 sites), while the Forest Department conducted the synchronized census of the endangered state animal—the Nilgiri Tahr (Nilgiritragus hylocrius).",
    tamilSummary: "இந்தியாவிலேயே அதிக எண்ணிக்கையிலான 18 ராம்சார் ஈரநிலங்களைக் கொண்ட மாநிலமாக தமிழ்நாடு திகழ்கிறது.",
    keyPoints: [
      "Tamil Nadu leads India with 18 designated Ramsar sites including Point Calimere, Vedanthangal, Pichavaram, and Kazhuveli.",
      "Project Nilgiri Tahr was launched with a budget of ₹25 Crore for radio-collaring, habitat restoration, and annual census.",
      "October 7 is celebrated annually as Nilgiri Tahr Day in honor of pioneering conservationist Dr. E.R.C. Davidar."
    ],
    examSignificance: "Direct hit for General Science, Ecology, Environment, and Biodiversity in TNPSC.",
    practiceQuestion: {
      question: "Which Indian state possesses the highest number of Ramsar Wetland Sites of International Importance as of 2026?",
      options: ["Tamil Nadu (தமிழ்நாடு - 18 தளங்கள்)", "Uttar Pradesh", "Kerala", "West Bengal"],
      answer: 0,
      explanation: "Tamil Nadu leads all Indian states with 18 internationally designated Ramsar wetland sites."
    }
  },

  // --- 10. IMPORTANT DAYS & THEMES 2026 ---
  {
    id: "ca-2026-day-1",
    title: "World Water Day 2026: Accelerating Transboundary Aquifer & Groundwater Resilience",
    tamilTitle: "உலக தண்ணீர் தினம் 2026: நிலத்தடி நீர் மேலாண்மை & சர்வதேச நீர் பாதுகாப்பு",
    category: "Important Days",
    timeframe: "monthly",
    date: "March 2026",
    summary: "Observed globally on 22 March, World Water Day 2026 focused on transboundary groundwater diplomacy, aquifer recharge missions, and traditional tank restoration (Kudimaramathu) to achieve universal access to safe water (SDG 6).",
    tamilSummary: "மார்ச் 22 அன்று அனுசரிக்கப்படும் உலக தண்ணீர் தினம் நிலத்தடி நீர் பாதுகாப்பு மற்றும் பாரம்பரிய ஏரி-குளங்கள் தூர்வாருதலை வலியுறுத்துகிறது.",
    keyPoints: [
      "World Water Day is observed every year on 22 March following the 1992 UN Rio Conference recommendation.",
      "Tamil Nadu's ancient Chola and Pandya irrigation tank cascades (Eri networks) recognized as model decentralized recharge systems.",
      "Aligned with the UN Sustainable Development Goal 6 (Clean Water and Sanitation for all)."
    ],
    examSignificance: "Standard question in TNPSC General Knowledge on Important Days, Observances, and Global Themes.",
    practiceQuestion: {
      question: "On which date is World Water Day observed internationally every year under the auspices of the United Nations?",
      options: ["March 22 (மார்ச் 22)", "April 22", "June 5", "February 2"],
      answer: 0,
      explanation: "World Water Day is observed on March 22; Earth Day is on April 22, and World Environment Day is on June 5."
    }
  }
];
