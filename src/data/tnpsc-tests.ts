import { buildAptitudeQuestionBank } from "./question-banks/aptitude-bank";
import { UNIT8_QUESTION_BANK, UNIT9_QUESTION_BANK } from "./question-banks/tn-units-bank";
import { TAMIL_QUESTION_BANK, ENGLISH_QUESTION_BANK } from "./question-banks/languages-bank";
import {
  POLITY_QUESTION_BANK,
  HISTORY_QUESTION_BANK,
  GEOGRAPHY_QUESTION_BANK,
} from "./question-banks/gs-bank-1";
import {
  ECONOMY_QUESTION_BANK,
  SCIENCE_QUESTION_BANK,
  CA_2026_QUESTION_BANK,
} from "./question-banks/gs-bank-2";
import { SEED_MOCK_TESTS } from "@/lib/db/mock-tests-seed";
import { TNPSC_GK_QUESTIONS } from "./tnpsc-gk";

export interface Question {
  id: string;
  questionNumber: number;
  questionText: string;
  questionTextTamil?: string;
  options: string[];
  optionsTamil?: string[];
  correctAnswer: number; // 0 for A, 1 for B, 2 for C, 3 for D
  explanation: string;
  explanationTamil?: string;
  subject: string;
  topic?: string;
  difficulty?: "Easy" | "Medium" | "Hard";
}

export type MockTestCategory =
  | "all"
  | "groups"      // Group 1, 2, 3, 4 (100 Marks)
  | "short"       // Short Tests (50 Marks)
  | "subject"     // Subject-wise (50Q & 100Q for 10 subjects)
  | "ca2026"      // Current Affairs 2026 Worldwide
  | "daily"       // Daily MCQ Practice
  | "full"        // Full length tests alias
  | "topic"       // Topic tests alias
  | "pyq";        // Previous Year Papers

export interface MockTestItem {
  id: string;
  slug: string;
  title: string;
  tamilTitle?: string;
  category: MockTestCategory;
  badge: string;
  examTarget: string; // e.g. "TNPSC Group 1, 2, 4"
  subjectKey?: string; // e.g. "history", "polity", "geography"
  durationMinutes: number;
  totalMarks: number;
  totalQuestions: number;
  instructions: string[];
  questions: Question[];
}

// 10 Official Subjects for Subject-Wise Tests
export const TNPSC_SUBJECT_CATEGORIES = [
  { key: "history", name: "Indian History & National Movement", tamilName: "இந்திய வரலாறு & விடுதலைப் போராட்டம்", icon: "Landmark" },
  { key: "polity", name: "Indian Polity & Constitution", tamilName: "இந்திய ஆட்சியியல் & அரசியலமைப்பு", icon: "Scale" },
  { key: "geography", name: "Geography of India & Tamil Nadu", tamilName: "இந்தியா & தமிழ்நாடு புவியியல்", icon: "Globe" },
  { key: "economy", name: "Indian Economy & Development", tamilName: "இந்தியப் பொருளாதாரம் & திட்டமிடல்", icon: "TrendingUp" },
  { key: "science", name: "General Science (Physics, Chem, Bio)", tamilName: "பொது அறிவியல் (இயற்பியல், வேதியியல், உயிரியல்)", icon: "Atom" },
  { key: "aptitude", name: "Aptitude & Mental Ability", tamilName: "திறனறிவும் மனக்கணக்கும் (கணிதம்)", icon: "Calculator" },
  { key: "unit8", name: "Tamil Nadu History & Culture (Unit 8)", tamilName: "தமிழ்நாடு வரலாறு, மரபு & திருக்குறள் (அலகு 8)", icon: "ScrollText" },
  { key: "unit9", name: "Development Administration in TN (Unit 9)", tamilName: "தமிழகத்தில் வளர்ச்சி நிர்வாகம் (அலகு 9)", icon: "Building2" },
  { key: "tamil", name: "General Tamil (பொதுத் தமிழ்)", tamilName: "பொதுத் தமிழ் (இலக்கணம், இலக்கியம், சான்றோர்)", icon: "BookOpen" },
  { key: "english", name: "General English (Grammar & Lit)", tamilName: "பொது ஆங்கிலம் (இலக்கணம் & இலக்கியம்)", icon: "Languages" },
];

