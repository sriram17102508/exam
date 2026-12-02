export interface GKQuestion {
  id: string;
  questionEn: string;
  questionTa: string;
  optionsEn: string[];
  optionsTa: string[];
  correctAnswer: number; // 0: A, 1: B, 2: C, 3: D
  explanationEn: string;
  explanationTa: string;
  subject: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export const TNPSC_GK_QUESTIONS: GKQuestion[] = [
  {
    id: "gk-1",
    questionEn: "Who was the first woman to win the Sahitya Akademi Award for Tamil literature?",
    questionTa: "தமிழ் இலக்கியத்திற்கான சாகித்திய அகாடமி விருதை வென்ற முதல் பெண் எழுத்தாளர் யார்?",
    optionsEn: ["Rajam Krishnan", "Ambai (C.S. Lakshmi)", "Sivasankari", "Thilagavathi"],
    optionsTa: ["ராஜம் கிருஷ்ணன்", "அம்பை (சி.எஸ். லட்சுமி)", "சிவசங்கரி", "திலகவதி"],
    correctAnswer: 0,
    explanationEn: "Rajam Krishnan won the Sahitya Akademi Award in 1973 for her novel 'Verukku Neer' (வேருக்கு நீர்), becoming the first woman writer to receive this honor in Tamil.",
    explanationTa: "ராஜம் கிருஷ்ணன் 1973-ஆம் ஆண்டு 'வேருக்கு நீர்' நாவலுக்காக சாகித்திய அகாடமி விருது பெற்று, அவ்விருதைப் பெற்ற முதல் தமிழ் பெண் எழுத்தாளர் என்ற பெருமையைப் பெற்றார்.",
    subject: "Tamil Nadu History and Culture",
    topic: "Literature & Awards",
    difficulty: "Medium"
  },
  {
    id: "gk-2",
    questionEn: "Which Article of the Indian Constitution provides for the establishment of the State Public Service Commission (like TNPSC)?",
    questionTa: "மாநில அரசுப் பணியாளர் தேர்வாணையம் (TNPSC போன்றவை) அமைப்பதற்கு வழிவகை செய்யும் இந்திய அரசியலமைப்புச் சரத்து எது?",
    optionsEn: ["Article 315", "Article 324", "Article 280", "Article 352"],
    optionsTa: ["சரத்து 315", "சரத்து 324", "சரத்து 280", "சரத்து 352"],
    correctAnswer: 0,
    explanationEn: "Article 315 of the Constitution provides for the creation of a Public Service Commission for the Union and a Public Service Commission for each State.",
    explanationTa: "சரத்து 315 மத்திய அரசுக்கு ஒன்றிய அரசுப் பணியாளர் தேர்வாணையமும் (UPSC), மாநிலங்களுக்கு மாநில அரசுப் பணியாளர் தேர்வாணையமும் (TNPSC) அமைக்க அதிகாரம் அளிக்கிறது.",
    subject: "Indian Polity",
    topic: "Constitutional Bodies",
    difficulty: "Easy"
  },
  {
    id: "gk-3",
    questionEn: "Which Tamil king assumed the imperial title 'Gangaikonda Cholan' after successfully conquering the Gangetic territories?",
    questionTa: "கங்கை நதிக்கரை வரை படையெடுத்து வெற்றி பெற்று 'கங்கைகொண்ட சோழன்' என்ற பட்டத்தைச் சூட்டிக்கொண்ட சோழ மன்னர் யார்?",
    optionsEn: ["Rajendra Chola I", "Rajaraja Chola I", "Parantaka Chola I", "Karikala Chola"],
    optionsTa: ["முதலாம் இராஜேந்திர சோழன்", "முதலாம் இராஜராஜ சோழன்", "முதலாம் பராந்தக சோழன்", "கரிகால சோழன்"],
    correctAnswer: 0,
    explanationEn: "Rajendra Chola I marched his armies up to the river Ganges around 1023 CE and constructed the majestic capital 'Gangaikonda Cholapuram' with the Chola Gangam reservoir.",
    explanationTa: "முதலாம் இராஜேந்திர சோழன் கங்கை வரை படையெடுத்துச் சென்று வெற்றி பெற்றதன் நினைவாக கங்கைகொண்ட சோழபுரம் என்ற புதிய தலைநகரையும் பிரம்மாண்ட ஏரியையும் அமைத்தார்.",
    subject: "Indian History",
    topic: "Chola Imperial History",
    difficulty: "Easy"
  },
  {
    id: "gk-4",
    questionEn: "In which year was the 'Madras State' officially renamed as 'Tamil Nadu' under the Chief Ministership of C.N. Annadurai?",
    questionTa: "சி.என். அண்ணாதுரை முதலமைச்சராக இருந்தபோது 'மெட்ராஸ் மாகாணம்' அதிகாரப்பூர்வமாக 'தமிழ்நாடு' என பெயர் மாற்றம் செய்யப்பட்ட ஆண்டு எது?",
    optionsEn: ["1969", "1967", "1956", "1972"],
    optionsTa: ["1969 (ஜனவரி 14)", "1967", "1956", "1972"],
    correctAnswer: 0,
    explanationEn: "The Tamil Nadu Legislative Assembly passed the resolution in July 1967, and the official name change to 'Tamil Nadu' came into statutory force on 14 January 1969.",
    explanationTa: "1967 ஜூலையில் சட்டமன்றத்தில் தீர்மானம் நிறைவேற்றப்பட்டு, 1969 ஜனவரி 14 பொங்கல் திருநாளன்று 'தமிழ்நாடு' என்ற பெயர் அதிகாரப்பூர்வமாக அமலுக்கு வந்தது.",
    subject: "Tamil Nadu History and Culture",
    topic: "Modern Tamil Nadu",
    difficulty: "Easy"
  },
  {
    id: "gk-5",
    questionEn: "What is the rank of Tamil Nadu in the NITI Aayog Export Preparedness Index among coastal states in India?",
    questionTa: "இந்தியாவில் கடற்கரையோர மாநிலங்களுக்கான நிதி ஆயோக்கின் ஏற்றுமதி தயார்நிலைக் குறியீட்டில் தமிழகத்தின் நிலை என்ன?",
    optionsEn: ["Rank 1 (Top Exporter)", "Rank 3", "Rank 5", "Rank 8"],
    optionsTa: ["முதலிடம் (Rank 1)", "3-ஆம் இடம்", "5-ஆம் இடம்", "8-ஆம் இடம்"],
    correctAnswer: 0,
    explanationEn: "Tamil Nadu consistently holds the #1 spot in India for electronics exports and ranks at the top in NITI Aayog's Export Preparedness Index.",
    explanationTa: "மின்னணுவியல் ஏற்றுமதி மற்றும் தொழில்சார் ஏற்றுமதியில் தமிழ்நாடு இந்திய மாநிலங்களிலேயே முதலிடம் வகிக்கிறது.",
    subject: "Indian Economy",
    topic: "Tamil Nadu Economic Indicators",
    difficulty: "Medium"
  },
  {
    id: "gk-6",
    questionEn: "Which national park in Tamil Nadu is famously known as the natural habitat of the endangered Nilgiri Tahr (வரையாடு - State Animal)?",
    questionTa: "தமிழ்நாட்டின் மாநில விலங்கான வரையாடுகளின் முதன்மை இயற்கை வாழ்விடமாகத் திகழும் தேசியப் பூங்கா எது?",
    optionsEn: ["Mukkurthi National Park", "Guindy National Park", "Mudumalai National Park", "Gulf of Mannar Marine Park"],
    optionsTa: ["முக்கூர்த்தி தேசியப் பூங்கா", "கிண்டி தேசியப் பூங்கா", "முதுமலை தேசியப் பூங்கா", "மன்னார் வளைகுடா கடல் தேசியப் பூங்கா"],
    correctAnswer: 0,
    explanationEn: "Mukkurthi National Park in the Nilgiris was created specifically to protect its keystone species, the Nilgiri Tahr (Nilgiritragus hylocrius), which is also the State Animal of Tamil Nadu.",
    explanationTa: "நீலகிரி மாவட்டத்தில் அமைந்துள்ள முக்கூர்த்தி தேசியப் பூங்கா தமிழ்நாட்டின் மாநில விலங்கான வரையாடுகளைப் பாதுகாப்பதற்காகவே பிரத்யேகமாக உருவாக்கப்பட்டது.",
    subject: "Geography",
    topic: "Wildlife and Sanctuaries",
    difficulty: "Medium"
  },
  {
    id: "gk-7",
    questionEn: "Which Indian scientist was awarded the Nobel Prize in Physics in 1930 for the discovery of the scattering of light?",
    questionTa: "ஒளிச்சிதறல் குறித்த கண்டுபிடிப்புக்காக 1930-ஆம் ஆண்டு இயற்பியலுக்கான நோபல் பரிசு பெற்ற இந்திய விஞ்ஞானி யார்?",
    optionsEn: ["Sir C.V. Raman", "Homi J. Bhabha", "Jagadish Chandra Bose", "Subrahmanyan Chandrasekhar"],
    optionsTa: ["சர் சி.வி. இராமன்", "ஹோமி ஜே. பாபா", "ஜெகதீஷ் சந்திர போஸ்", "சுப்பிரமணியன் சந்திரசேகர்"],
    correctAnswer: 0,
    explanationEn: "Sir C.V. Raman discovered the Raman Effect on 28 February 1928, which is celebrated annually as National Science Day in India. He received the Nobel Prize in 1930.",
    explanationTa: "சர் சி.வி. இராமன் 1928 பிப்ரவரி 28 அன்று 'இராமன் விளைவைக்' கண்டுபிடித்தார் (தேசிய அறிவியல் நாள்). இதற்காக 1930-ல் நோபல் பரிசு பெற்றார்.",
    subject: "General Science",
    topic: "Scientific Discoveries",
    difficulty: "Easy"
  },
  {
    id: "gk-8",
    questionEn: "The 'Panchayati Raj' system was constitutionalized under which Constitutional Amendment Act?",
    questionTa: "'பஞ்சாயத்து ராஜ்' அமைப்பு எந்த அரசியலமைப்புத் திருத்தச் சட்டத்தின் மூலம் அரசியலமைப்பு அங்கீகாரம் பெற்றது?",
    optionsEn: ["73rd Amendment Act, 1992", "74th Amendment Act, 1992", "42nd Amendment Act, 1976", "86th Amendment Act, 2002"],
    optionsTa: ["73-வது திருத்தச் சட்டம், 1992", "74-வது திருத்தச் சட்டம், 1992 (நகராட்சிகள்)", "42-வது திருத்தச் சட்டம், 1976", "86-வது திருத்தச் சட்டம், 2002"],
    correctAnswer: 0,
    explanationEn: "The 73rd Constitutional Amendment Act, 1992 added Part IX and the Eleventh Schedule to the Constitution, institutionalizing the 3-tier Panchayati Raj system.",
    explanationTa: "73-வது திருத்தச் சட்டம் 1992-ல் பகுதி IX மற்றும் 11-வது அட்டவணையை இணைத்து கிராமப்புற உள்ளாட்சி அமைப்புகளை உறுதிப்படுத்தியது.",
    subject: "Indian Polity",
    topic: "Local Governance",
    difficulty: "Easy"
  },
  {
    id: "gk-9",
    questionEn: "The Tropic of Cancer does NOT pass through which of the following Indian states?",
    questionTa: "கடக ரேகை (Tropic of Cancer) கீழ்க்கண்ட எந்த இந்திய மாநிலத்தின் வழியாகச் செல்லவில்லை?",
    optionsEn: ["Odisha", "Gujarat", "Madhya Pradesh", "Rajasthan"],
    optionsTa: ["ஒடிசா", "குஜராத்", "மத்தியப் பிரதேசம்", "ராஜஸ்தான்"],
    correctAnswer: 0,
    explanationEn: "Tropic of Cancer passes through 8 Indian states: Gujarat, Rajasthan, Madhya Pradesh, Chhattisgarh, Jharkhand, West Bengal, Tripura, and Mizoram. It does NOT pass through Odisha.",
    explanationTa: "கடக ரேகை குஜராத், ராஜஸ்தான், மத்தியப் பிரதேசம், சத்தீஸ்கர், ஜார்க்கண்ட், மேற்கு வங்கம், திரிபுரா, மிசோரம் ஆகிய 8 மாநிலங்கள் வழியாகச் செல்கிறது. ஒடிசா வழியாகச் செல்லாது.",
    subject: "Geography",
    topic: "Indian Geography",
    difficulty: "Medium"
  },
  {
    id: "gk-10",
    questionEn: "In the Sangam landscape classification (திணை), what was the deity and economic occupation of the 'Mullai' (முல்லை) tract?",
    questionTa: "சங்க இலக்கிய ஐந்திணைப் பகுப்பில் 'முல்லை' நிலத்தின் தெய்வம் மற்றும் தொழில் யாவை?",
    optionsEn: ["Deity: Mayon (Vishnu), Occupation: Cattle Rearing / Dairy", "Deity: Murugan, Occupation: Hunting", "Deity: Indiran, Occupation: Agriculture", "Deity: Varunan, Occupation: Fishing"],
    optionsTa: ["தெய்வம்: மாயோன் (திருமால்), தொழில்: கால்நடை மேய்த்தல் / ஆயர்தொழில்", "தெய்வம்: முருகன், தொழில்: வேட்டையாடுதல்", "தெய்வம்: இந்திரன், தொழில்: உழவுத்தொழில்", "தெய்வம்: வருணன், தொழில்: மீன்பிடித்தல்"],
    correctAnswer: 0,
    explanationEn: "Mullai represents the forest and pasture landscape. Its presiding deity was Mayon (Vishnu) and primary occupation was cattle rearing and dairy farming.",
    explanationTa: "முல்லை நிலம் காடும் காடு சார்ந்த இடமுமாகும். இதன் தெய்வம் மாயோன், மக்கள் ஆயர்-ஆய்ச்சியர், தொழில் ஆநிரை மேய்த்தல்.",
    subject: "Tamil Nadu History and Culture",
    topic: "Sangam Literature & Thinais",
    difficulty: "Medium"
  }
];