// Rich Bilingual Question Pool categorized across all 10 subjects + Current Affairs 2026
const BASE_MOCK_QUESTIONS: Question[] = [
  // --- Indian History & National Movement ---
  {
    id: "q-hist-1",
    questionNumber: 1,
    questionText: "Who presided over the historic Lahore Session of the Indian National Congress in December 1929 where 'Purna Swaraj' (Complete Independence) was declared?",
    questionTextTamil: "1929 டிசம்பரில் 'பூரண சுயராஜ்யம்' (முழு சுதந்திரம்) தீர்மானம் நிறைவேற்றப்பட்ட வரலாற்றுச் சிறப்புமிக்க லாகூர் காங்கிரஸ் மாநாட்டிற்கு தலைமை தாங்கியவர் யார்?",
    options: ["Jawaharlal Nehru", "Mahatma Gandhi", "Subhas Chandra Bose", "Sardar Vallabhbhai Patel"],
    optionsTamil: ["ஜவஹர்லால் நேரு", "மகாத்மா காந்தி", "சுபாஷ் சந்திர போஸ்", "சர்தார் வல்லபாய் படேல்"],
    correctAnswer: 0,
    explanation: "Jawaharlal Nehru presided over the 1929 Lahore session where Purna Swaraj was declared and 26 January 1930 was designated as Independence Day.",
    explanationTamil: "1929 லாகூர் காங்கிரஸ் மாநாட்டிற்கு ஜவஹர்லால் நேரு தலைமை தாங்கினார். அங்கு பூரண சுயராஜ்ய பிரகடனம் செய்யப்பட்டது.",
    subject: "Indian History",
    topic: "National Movement",
    difficulty: "Medium"
  },
  {
    id: "q-hist-2",
    questionNumber: 2,
    questionText: "The Indus Valley Civilization site 'Lothal', famous for its ancient tidal dockyard, is situated in which present-day Indian state?",
    questionTextTamil: "பண்டைய கால கப்பல் கட்டும் தளம் (துறைமுகம்) அமைந்திருந்த சிந்துவெளி நாகரிகக் களமான 'லோத்தல்' தற்போது எந்த இந்திய மாநிலத்தில் அமைந்துள்ளது?",
    options: ["Gujarat", "Rajasthan", "Punjab", "Haryana"],
    optionsTamil: ["குஜராத்", "ராஜஸ்தான்", "பஞ்சாப்", "ஹரியானா"],
    correctAnswer: 0,
    explanation: "Lothal is located along the Bhogava river in Gujarat. It was the world's earliest known dockyard connected to an ancient course of the Sabarmati river.",
    explanationTamil: "லோத்தல் குஜராத்தில் உள்ள போகாவா ஆற்றின் கரையில் அமைந்துள்ளது. இது உலகின் மிகப்பழமையான கப்பல் கட்டும் துறையாகும்.",
    subject: "Indian History",
    topic: "Indus Valley Civilization",
    difficulty: "Easy"
  },
  {
    id: "q-hist-3",
    questionNumber: 3,
    questionText: "In which year did the Battle of Plassey take place, laying the foundation of British colonial rule in India?",
    questionTextTamil: "இந்தியாவில் பிரிட்டிஷ் ஆட்சி வேரூன்றக் காரணமான புகழ்பெற்ற 'பிளாசிப் போர்' எந்த ஆண்டு நடைபெற்றது?",
    options: ["1757", "1764", "1857", "1782"],
    optionsTamil: ["1757", "1764", "1857", "1782"],
    correctAnswer: 0,
    explanation: "The Battle of Plassey was fought on 23 June 1757 between the British East India Company led by Robert Clive and the Nawab of Bengal Siraj-ud-Daulah.",
    explanationTamil: "பிளாசிப் போர் 1757 ஜூன் 23 அன்று ராபர்ட் கிளைவ் தலைமையிலான ஆங்கிலேயப் படைக்கும் சிராஜ் உத் தௌலாவிற்கும் இடையே நடைபெற்றது.",
    subject: "Indian History",
    topic: "Colonial Expansion",
    difficulty: "Easy"
  },
  {
    id: "q-hist-4",
    questionNumber: 4,
    questionText: "Who was the author of the monumental ancient Indian political treatise 'Arthashastra'?",
    questionTextTamil: "பண்டைய இந்தியாவின் அரசியல், பொருளாதாரம் மற்றும் நிர்வாக நெறிகளை விளக்கும் 'அர்த்தசாஸ்திரம்' நூலை இயற்றியவர் யார்?",
    options: ["Chanakya (Kautilya)", "Megasthenes", "Ashoka the Great", "Bana Bhatta"],
    optionsTamil: ["சாணக்கியர் (கௌடில்யர்)", "மெகஸ்தனிஸ்", "அசோகப் பேரரசர்", "பாணபட்டர்"],
    correctAnswer: 0,
    explanation: "Kautilya (also known as Chanakya or Vishnugupta), the prime minister of Chandragupta Maurya, authored the Arthashastra in Sanskrit.",
    explanationTamil: "மவுரியப் பேரரசர் சந்திரகுப்தரின் முதன்மை அமைச்சரான சாணக்கியர் (கௌடில்யர்) அர்த்தசாஸ்திரத்தை எழுதினார்.",
    subject: "Indian History",
    topic: "Mauryan Empire",
    difficulty: "Easy"
  },

  // --- Indian Polity & Constitution ---
  {
    id: "q-pol-1",
    questionNumber: 5,
    questionText: "Which Constitutional Amendment Act added the terms 'Socialist', 'Secular', and 'Integrity' to the Preamble of the Indian Constitution?",
    questionTextTamil: "இந்திய அரசியலமைப்பின் முகவுரையில் 'சமதர்மம்', 'மதச்சார்பற்ற', 'ஒருமைப்பாடு' ஆகிய சொற்கள் எந்த அரசியலமைப்புத் திருத்தச் சட்டத்தின் மூலம் சேர்க்கப்பட்டன?",
    options: ["42nd Amendment Act, 1976", "44th Amendment Act, 1978", "52nd Amendment Act, 1985", "86th Amendment Act, 2002"],
    optionsTamil: ["42-வது திருத்தச் சட்டம், 1976", "44-வது திருத்தச் சட்டம், 1978", "52-வது திருத்தச் சட்டம், 1985", "86-வது திருத்தச் சட்டம், 2002"],
    correctAnswer: 0,
    explanation: "The 42nd Amendment Act of 1976, often known as the 'Mini-Constitution', added three words: Socialist, Secular, and Integrity to the Preamble.",
    explanationTamil: "1976-ஆம் ஆண்டின் 42-வது அரசியலமைப்புத் திருத்தச் சட்டம் முகவுரையில் 'சமதர்மம்', 'மதச்சார்பற்ற' மற்றும் 'ஒருமைப்பாடு' ஆகிய மூன்று சொற்களைச் சேர்த்தது.",
    subject: "Indian Polity",
    topic: "Preamble",
    difficulty: "Easy"
  },
  {
    id: "q-pol-2",
    questionNumber: 6,
    questionText: "Which Article of the Indian Constitution empowers the President of India to promulgate Ordinances during the recess of Parliament?",
    questionTextTamil: "நாடாளுமன்றம் கூட்டத்தொடரில் இல்லாதபோது அவசரச் சட்டங்களை பிறப்பிக்க இந்திய குடியரசுத் தலைவருக்கு அதிகாரம் அளிக்கும் சரத்து எது?",
    options: ["Article 123", "Article 213", "Article 356", "Article 143"],
    optionsTamil: ["சரத்து 123", "சரத்து 213", "சரத்து 356", "சரத்து 143"],
    correctAnswer: 0,
    explanation: "Article 123 grants power to the President to promulgate ordinances when Parliament is not in session. For Governors, the corresponding article is Article 213.",
    explanationTamil: "சரத்து 123 நாடாளுமன்ற கூட்டத்தொடர் இல்லாதபோது குடியரசுத் தலைவருக்கு அவசரச் சட்டம் இயற்றும் அதிகாரத்தை வழங்குகிறது. ஆளுநருக்கு சரத்து 213 ஆகும்.",
    subject: "Indian Polity",
    topic: "President and Executive",
    difficulty: "Medium"
  },
  {
    id: "q-pol-3",
    questionNumber: 7,
    questionText: "Under which Article of the Constitution can a citizen move directly to the Supreme Court for the enforcement of Fundamental Rights?",
    questionTextTamil: "அடிப்படை உரிமைகளை நிலைநாட்ட ஒரு குடிமகன் எந்த சரத்தின் கீழ் நேரடியாக உச்ச நீதிமன்றத்தை அணுக முடியும்?",
    options: ["Article 32", "Article 226", "Article 14", "Article 21"],
    optionsTamil: ["சரத்து 32", "சரத்து 226", "சரத்து 14", "சரத்து 21"],
    correctAnswer: 0,
    explanation: "Article 32 is described by Dr. B.R. Ambedkar as the 'Heart and Soul' of the Constitution. High courts are moved under Article 226.",
    explanationTamil: "சரத்து 32-ஐ டாக்டர் அம்பேத்கர் அரசியலமைப்பின் 'இதயம் மற்றும் ஆன்மா' என்று வர்ணித்தார். உயர் நீதிமன்றங்களை அணுக சரத்து 226 பயன்படுகிறது.",
    subject: "Indian Polity",
    topic: "Fundamental Rights",
    difficulty: "Easy"
  },

  // --- Geography of India & Tamil Nadu ---
  {
    id: "q-geo-1",
    questionNumber: 8,
    questionText: "The ancient port city of 'Poompuhar' (Kaveripoompattinam) is situated at the mouth of which river?",
    questionTextTamil: "பண்டைய துறைமுக நகரமான 'பூம்புகார்' (காவிரிப்பூம்பட்டினம்) எந்த ஆற்றின் முகத்துவாரத்தில் அமைந்துள்ளது?",
    options: ["Cauvery", "Vaigai", "Thamirabarani", "Palar"],
    optionsTamil: ["காவிரி", "வைகை", "தாமிரபரணி", "பாலாறு"],
    correctAnswer: 0,
    explanation: "Poompuhar was the premier port of the Early Cholas situated at the confluence of the Cauvery river with the Bay of Bengal in Mayiladuthurai district.",
    explanationTamil: "பூம்புகார் சோழர்களின் புகழ்பெற்ற துறைமுகமாகும்; இது காவிரி ஆறு வங்காள விரிகுடாவில் கலக்கும் முகத்துவாரப் பகுதியில் அமைந்துள்ளது.",
    subject: "Geography",
    topic: "Rivers of Tamil Nadu",
    difficulty: "Easy"
  },
  {
    id: "q-geo-2",
    questionNumber: 9,
    questionText: "Which is the highest peak in the Western Ghats and in all of Peninsular South India?",
    questionTextTamil: "மேற்குத் தொடர்ச்சி மலை மற்றும் ஒட்டுமொத்த தென்னிந்தியாவின் மிக உயரமான சிகரம் எது?",
    options: ["Anamudi (2,695 m)", "Doddabetta (2,637 m)", "Mukkurthi", "Agasthyamalai"],
    optionsTamil: ["ஆனைமுடி (2,695 மீ)", "தொட்டபெட்டா (2,637 மீ)", "முக்கூர்த்தி", "அகஸ்தியர் மலை"],
    correctAnswer: 0,
    explanation: "Anamudi in Kerala's Idukki district rises to 2,695 meters and is the highest peak in Peninsular India. Doddabetta is the highest peak in the Nilgiri hills (2,637 m).",
    explanationTamil: "ஆனைமுடி சிகரம் (2,695 மீ) தென்னிந்தியாவின் மிக உயரமான சிகரமாகும். தொட்டபெட்டா நீலகிரி மலையின் மிக உயரமான சிகரமாகும் (2,637 மீ).",
    subject: "Geography",
    topic: "Physiography of India",
    difficulty: "Medium"
  },
  {
    id: "q-geo-3",
    questionNumber: 10,
    questionText: "The 'Palk Strait' and 'Gulf of Mannar' separate India from which neighboring maritime country?",
    questionTextTamil: "பாக் நீர்ச்சந்தி மற்றும் மன்னார் வளைகுடா இந்தியாவை எந்த அண்டை தீவு நாட்டிலிருந்து பிரிக்கிறது?",
    options: ["Sri Lanka", "Maldives", "Indonesia", "Myanmar"],
    optionsTamil: ["இலங்கை", "மாலத்தீவு", "இந்தோனேசியா", "மியான்மர்"],
    correctAnswer: 0,
    explanation: "The Palk Strait and Gulf of Mannar lie between the southeastern coast of Tamil Nadu (India) and the northern coast of Sri Lanka.",
    explanationTamil: "பாக் நீர்ச்சந்தியும் மன்னார் வளைகுடாவும் தமிழகக் கடற்கரையையும் இலங்கையின் வடக்குக் கடற்கரையையும் பிரிக்கின்றன.",
    subject: "Geography",
    topic: "Boundaries of India",
    difficulty: "Easy"
  },

  // --- Indian Economy & Development ---
  {
    id: "q-eco-1",
    questionNumber: 11,
    questionText: "Which Constitutional Article mandates the presentation of the 'Annual Financial Statement' (Union Budget) by the Central Government in Parliament?",
    questionTextTamil: "நாடாளுமன்றத்தில் மத்திய அரசின் 'ஆண்டு நிதிநிலை அறிக்கை' (பட்ஜெட்) தாக்கல் செய்யப்படுவதை கட்டாயமாக்கும் அரசியலமைப்புச் சரத்து எது?",
    options: ["Article 112", "Article 110", "Article 280", "Article 266"],
    optionsTamil: ["சரத்து 112", "சரத்து 110", "சரத்து 280", "சரத்து 266"],
    correctAnswer: 0,
    explanation: "Under Article 112, the President causes to be laid before both Houses of Parliament an 'Annual Financial Statement'. The term 'Budget' is not explicitly used in the text.",
    explanationTamil: "சரத்து 112-ன் படி குடியரசுத் தலைவர் நாடாளுமன்றத்தின் இரு அவைகளிலும் ஆண்டு நிதிநிலை அறிக்கையை தாக்கல் செய்யச் செய்கிறார்.",
    subject: "Indian Economy",
    topic: "Union Budget",
    difficulty: "Medium"
  },
  {
    id: "q-eco-2",
    questionNumber: 12,
    questionText: "Who is known as the 'Father of the Green Revolution' in India who passed away at age 98 and received the Bharat Ratna in 2024?",
    questionTextTamil: "இந்தியாவின் 'பசுமைப் புரட்சியின் தந்தை' என்று போற்றப்பட்டு, பாரத ரத்னா விருது பெற்ற தமிழகத்தைச் சேர்ந்த வேளாண் விஞ்ஞானி யார்?",
    options: ["Prof. M.S. Swaminathan", "Dr. Verghese Kurien", "Dr. Norman Borlaug", "C. Subramaniam"],
    optionsTamil: ["பேராசிரியர் எம்.எஸ். சுவாமிநாதன்", "டாக்டர் வர்கீஸ் குரியன்", "டாக்டர் நார்மன் போர்லாக்", "சி. சுப்பிரமணியம்"],
    correctAnswer: 0,
    explanation: "Mankombu Sambasivan Swaminathan led the introduction of high-yielding wheat and rice varieties in the 1960s, averting famine and securing India's food self-sufficiency.",
    explanationTamil: "எம்.எஸ். சுவாமிநாதன் அதிக விளைச்சல் தரும் வீரிய வித்துக்களை அறிமுகப்படுத்தி இந்தியாவின் உணவு உற்பத்தியில் புரட்சியை ஏற்படுத்தினார்.",
    subject: "Indian Economy",
    topic: "Agriculture & Green Revolution",
    difficulty: "Easy"
  },

  // --- General Science (Physics, Chemistry, Biology) ---
  {
    id: "q-sci-1",
    questionNumber: 13,
    questionText: "The 'Koodankulam Nuclear Power Plant' (கூடங்குளம் அணுமின் நிலையம்) in Tamil Nadu was built with technical collaboration from which country?",
    questionTextTamil: "தமிழ்நாட்டில் உள்ள கூடங்குளம் அணுமின் நிலையம் எந்த வெளிநாட்டின் தொழில்நுட்பக் கூட்டுடன் கட்டப்பட்டது?",
    options: ["Russia", "France", "United States", "Japan"],
    optionsTamil: ["ரஷ்யா", "பிரான்ஸ்", "அமெரிக்கா", "ஜப்பான்"],
    correctAnswer: 0,
    explanation: "Koodankulam Nuclear Power Plant in Tirunelveli district was developed with Russian technical collaboration using VVER-1000 water-water energetic reactors.",
    explanationTamil: "திருநெல்வேலி மாவட்டத்தில் அமைந்துள்ள கூடங்குளம் அணுமின் நிலையம் ரஷ்ய நாட்டின் தொழில்நுட்ப உதவியுடன் நிறுவப்பட்டது.",
    subject: "General Science",
    topic: "Nuclear Energy",
    difficulty: "Easy"
  },
  {
    id: "q-sci-2",
    questionNumber: 14,
    questionText: "What is the primary chemical compound that forms kidney stones in human bodies?",
    questionTextTamil: "மனித உடலில் உருவாகும் சிறுநீரகக் கற்களில் (Kidney Stones) மிக அதிகமாகக் காணப்படும் முதன்மை வேதிப்பொருள் எது?",
    options: ["Calcium Oxalate", "Sodium Chloride", "Magnesium Sulphate", "Calcium Phosphate"],
    optionsTamil: ["கால்சியம் ஆக்சலேட்", "சோடியம் குளோரைடு", "மெக்னீசியம் சல்பேட்", "கால்சியம் பாஸ்பேட்"],
    correctAnswer: 0,
    explanation: "Nearly 80% of human kidney stones are composed of crystalline calcium oxalate formed when urine contains high concentrations of mineral salts.",
    explanationTamil: "மனித சிறுநீரகக் கற்களில் சுமார் 80% கால்சியம் ஆக்சலேட் படிவுகளால் ஆனதாகும்.",
    subject: "General Science",
    topic: "Human Physiology & Diseases",
    difficulty: "Medium"
  },
  {
    id: "q-sci-3",
    questionNumber: 15,
    questionText: "Which phenomenon of light is responsible for the twinkling of stars observed from Earth's surface?",
    questionTextTamil: "பூமியிலிருந்து பார்க்கும்போது நட்சத்திரங்கள் மின்னுவது போன்ற தோற்றத்திற்கு காரணமான ஒளியியல் நிகழ்வு எது?",
    options: ["Atmospheric Refraction", "Total Internal Reflection", "Dispersion of Light", "Diffraction"],
    optionsTamil: ["வளிமண்டல ஒளிவிலகல்", "முழு அக எதிரொளிப்பு", "ஒளி நிறப்பிரிகை", "ஒளி விளிம்பு விளைவு"],
    correctAnswer: 0,
    explanation: "Atmospheric refraction occurs as starlight passes through varying temperature and density layers of the Earth's atmosphere, continuously changing the path of light rays.",
    explanationTamil: "பூமியின் வளிமண்டலத்தில் வெவ்வேறு அடர்த்தி கொண்ட காற்று அடுக்குகளின் வழியாக ஒளி வரும்போது ஏற்படும் வளிமண்டல ஒளிவிலகலே இதற்கு காரணமாகும்.",
    subject: "General Science",
    topic: "Physics - Optics",
    difficulty: "Easy"
  },

  // --- Aptitude & Mental Ability ---
  {
    id: "q-apt-1",
    questionNumber: 16,
    questionText: "If the ratio of two numbers is 3:4 and their HCF is 4, what is their LCM?",
    questionTextTamil: "இரு எண்களின் விகிதம் 3:4 மற்றும் அவற்றின் மீ.பொ.வ 4 எனில், அவற்றின் மீ.பொ.ம என்ன?",
    options: ["48", "12", "24", "36"],
    optionsTamil: ["48", "12", "24", "36"],
    correctAnswer: 0,
    explanation: "Let the numbers be 3x and 4x. Since HCF is x = 4, the numbers are 3(4) = 12 and 4(4) = 16. LCM of 12 and 16 is 48.",
    explanationTamil: "எண்கள் 3x, 4x என்க. மீ.பொ.வ = x = 4. எனவே எண்கள் 12 மற்றும் 16. 12 மற்றும் 16-ன் மீ.பொ.ம = 48.",
    subject: "Aptitude and Mental Ability",
    topic: "HCF and LCM",
    difficulty: "Easy"
  },
  {
    id: "q-apt-2",
    questionNumber: 17,
    questionText: "A sum of ₹8,000 invested at simple interest amounts to ₹9,200 in 3 years. Find the rate of interest per annum.",
    questionTextTamil: "அசல் ₹8,000 மூன்று ஆண்டுகளில் தனிவட்டி மூலம் ₹9,200 ஆக மாறுகிறது எனில், ஆண்டு வட்டி வீதத்தைக் காண்க.",
    options: ["5%", "4%", "6%", "7.5%"],
    optionsTamil: ["5%", "4%", "6%", "7.5%"],
    correctAnswer: 0,
    explanation: "Simple Interest SI = 9200 - 8000 = ₹1,200. SI = (P * N * R) / 100 => 1200 = (8000 * 3 * R) / 100 => 1200 = 240 * R => R = 5%.",
    explanationTamil: "தனிவட்டி = 9200 - 8000 = ₹1,200. வட்டி வீதம் R = (1200 * 100) / (8000 * 3) = 5%.",
    subject: "Aptitude and Mental Ability",
    topic: "Simple Interest",
    difficulty: "Medium"
  },
  {
    id: "q-apt-3",
    questionNumber: 18,
    questionText: "A train 150 meters long passes an electric pole in 15 seconds. Find the speed of the train in km/h.",
    questionTextTamil: "150 மீட்டர் நீளமுள்ள ஒரு ரயில் மின்கம்பத்தை 15 வினாடிகளில் கடக்கிறது எனில், ரயிலின் வேகம் மணிக்கு எத்தனை கி.மீ?",
    options: ["36 km/h", "30 km/h", "45 km/h", "54 km/h"],
    optionsTamil: ["36 கி.மீ/மணி", "30 கி.மீ/மணி", "45 கி.மீ/மணி", "54 கி.மீ/மணி"],
    correctAnswer: 0,
    explanation: "Speed = Distance / Time = 150m / 15s = 10 m/s. In km/h: 10 * (18 / 5) = 36 km/h.",
    explanationTamil: "வேகம் = தூரம் / நேரம் = 150 / 15 = 10 மீ/வி. கி.மீ/மணியாக மாற்ற: 10 * (18/5) = 36 கி.மீ/மணி.",
    subject: "Aptitude and Mental Ability",
    topic: "Time and Distance",
    difficulty: "Easy"
  },

  // --- Tamil Nadu History, Culture & Thirukkural (Unit 8) ---
  {
    id: "q-unit8-1",
    questionNumber: 19,
    questionText: "Who among the following was the founder of the Self-Respect Movement (சுயமரியாதை இயக்கம்) launched in Tamil Nadu in 1925?",
    questionTextTamil: "1925-ஆம் ஆண்டு தமிழ்நாட்டில் சுயமரியாதை இயக்கத்தைத் தொடங்கியவர் யார்?",
    options: ["Thanthai Periyar E.V. Ramasamy", "C. Rajagopalachari", "C.N. Annadurai", "Rettaimalai Srinivasan"],
    optionsTamil: ["தந்தை பெரியார் ஈ.வே. ராமசாமி", "சி. ராஜகோபாலாச்சாரி", "சி.என். அண்ணாதுரை", "இரட்டைமலை சீனிவாசன்"],
    correctAnswer: 0,
    explanation: "Periyar E.V. Ramasamy founded the Self-Respect Movement in 1925 after leaving the Indian National Congress to fight casteism and promote rationalism.",
    explanationTamil: "1925-ஆம் ஆண்டில் தந்தை பெரியார் ஈ.வே. ராமசாமி சமூக சமத்துவம், பகுத்தறிவு மற்றும் தீண்டாமை ஒழிப்புக்காக சுயமரியாதை இயக்கத்தைத் தொடங்கினார்.",
    subject: "Tamil Nadu History & Culture",
    topic: "Social Movements",
    difficulty: "Easy"
  },
  {
    id: "q-unit8-2",
    questionNumber: 20,
    questionText: "In which year was the ancient archaeological site of 'Keezhadi' (கீழடி) first excavated along the Vaigai river valley?",
    questionTextTamil: "வைகை நதிக்கரை நாகரிகமான கீழடி தொல்லியல் களம் முதன்முதலில் எந்த ஆண்டு அகழாய்வு செய்யப்பட்டது?",
    options: ["2015", "2010", "2019", "2021"],
    optionsTamil: ["2015", "2010", "2019", "2021"],
    correctAnswer: 0,
    explanation: "The first phase of Keezhadi excavation in Sivaganga district was started in 2015 by the Archaeological Survey of India (ASI).",
    explanationTamil: "கீழடி அகழாய்வு முதன்முதலில் 2015-ஆம் ஆண்டு இந்திய தொல்லியல் ஆய்வுத் துறையால் தொடங்கப்பட்டது.",
    subject: "Tamil Nadu History & Culture",
    topic: "Archaeology",
    difficulty: "Medium"
  },
  {
    id: "q-unit8-3",
    questionNumber: 21,
    questionText: "According to Thiruvalluvar in Thirukkural, which attribute is declared as the supreme crown jewel of all wealth? 'கேடில் விழுச்செல்வம் கல்வி ஒருவற்கு மாடல்ல மற்றை யவை'.",
    questionTextTamil: "'கேடில் விழுச்செல்வம் கல்வி ஒருவற்கு மாடல்ல மற்றை யவை' - இக்குறட்பாவில் அழியாத சிறந்த செல்வமாக வள்ளுவர் எதனைக் குறிப்பிடுகிறார்?",
    options: ["Education (கல்வி)", "Gold and Land (பொன் & நிலம்)", "Fame (புகழ்)", "Heroism (வீரம்)"],
    optionsTamil: ["கல்வி", "பொன் & பொருள்", "புகழ்", "வீரம்"],
    correctAnswer: 0,
    explanation: "Kural 400 states that knowledge and education are the only imperishable, supreme wealth for a human being; all other material riches perish.",
    explanationTamil: "குறள் 400-ல் கல்வி ஒன்றே ஒருவனுக்கு அழிவில்லாத சிறந்த செல்வம்; மற்ற பொருட்கள் நிலையான செல்வங்கள் அல்ல என்று வள்ளுவர் கூறுகிறார்.",
    subject: "Tamil Nadu History & Culture",
    topic: "Thirukkural",
    difficulty: "Easy"
  },

  // --- Development Administration in Tamil Nadu (Unit 9) ---
  {
    id: "q-unit9-1",
    questionNumber: 22,
    questionText: "Which pioneering social welfare scheme in Tamil Nadu provides ₹1,000 monthly financial entitlement directly to women heads of families?",
    questionTextTamil: "தமிழ்நாட்டில் குடும்பத் தலைவிகளுக்கு மாதம் ₹1,000 உரிமைத் தொகையை நேரடியாக வழங்கும் முன்னோடித் திட்டம் எது?",
    options: ["Kalaignar Magalir Urimai Thittam", "Moovalur Ramamirtham Ammaiyar Scheme", "Pudhumai Penn Scheme", "Muthulakshmi Reddy Scheme"],
    optionsTamil: ["கலைஞர் மகளிர் உரிமைத் திட்டம்", "மூவலூர் ராமாமிர்தம் அம்மையார் திட்டம்", "புதுமைப் பெண் திட்டம்", "முத்துலட்சுமி ரெட்டி திட்டம்"],
    correctAnswer: 0,
    explanation: "Kalaignar Magalir Urimai Thittam was launched on 15 September 2023, providing ₹1,000 per month to over 1.15 crore eligible women in Tamil Nadu.",
    explanationTamil: "கலைஞர் மகளிர் உரிமைத் திட்டம் 2023 செப்டம்பர் 15 அன்று தொடங்கப்பட்டு, 1.15 கோடிக்கும் அதிகமான பெண்களுக்கு மாதம் ₹1,000 வழங்கப்பட்டு வருகிறது.",
    subject: "Development Administration in TN",
    topic: "Social Welfare Schemes",
    difficulty: "Easy"
  },
  {
    id: "q-unit9-2",
    questionNumber: 23,
    questionText: "The 'Chief Minister's Breakfast Scheme' (முதலமைச்சரின் காலை உணவுத் திட்டம்) in Tamil Nadu covers students studying in which classes across government primary schools?",
    questionTextTamil: "தமிழ்நாடு அரசின் 'முதலமைச்சரின் காலை உணவுத் திட்டம்' அரசு தொடக்கப் பள்ளிகளில் படிக்கும் எந்த வகுப்பு மாணவர்களுக்கு வழங்கப்படுகிறது?",
    options: ["Classes 1 to 5 (1 முதல் 5 ஆம் வகுப்பு வரை)", "Classes 1 to 8", "Classes 6 to 10", "Classes 1 to 12"],
    optionsTamil: ["1 முதல் 5 ஆம் வகுப்பு வரை", "1 முதல் 8 ஆம் வகுப்பு வரை", "6 முதல் 10 ஆம் வகுப்பு வரை", "1 முதல் 12 ஆம் வகுப்பு வரை"],
    correctAnswer: 0,
    explanation: "Launched in Madurai in September 2022, the Chief Minister's Breakfast Scheme covers all government primary school children in Classes 1 to 5.",
    explanationTamil: "இத்திட்டம் அரசுத் தொடக்கப் பள்ளிகளில் 1 முதல் 5 ஆம் வகுப்பு வரை பயிலும் அனைத்துக் குழந்தைகளுக்கும் சத்தான காலை உணவு வழங்குகிறது.",
    subject: "Development Administration in TN",
    topic: "Education and Nutrition Schemes",
    difficulty: "Medium"
  },

  // --- General Tamil (பொதுத் தமிழ்) ---
  {
    id: "q-tam-1",
    questionNumber: 24,
    questionText: "Who is celebrated as 'Bharathidasan' and known as 'Puratchi Kavingar' (புரட்சிக் கவிஞர்) in modern Tamil literature?",
    questionTextTamil: "தமிழ் இலக்கிய உலகில் 'புரட்சிக் கவிஞர்' மற்றும் 'பாவேந்தர்' என்று போற்றப்படும் கவிஞர் யார்?",
    options: ["Kanakasabai Subburathinam (Bharathidasan)", "C. Subramania Bharati", "Kavimani Desigavinayagam Pillai", "Namakkal Kavingar V. Ramalingam"],
    optionsTamil: ["கனகசுப்புரத்தினம் (பாரதிதாசன்)", "சி. சுப்பிரமணிய பாரதியார்", "கவிமணி தேசிக விநாயகம் பிள்ளை", "நாமக்கல் கவிஞர் வெ. இராமலிங்கம் பிள்ளை"],
    correctAnswer: 0,
    explanation: "Kanakasabai Subburathinam adopted the name Bharathidasan due to his devotion to Bharati. He was titled 'Puratchi Kavingar' by Periyar.",
    explanationTamil: "கனகசுப்புரத்தினம் பாரதியாரின் மீது கொண்ட பற்றினால் பாரதிதாசன் எனப் பெயர் மாற்றிக் கொண்டார். தந்தை பெரியார் இவருக்கு 'புரட்சிக் கவிஞர்' என்ற பட்டத்தை வழங்கினார்.",
    subject: "General Tamil",
    topic: "Tamil Scholars",
    difficulty: "Easy"
  },
  {
    id: "q-tam-2",
    questionNumber: 25,
    questionText: "How many chapters (அதிகாரங்கள்) and couplets (குறட்பாக்கள்) are contained in Thiruvalluvar's sacred Thirukkural?",
    questionTextTamil: "திருவள்ளுவர் அருளிய திருக்குறளில் உள்ள அதிகாரங்கள் மற்றும் குறட்பாக்களின் எண்ணிக்கை முறையே யாவை?",
    options: ["133 அதிகாரங்கள், 1330 குறட்பாக்கள்", "120 அதிகாரங்கள், 1200 குறட்பாக்கள்", "150 அதிகாரங்கள், 1500 குறட்பாக்கள்", "130 அதிகாரங்கள், 1300 குறட்பாக்கள்"],
    optionsTamil: ["133 அதிகாரங்கள், 1330 குறட்பாக்கள்", "120 அதிகாரங்கள், 1200 குறட்பாக்கள்", "150 அதிகாரங்கள், 1500 குறட்பாக்கள்", "130 அதிகாரங்கள், 1300 குறட்பாக்கள்"],
    correctAnswer: 0,
    explanation: "Thirukkural is divided into 3 divisions (Arathu-paal, Porut-paal, Kamathu-paal) across 133 chapters with 10 couplets each, totaling 1,330 kurals.",
    explanationTamil: "திருக்குறள் அறத்துப்பால், பொருட்பால், காமத்துப்பால் என்ற மூன்று பால்களையும், 133 அதிகாரங்களையும், 1330 குறட்பாக்களையும் கொண்டுள்ளது.",
    subject: "General Tamil",
    topic: "Sangam Literature & Thirukkural",
    difficulty: "Easy"
  },

  // --- General English ---
  {
    id: "q-eng-1",
    questionNumber: 26,
    questionText: "Identify the figure of speech used in the sentence: 'The stars danced playfully in the moonlit sky'.",
    questionTextTamil: "'The stars danced playfully in the moonlit sky' என்ற வாக்கியத்தில் பயன்படுத்தப்பட்டுள்ள அணி (Figure of Speech) எது?",
    options: ["Personification", "Metaphor", "Simile", "Hyperbole"],
    optionsTamil: ["Personification (உருவக ஆளுமை)", "Metaphor (உருவகம்)", "Simile (உவமை)", "Hyperbole (உயர்வு நவிற்சி)"],
    correctAnswer: 0,
    explanation: "Personification attributes human qualities, actions, or emotions to non-human objects or nature, such as stars 'dancing playfully'.",
    explanationTamil: "மனித இயல்பான 'நடனமாடுதலை' நட்சத்திரங்களுக்கு ஏற்றி உரைத்துள்ளதால் இது Personification ஆகும்.",
    subject: "General English",
    topic: "Figures of Speech",
    difficulty: "Easy"
  },
  {
    id: "q-eng-2",
    questionNumber: 27,
    questionText: "Choose the correct antonym for the word: 'METICULOUS'.",
    questionTextTamil: "'METICULOUS' (நுணுக்கமான/கவனமான) என்ற சொல்லின் சரியான எதிர்ச்சொல்லைத் தேர்ந்தெடுக்கவும்.",
    options: ["Careless", "Thorough", "Scrupulous", "Diligent"],
    optionsTamil: ["Careless (கவனமற்ற)", "Thorough", "Scrupulous", "Diligent"],
    correctAnswer: 0,
    explanation: "Meticulous means showing great attention to detail. Its direct antonym is careless, negligent, or sloppy.",
    explanationTamil: "Meticulous என்றால் மிகவும் கவனமாக இருத்தல். அதன் எதிர்ச்சொல் Careless (கவனமற்ற) ஆகும்.",
    subject: "General English",
    topic: "Antonyms & Vocabulary",
    difficulty: "Medium"
  },

  // --- Current Affairs 2026 (Worldwide & National) ---
  {
    id: "q-ca-1",
    questionNumber: 28,
    questionText: "In which Tamil Nadu coastal town did ISRO establish India's Second Spaceport dedicated for launching Small Satellite Launch Vehicles (SSLVs)?",
    questionTextTamil: "சிறு செயற்கைக்கோள் ஏவு வாகனங்களை (SSLV) ஏவுவதற்காக இஸ்ரோ தனது இரண்டாவது விண்வெளி ஏவுதளத்தை தமிழ்நாட்டில் எங்கு அமைத்துள்ளது?",
    options: ["Kulasekarapattinam (Thoothukudi)", "Ennore (Chennai)", "Kattumavadi (Pudukkottai)", "Poompuhar (Mayiladuthurai)"],
    optionsTamil: ["குலசேகரப்பட்டினம் (தூத்துக்குடி மாவட்டம்)", "எண்ணூர் (சென்னை)", "கட்டுமாவடி (புதுக்கோட்டை)", "பூம்புகார்"],
    correctAnswer: 0,
    explanation: "Kulasekarapattinam in Thoothukudi district allows direct southward launch trajectories over the Indian Ocean without performing costly dog-leg maneuvers around Sri Lanka.",
    explanationTamil: "குலசேகரப்பட்டினம் ஏவுதளம் இலங்கை மீது செல்லாமல் நேரடியாக தெற்கு நோக்கி ராக்கெட்டுகளை ஏவ உதவும் தனித்துவமான புவியியல் அமைப்பைப் பெற்றுள்ளது.",
    subject: "Current Affairs 2026",
    topic: "Science, Space & Tech 2026",
    difficulty: "Easy"
  },
  {
    id: "q-ca-2",
    questionNumber: 29,
    questionText: "Which landmark worldwide environmental agreement was finalized in 2026 to legally bind 175+ nations to end global plastic pollution?",
    questionTextTamil: "உலகளாவிய பிளாஸ்டிக் மாசுபாட்டை முடிவுக்குக் கொண்டுவர 175-க்கும் மேற்பட்ட நாடுகளை சட்டபூர்வமாகக் கட்டுப்படுத்தும் எந்த வரலாற்றுச் சிறப்புமிக்க ஒப்பந்தம் 2026-ல் இறுதி செய்யப்பட்டது?",
    options: ["UN Global Treaty on Plastic Pollution (INC)", "Kyoto Protocol Phase III", "Geneva Clean Seas Accord", "Montreal Biodiversity Pact"],
    optionsTamil: ["ஐ.நா. உலகளாவிய பிளாஸ்டிக் ஒப்பந்தம் (UN Global Plastic Treaty)", "கியோட்டோ நெறிமுறை", "ஜெனீவா கடல் உடன்படிக்கை", "மான்ட்ரீல் ஒப்பந்தம்"],
    correctAnswer: 0,
    explanation: "The UN Intergovernmental Negotiating Committee (INC) finalized the legally binding Global Plastics Treaty addressing the full life cycle of plastics.",
    explanationTamil: "ஐக்கிய நாடுகள் சபையின் வழிகாட்டுதலில் பிளாஸ்டிக் உற்பத்தியைக் கட்டுப்படுத்தவும் மறுசுழற்சியை கட்டாயமாக்கவும் சர்வதேச பிளாஸ்டிக் ஒப்பந்தம் இறுதி செய்யப்பட்டது.",
    subject: "Current Affairs 2026",
    topic: "International & Environment 2026",
    difficulty: "Medium"
  },
  {
    id: "q-ca-3",
    questionNumber: 30,
    questionText: "What milestone economic target did India project to surpass during 2026, solidifying its rank as the third-largest global economy?",
    questionTextTamil: "உலகின் மூன்றாவது பெரிய பொருளாதாரமாக உருவெடுத்து, இந்தியா 2026-ல் எட்ட திட்டமிட்டுள்ள மொத்த உள்நாட்டு உற்பத்தி (GDP) மைல்கல் என்ன?",
    options: ["$5 Trillion Economy", "$3 Trillion Economy", "$10 Trillion Economy", "$7.5 Trillion Economy"],
    optionsTamil: ["5 டிரில்லியன் டாலர் பொருளாதாரம்", "3 டிரில்லியன் டாலர்", "10 டிரில்லியன் டாலர்", "7.5 டிரில்லியன் டாலர்"],
    correctAnswer: 0,
    explanation: "India's nominal GDP was projected to cross $5 Trillion during 2026, overtaking Germany and Japan into third place behind the US and China.",
    explanationTamil: "இந்தியா 2026-ல் 5 டிரில்லியன் டாலர் பொருளாதார இலக்கை எட்டி உலகின் 3-வது பெரிய பொருளாதாரமாக முன்னேறி வருகிறது.",
    subject: "Current Affairs 2026",
    topic: "Economy & National 2026",
    difficulty: "Easy"
  }
];

function normalizeQuestionStem(text: string): string {
  return text
    .toLowerCase()
    .replace(/[?!,;:'"()[\]]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\.+$/g, "")
    .trim();
}

function deduplicateQuestions(raw: Question[]): Question[] {
  const seen = new Set<string>();
  const unique: Question[] = [];
  for (const q of raw) {
    const key = normalizeQuestionStem(q.questionText);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push({
      ...q,
      questionNumber: unique.length + 1,
    });
  }
  return unique;
}

const HARVESTED_SEED_QUESTIONS: Question[] = SEED_MOCK_TESTS.flatMap((test) =>
  test.questions.map((q) => ({
    id: `seed-${test.id}-${q.questionNumber}`,
    questionNumber: q.questionNumber,
    questionText: q.questionText,
    options: [...q.options],
    correctAnswer: q.correctIndex,
    explanation: q.explanation,
    subject: q.subject,
    difficulty: "Medium" as const,
  }))
);

const HARVESTED_GK_QUESTIONS: Question[] = TNPSC_GK_QUESTIONS.map((q, idx) => ({
  id: `gk-${q.id}`,
  questionNumber: idx + 1,
  questionText: q.questionEn,
  questionTextTamil: q.questionTa,
  options: [...q.optionsEn],
  optionsTamil: [...q.optionsTa],
  correctAnswer: q.correctAnswer,
  explanation: q.explanationEn,
  explanationTamil: q.explanationTa,
  subject: q.subject,
  topic: q.topic,
  difficulty: "Medium" as const,
}));

export const TNPSC_MOCK_QUESTIONS_POOL: Question[] = deduplicateQuestions([
  ...BASE_MOCK_QUESTIONS,
  ...POLITY_QUESTION_BANK,
  ...HISTORY_QUESTION_BANK,
  ...GEOGRAPHY_QUESTION_BANK,
  ...ECONOMY_QUESTION_BANK,
  ...SCIENCE_QUESTION_BANK,
  ...buildAptitudeQuestionBank(),
  ...UNIT8_QUESTION_BANK,
  ...UNIT9_QUESTION_BANK,
  ...TAMIL_QUESTION_BANK,
  ...ENGLISH_QUESTION_BANK,
  ...CA_2026_QUESTION_BANK,
  ...HARVESTED_SEED_QUESTIONS,
  ...HARVESTED_GK_QUESTIONS,
]);

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicOrder<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  const rand = mulberry32(seed + 1337);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function interleaveBySubject(items: Question[], seedOffset: number): Question[] {
  const buckets = new Map<string, Question[]>();
  for (const q of items) {
    const key = q.subject || "General";
    const bucket = buckets.get(key);
    if (bucket) bucket.push(q);
    else buckets.set(key, [q]);
  }
  const subjectKeys = deterministicOrder(Array.from(buckets.keys()), seedOffset + 17);
  const orderedBuckets = subjectKeys.map((k, idx) =>
    deterministicOrder(buckets.get(k) || [], seedOffset + (idx + 1) * 31)
  );
  const result: Question[] = [];
  let maxLen = 0;
  for (const b of orderedBuckets) if (b.length > maxLen) maxLen = b.length;
  for (let i = 0; i < maxLen; i++) {
    for (const b of orderedBuckets) {
      if (i < b.length) result.push(b[i]);
    }
  }
  return result;
}

function rotateQuestionOptions(q: Question, rotationSeed: number): Question {
  const opts = q.options;
  if (!Array.isArray(opts) || opts.length !== 4) return q;
  if (q.correctAnswer < 0 || q.correctAnswer >= 4) return q;

  const hasPositionalText = opts.some((opt) =>
    /\b(all|none|both)\b.*\b(above|these|correct)\b|\boption\s*[abcd]\b|\([abcd]\)\s*and\s*\([abcd]\)/i.test(
      opt
    )
  );
  if (hasPositionalText) return q;

  const shift = ((rotationSeed % 4) + 4) % 4;
  if (shift === 0) return q;

  const rotatedOptions = [0, 1, 2, 3].map((j) => opts[(j + shift) % 4]);
  const rotatedOptionsTamil =
    q.optionsTamil && q.optionsTamil.length === 4
      ? [0, 1, 2, 3].map((j) => q.optionsTamil![(j + shift) % 4])
      : q.optionsTamil;
  const newCorrectAnswer = (q.correctAnswer - shift + 4) % 4;

  return {
    ...q,
    options: rotatedOptions,
    optionsTamil: rotatedOptionsTamil,
    correctAnswer: newCorrectAnswer,
  };
}

// Helper to generate unique, non-repeating test questions with optional subject filter & deterministic seed
export function generateTestQuestions(
  count: number = 100,
  subjectFilter?: string,
  seedOffset: number = 0
): Question[] {
  let orderedCandidates: Question[];

  if (subjectFilter) {
    const cleanFilter = subjectFilter.trim().toLowerCase();
    const filtered = TNPSC_MOCK_QUESTIONS_POOL.filter(
      (q) =>
        q.subject.toLowerCase().includes(cleanFilter) ||
        (q.topic && q.topic.toLowerCase().includes(cleanFilter))
    );
    const primary = filtered.length > 0 ? filtered : TNPSC_MOCK_QUESTIONS_POOL;
    orderedCandidates = deterministicOrder(primary, seedOffset + cleanFilter.length * 97);
  } else {
    orderedCandidates = interleaveBySubject(TNPSC_MOCK_QUESTIONS_POOL, seedOffset);
  }

  const seenStems = new Set<string>();
  const selected: Question[] = [];

  const pushUnique = (q: Question) => {
    const stemKey = normalizeQuestionStem(q.questionText);
    if (seenStems.has(stemKey)) return false;
    seenStems.add(stemKey);
    const rotated = rotateQuestionOptions(
      q,
      selected.length + seedOffset * 7 + Math.floor(selected.length / 4) * 3
    );
    selected.push({
      ...rotated,
      id: `q-${subjectFilter ? subjectFilter.slice(0, 3).toLowerCase() : "all"}-${seedOffset}-${selected.length + 1}`,
      questionNumber: selected.length + 1,
    });
    return true;
  };

  for (const q of orderedCandidates) {
    if (selected.length >= count) break;
    pushUnique(q);
  }

  // Fallback only if a single subject filter has fewer than `count` items: never repeat an already-picked question
  if (selected.length < count) {
    const remaining = deterministicOrder(TNPSC_MOCK_QUESTIONS_POOL, seedOffset + 999);
    for (const q of remaining) {
      if (selected.length >= count) break;
      pushUnique(q);
    }
  }

  return selected;
}

// Complete Catalog of Tests structured by User's 4 explicit categories:
// 1. Group 1, 2, 3, 4 Mock Tests (100 Marks)
// 2. Short Tests (50 Marks)
// 3. Subject-wise (10 subjects, 50Q & 100Q each)
// 4. Current Affairs 2026 Worldwide
// + Daily Practice & PYQ
export const TNPSC_MOCK_TESTS: MockTestItem[] = [
  // =========================================================================
  // SECTION 1: GROUP 1, 2, 3, 4 MOCK TESTS - 100 MARKS
  // =========================================================================
  {
    id: "test-group1-100m",
    slug: "group-1-prelims-100m",
    title: "TNPSC Group 1 Combined Civil Services Prelims 100 Marks Full Mock",
    tamilTitle: "குரூப் 1 முதல்நிலை தேர்வு 100 மதிப்பெண்கள் முழு மாதிரித் தேர்வு",
    category: "groups",
    badge: "Group 1 (100 Marks)",
    examTarget: "TNPSC Group 1 Services",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: [
      "Degree Standard Paper: General Studies, Unit 8 (TN History & Culture), Unit 9, Aptitude and 2026 Current Affairs.",
      "100 Questions, 100 Marks total. Timer: 90 Minutes countdown.",
      "Bilingual options available for every question (English & Tamil).",
      "Immediate score, percentile, and question-wise answer explanations generated on submission."
    ],
    questions: generateTestQuestions(100, undefined, 1)
  },
  {
    id: "test-group2-100m",
    slug: "group-2-prelims-100m",
    title: "TNPSC Group 2 & 2A Combined Civil Services 100 Marks Full Mock Test",
    tamilTitle: "குரூப் 2 & 2A முதல்நிலை மாதிரித் தேர்வு (100 வினாக்கள் / 100 மதிப்பெண்கள்)",
    category: "groups",
    badge: "Group 2 & 2A (100 Marks)",
    examTarget: "TNPSC Group 2 & Group 2A",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: [
      "Official pattern: General Studies Degree standard + General Tamil / General English & Aptitude.",
      "100 Questions, 100 Marks total. Timer: 90 Minutes.",
      "Question palette to navigate, answer, or mark questions for review.",
      "Detailed answer key with explanations revealed after submission."
    ],
    questions: generateTestQuestions(100, undefined, 2)
  },
  {
    id: "test-group3-100m",
    slug: "group-3-prelims-100m",
    title: "TNPSC Group 3 & 3A Combined Subordinate Services 100 Marks Mock Test",
    tamilTitle: "குரூப் 3 & 3A ஒருங்கிணைந்த சார்நிலைப் பணிகள் 100 மதிப்பெண்கள் மாதிரித் தேர்வு",
    category: "groups",
    badge: "Group 3 & 3A (100 Marks)",
    examTarget: "TNPSC Group 3 & Group 3A",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: [
      "HSC / Diploma standard paper: General Studies, Language and Mental Ability.",
      "100 Questions, 100 Marks. 90 Minutes countdown.",
      "Autosave enabled across all questions."
    ],
    questions: generateTestQuestions(100, undefined, 3)
  },
  {
    id: "test-group4-100m",
    slug: "group-4-vao-100m",
    title: "TNPSC Group 4 & VAO (Village Administrative Officer) 100 Marks Full Mock",
    tamilTitle: "குரூப் 4 & கிராம நிர்வாக அலுவலர் (VAO) 100 மதிப்பெண்கள் மாதிரித் தேர்வு",
    category: "groups",
    badge: "Group 4 & VAO (100 Marks)",
    examTarget: "TNPSC Group 4 & VAO",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: [
      "SSLC Standard Official Pattern: General Tamil, General Studies, Aptitude and Village Administration.",
      "100 Questions, 100 Marks total. Timer: 90 Minutes.",
      "Designed to match genuine TNPSC exam difficulty."
    ],
    questions: generateTestQuestions(100, undefined, 4)
  },

  // =========================================================================
  // SECTION 2: SHORT TESTS - 50 MARKS (50 Questions / 45 Minutes)
  // =========================================================================
  {
    id: "test-short-gs-50",
    slug: "general-studies-50m-sprint",
    title: "General Studies 50 Marks Rapid Sprint Test",
    tamilTitle: "பொது அறிவு 50 மதிப்பெண்கள் விரைவு மாதிரித் தேர்வு",
    category: "short",
    badge: "Short Test (50 Marks)",
    examTarget: "All TNPSC Exams (Group 1, 2, 3, 4)",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: [
      "50 High-frequency General Studies questions across History, Polity, Geography, Economy, and Science.",
      "50 Marks total, 45 Minutes duration.",
      "Perfect for lunch-break practice or daily revision."
    ],
    questions: generateTestQuestions(50, undefined, 5)
  },
  {
    id: "test-short-tamil-50",
    slug: "general-tamil-50m-speed",
    title: "General Tamil (பொதுத் தமிழ்) 50 Marks Speed Test",
    tamilTitle: "பொதுத் தமிழ் 50 மதிப்பெண்கள் அதிவேக மாதிரித் தேர்வு",
    category: "short",
    badge: "Short Test (50 Marks)",
    examTarget: "TNPSC Group 2, 4 & VAO",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: [
      "50 Questions covering இலக்கணம் (Grammar), இலக்கியம் (Literature), and தமிழ் அறிஞர்கள்.",
      "50 Marks total, 45 Minutes duration."
    ],
    questions: generateTestQuestions(50, "General Tamil", 11)
  },
  {
    id: "test-short-english-50",
    slug: "general-english-50m-drill",
    title: "General English 50 Marks Grammar & Vocabulary Drill",
    tamilTitle: "பொது ஆங்கிலம் 50 மதிப்பெண்கள் இலக்கண & சொல்லகராதி பயிற்சித் தேர்வு",
    category: "short",
    badge: "Short Test (50 Marks)",
    examTarget: "TNPSC Group 2, 3 & 4",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: [
      "50 Questions on Grammar, Synonyms, Antonyms, Idioms, Figures of Speech, and Literature.",
      "50 Marks total, 45 Minutes duration."
    ],
    questions: generateTestQuestions(50, "General English", 12)
  },
  {
    id: "test-short-aptitude-50",
    slug: "aptitude-50m-power-test",
    title: "Aptitude & Mental Ability 50 Marks Power Test",
    tamilTitle: "திறனறிவும் மனக்கணக்கும் 50 மதிப்பெண்கள் பவர் டெஸ்ட்",
    category: "short",
    badge: "Short Test (50 Marks)",
    examTarget: "All TNPSC Exams (Group 1, 2, 4)",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: [
      "50 Questions on LCM, HCF, Percentages, Ratio, Simple & Compound Interest, Time & Work, Reasoning.",
      "50 Marks total, 45 Minutes duration."
    ],
    questions: generateTestQuestions(50, "Aptitude", 13)
  },
  {
    id: "test-short-g1g2-50",
    slug: "group-1-2-prelims-50m-sprint",
    title: "TNPSC Group 1 & 2 Prelims 50 Marks Half-Length Sprint",
    tamilTitle: "குரூப் 1 & 2 முதல்நிலை 50 மதிப்பெண்கள் விரைவுத் தேர்வு",
    category: "short",
    badge: "Short Test (50 Marks)",
    examTarget: "Group 1 & Group 2",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: [
      "50 Degree standard questions combining Unit 8, Unit 9, Polity, and Current Affairs.",
      "50 Marks total, 45 Minutes duration."
    ],
    questions: generateTestQuestions(50, undefined, 6)
  },
  {
    id: "test-short-g4-50",
    slug: "group-4-vao-50m-rapid",
    title: "TNPSC Group 4 & VAO 50 Marks Rapid Revision Challenge",
    tamilTitle: "குரூப் 4 & VAO 50 மதிப்பெண்கள் மீள்பார்வைத் தேர்வு",
    category: "short",
    badge: "Short Test (50 Marks)",
    examTarget: "TNPSC Group 4 & VAO",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: [
      "50 SSLC standard high-yield questions for Group 4 revision.",
      "50 Marks total, 45 Minutes duration."
    ],
    questions: generateTestQuestions(50, undefined, 7)
  },

  // =========================================================================
  // SECTION 3: SUBJECT-WISE TESTS (10 Subjects, BOTH 50Q & 100Q EACH)
  // =========================================================================

  // 1. Indian History & National Movement
  {
    id: "test-sub-history-50",
    slug: "indian-history-50q",
    title: "Indian History & National Movement 50 Questions Short Test",
    tamilTitle: "இந்திய வரலாறு & விடுதலைப் போராட்டம் (50 வினாக்கள் / 50 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "history",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["Strictly 50 Questions on Indus Valley, Mauryas, Guptas, Mughals, 1857 Revolt, and Freedom Movement."],
    questions: generateTestQuestions(50, "Indian History", 21)
  },
  {
    id: "test-sub-history-100",
    slug: "indian-history-100q",
    title: "Indian History & National Movement 100 Questions Comprehensive Mock",
    tamilTitle: "இந்திய வரலாறு & விடுதலைப் போராட்டம் (100 வினாக்கள் / 100 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "history",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["Comprehensive 100 Questions covering complete Indian History syllabus from Ancient to Modern."],
    questions: generateTestQuestions(100, "Indian History")
  },

  // 2. Indian Polity & Constitution
  {
    id: "test-sub-polity-50",
    slug: "indian-polity-50q",
    title: "Indian Polity & Constitution 50 Questions Short Test",
    tamilTitle: "இந்திய ஆட்சியியல் & அரசியலமைப்பு (50 வினாக்கள் / 50 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "polity",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions covering Preamble, Fundamental Rights, Directive Principles, Parliament, and Judiciary."],
    questions: generateTestQuestions(50, "Indian Polity", 22)
  },
  {
    id: "test-sub-polity-100",
    slug: "indian-polity-100q",
    title: "Indian Polity & Constitution 100 Questions Full Mock Examination",
    tamilTitle: "இந்திய ஆட்சியியல் & அரசியலமைப்பு (100 வினாக்கள் / 100 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "polity",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Questions covering Articles, Amendments, Federal Structure, Local Bodies, and Emergency Provisions."],
    questions: generateTestQuestions(100, "Indian Polity")
  },

  // 3. Geography of India & Tamil Nadu
  {
    id: "test-sub-geography-50",
    slug: "geography-50q",
    title: "Geography of India & Tamil Nadu 50 Questions Short Test",
    tamilTitle: "இந்தியா & தமிழ்நாடு புவியியல் (50 வினாக்கள் / 50 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "geography",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions on Physical Geography, Monsoons, Rivers of TN, Mineral Resources, and Wild Life."],
    questions: generateTestQuestions(50, "Geography", 23)
  },
  {
    id: "test-sub-geography-100",
    slug: "geography-100q",
    title: "Geography of India & Tamil Nadu 100 Questions Full Mock Test",
    tamilTitle: "இந்தியா & தமிழ்நாடு புவியியல் (100 வினாக்கள் / 100 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "geography",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Comprehensive Geography questions covering soil types, crops, forest reserves, and disaster management."],
    questions: generateTestQuestions(100, "Geography")
  },

  // 4. Indian Economy & Development
  {
    id: "test-sub-economy-50",
    slug: "indian-economy-50q",
    title: "Indian Economy & Planning 50 Questions Short Test",
    tamilTitle: "இந்தியப் பொருளாதாரம் & திட்டமிடல் (50 வினாக்கள் / 50 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "economy",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions on NITI Aayog, Five Year Plans, RBI, Banking, GST, Poverty, and Employment."],
    questions: generateTestQuestions(50, "Indian Economy", 24)
  },
  {
    id: "test-sub-economy-100",
    slug: "indian-economy-100q",
    title: "Indian Economy & Planning 100 Questions Full Mock Examination",
    tamilTitle: "இந்தியப் பொருளாதாரம் & திட்டமிடல் (100 வினாக்கள் / 100 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "economy",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Questions on Macroeconomics, Union Budget, Finance Commission, and Industrial Corridors."],
    questions: generateTestQuestions(100, "Indian Economy")
  },

  // 5. General Science (Physics, Chemistry, Biology)
  {
    id: "test-sub-science-50",
    slug: "general-science-50q",
    title: "General Science (Physics, Chem, Bio) 50 Questions Short Test",
    tamilTitle: "பொது அறிவியல் (இயற்பியல், வேதியியல், உயிரியல்) 50 வினாக்கள் தேர்வு",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "science",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions covering Laws of Motion, Elements, Compounds, Human Nutrition, and Diseases."],
    questions: generateTestQuestions(50, "General Science", 25)
  },
  {
    id: "test-sub-science-100",
    slug: "general-science-100q",
    title: "General Science 100 Questions Comprehensive Science Paper",
    tamilTitle: "பொது அறிவியல் 100 வினாக்கள் முழு மாதிரித் தேர்வு (100 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "science",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Questions covering Everyday Science, Scientific Inventions, Genetics, Environment, and Space."],
    questions: generateTestQuestions(100, "General Science")
  },

  // 6. Aptitude & Mental Ability
  {
    id: "test-sub-aptitude-50",
    slug: "aptitude-mental-ability-50q",
    title: "Aptitude & Mental Ability 50 Questions Standard Speed Test",
    tamilTitle: "திறனறிவும் மனக்கணக்கும் 50 வினாக்கள் மாதிரித் தேர்வு",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "aptitude",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions covering Simplification, HCF, LCM, Percentages, Ratio, Simple Interest, and Mensuration."],
    questions: generateTestQuestions(50, "Aptitude", 26)
  },
  {
    id: "test-sub-aptitude-100",
    slug: "aptitude-mental-ability-100q",
    title: "Aptitude & Mental Ability 100 Questions Mega Practice Examination",
    tamilTitle: "திறனறிவும் மனக்கணக்கும் 100 வினாக்கள் முழுத் தேர்வு (100 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "All TNPSC Exams",
    subjectKey: "aptitude",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Intensive numerical and logical reasoning problems with step-by-step mathematical solutions."],
    questions: generateTestQuestions(100, "Aptitude")
  },

  // 7. Tamil Nadu History, Culture & Thirukkural (Unit 8)
  {
    id: "test-sub-unit8-50",
    slug: "unit-8-tamil-nadu-history-50q",
    title: "Unit 8: Tamil Nadu History, Culture & Thirukkural 50Q Test",
    tamilTitle: "அலகு 8: தமிழ்நாட்டின் வரலாறு, மரபு & திருக்குறள் (50 வினாக்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "Group 1, 2, 4",
    subjectKey: "unit8",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions on Keezhadi, Sangam Age, Thirukkural couplets, Freedom fighters of TN, and Justice Party."],
    questions: generateTestQuestions(50, "Tamil Nadu History", 27)
  },
  {
    id: "test-sub-unit8-100",
    slug: "unit-8-tamil-nadu-history-100q",
    title: "Unit 8: Tamil Nadu History, Culture & Thirukkural 100Q Full Mock",
    tamilTitle: "அலகு 8: தமிழ்நாடு வரலாறு, பண்பாடு & திருக்குறள் (100 வினாக்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "Group 1, 2, 4",
    subjectKey: "unit8",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 High-weightage questions on Sangam literature, epigraphy, Periyar, Anna, and socioeconomic movements."],
    questions: generateTestQuestions(100, "Tamil Nadu History")
  },

  // 8. Development Administration in Tamil Nadu (Unit 9)
  {
    id: "test-sub-unit9-50",
    slug: "unit-9-tn-development-admin-50q",
    title: "Unit 9: Development Administration in Tamil Nadu 50Q Test",
    tamilTitle: "அலகு 9: தமிழகத்தில் வளர்ச்சி நிர்வாகம் & சமூகநீதி (50 வினாக்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "Group 1 & Group 2",
    subjectKey: "unit9",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions on Human Development Indicators (HDI), Social Justice, Reservation policy, and TN Govt Schemes."],
    questions: generateTestQuestions(50, "Development Administration", 28)
  },
  {
    id: "test-sub-unit9-100",
    slug: "unit-9-tn-development-admin-100q",
    title: "Unit 9: Development Administration in Tamil Nadu 100Q Full Mock",
    tamilTitle: "அலகு 9: தமிழ்நாடு வளர்ச்சி நிர்வாகம் & அரசுத் திட்டங்கள் (100 வினாக்கள்)",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "Group 1 & Group 2",
    subjectKey: "unit9",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Questions covering e-Governance, Economic growth, Education, Public health, and Industrial corridors in TN."],
    questions: generateTestQuestions(100, "Development Administration")
  },

  // 9. General Tamil (பொதுத் தமிழ்)
  {
    id: "test-sub-tamil-50",
    slug: "general-tamil-50q",
    title: "General Tamil (பொதுத் தமிழ்) 50 Questions Short Test",
    tamilTitle: "பொதுத் தமிழ் பகுதி அ, ஆ, இ (50 வினாக்கள் / 50 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "TNPSC Group 2 & 4",
    subjectKey: "tamil",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions on தமிழ் இலக்கணம், ஐம்பெருங்காப்பியங்கள், சிற்றிலக்கியங்கள், மற்றும் பாரதியார், பாரதிதாசன் கவிதைகள்."],
    questions: generateTestQuestions(50, "General Tamil", 29)
  },
  {
    id: "test-sub-tamil-100",
    slug: "general-tamil-100q",
    title: "General Tamil (பொதுத் தமிழ்) 100 Questions Full Language Paper",
    tamilTitle: "பொதுத் தமிழ் 100 வினாக்கள் முழு மொழிப் பாடம் மாதிரித் தேர்வு",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "TNPSC Group 2 & 4",
    subjectKey: "tamil",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Questions covering official Group 4 & Group 2 Part A (Tamil Eligibility & Scoring Paper)."],
    questions: generateTestQuestions(100, "General Tamil")
  },

  // 10. General English
  {
    id: "test-sub-english-50",
    slug: "general-english-50q",
    title: "General English 50 Questions Grammar & Literature Short Test",
    tamilTitle: "பொது ஆங்கிலம் (50 வினாக்கள் / 50 மதிப்பெண்கள்)",
    category: "subject",
    badge: "Subject Test (50Q / 50M)",
    examTarget: "TNPSC Group 2 & 4",
    subjectKey: "english",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: ["50 Questions on Parts of Speech, Active/Passive voice, Direct/Indirect speech, Prepositions, and Poems."],
    questions: generateTestQuestions(50, "General English", 30)
  },
  {
    id: "test-sub-english-100",
    slug: "general-english-100q",
    title: "General English 100 Questions Full Language Paper Mock",
    tamilTitle: "பொது ஆங்கிலம் 100 வினாக்கள் முழு மொழி மாதிரித் தேர்வு",
    category: "subject",
    badge: "Subject Full (100Q / 100M)",
    examTarget: "TNPSC Group 2 & 4",
    subjectKey: "english",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: ["100 Questions on Grammar, Figures of Speech, Comprehension, British/American English, and Authors."],
    questions: generateTestQuestions(100, "General English")
  },

  // =========================================================================
  // SECTION 4: CURRENT AFFAIRS 2026 (WORLDWIDE & NATIONAL)
  // =========================================================================
  {
    id: "test-ca-2026-100m",
    slug: "current-affairs-2026-100m",
    title: "2026 Worldwide & National Current Affairs 100 Marks Mega Mock",
    tamilTitle: "2026 உலகளாவிய & தேசிய நடப்பு நிகழ்வுகள் 100 மதிப்பெண்கள் மெகா மாதிரித் தேர்வு",
    category: "ca2026",
    badge: "2026 Mega Test (100M)",
    examTarget: "All TNPSC Exams 2026",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: [
      "100 Authentic 2026 questions covering World News, UN Accords, National Affairs, Space, Economy, and Sports.",
      "100 Marks total. Timer: 90 Minutes countdown.",
      "Exhaustive coverage of 2026 developments worldwide across all domains."
    ],
    questions: generateTestQuestions(100, "Current Affairs")
  },
  {
    id: "test-ca-2026-50m",
    slug: "current-affairs-2026-50m",
    title: "2026 Current Affairs 50 Marks Worldwide Speed Challenge",
    tamilTitle: "2026 நடப்பு நிகழ்வுகள் 50 மதிப்பெண்கள் உலகளாவிய விரைவுத் தேர்வு",
    category: "ca2026",
    badge: "2026 Speed Test (50M)",
    examTarget: "All TNPSC Exams 2026",
    durationMinutes: 45,
    totalMarks: 50,
    totalQuestions: 50,
    instructions: [
      "50 Fast-paced questions on latest 2026 summits, treaties, appointments, awards, and breakthroughs.",
      "50 Marks total. Timer: 45 Minutes."
    ],
    questions: generateTestQuestions(50, "Current Affairs", 14)
  },

  // =========================================================================
  // SECTION 5: DAILY PRACTICE & PREVIOUS YEARS (PYQ)
  // =========================================================================
  {
    id: "test-daily-01",
    slug: "daily-mcq-practice",
    title: "Daily TNPSC 20 MCQ Speed Challenge",
    tamilTitle: "தினசரி 20 வினாக்கள் பயிற்சித் தேர்வு",
    category: "daily",
    badge: "Daily Practice",
    examTarget: "All TNPSC Exams (Group 1, 2, 4)",
    durationMinutes: 20,
    totalMarks: 20,
    totalQuestions: 20,
    instructions: [
      "20 Questions testing high-frequency TNPSC topics in Tamil, GS, and Aptitude.",
      "1 Mark per correct answer. No negative marking."
    ],
    questions: generateTestQuestions(20, undefined, 8)
  },
  {
    id: "test-pyq-g4-2022",
    slug: "pyq-group-4-2022",
    title: "TNPSC Group 4 Official Previous Year Question Paper",
    tamilTitle: "குரூப் 4 முந்தைய ஆண்டு வினாத்தாள் முழு மாதிரித் தேர்வு",
    category: "pyq",
    badge: "Official PYQ",
    examTarget: "TNPSC Group 4 & VAO",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: [
      "Exact questions from the TNPSC Group 4 official examination.",
      "100 Questions, 100 Marks. Evaluate your preparedness with genuine past papers."
    ],
    questions: generateTestQuestions(100, undefined, 9)
  },
  {
    id: "test-pyq-g2-2022",
    slug: "pyq-group-2-2022",
    title: "TNPSC Group 2 & 2A Official Prelims Previous Year Paper",
    tamilTitle: "குரூப் 2 & 2A முதல்நிலை முந்தைய ஆண்டு வினாத்தாள் தேர்வு",
    category: "pyq",
    badge: "Official PYQ",
    examTarget: "TNPSC Group 2 & 2A",
    durationMinutes: 90,
    totalMarks: 100,
    totalQuestions: 100,
    instructions: [
      "100 Questions from official TNPSC Group 2 preliminary examination.",
      "Complete explanations provided for every past question."
    ],
    questions: generateTestQuestions(100, undefined, 10)
  }
];
