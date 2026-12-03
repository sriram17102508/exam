import type { Question } from "../tnpsc-tests";

function makeUniqueOptions(answerStr: string, distractors: string[]): { options: string[]; correctAnswer: number } {
  const unique = [answerStr];
  for (const d of distractors) {
    if (!unique.includes(d) && unique.length < 4) unique.push(d);
  }
  let suffix = 1;
  while (unique.length < 4) {
    const candidate = `${answerStr} (${suffix++})`;
    if (!unique.includes(candidate)) unique.push(candidate);
  }
  return { options: unique, correctAnswer: 0 };
}

export function buildAptitudeQuestionBank(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  const pushQ = (
    topic: string,
    questionText: string,
    questionTextTamil: string | undefined,
    answer: string,
    distractors: string[],
    explanation: string,
    difficulty: "Easy" | "Medium" | "Hard" = "Medium"
  ) => {
    const { options, correctAnswer } = makeUniqueOptions(answer, distractors);
    out.push({
      id: `q-apt-bank-${seq++}`,
      questionNumber: seq,
      questionText,
      questionTextTamil,
      options,
      correctAnswer,
      explanation,
      subject: "Aptitude and Mental Ability",
      topic,
      difficulty,
    });
  };

  // 1. HCF & LCM (12 unique questions)
  const hcfCases = [
    [2, 3, 5], [3, 5, 4], [4, 5, 6], [2, 5, 7], [3, 7, 5], [4, 7, 3],
    [5, 6, 4], [5, 8, 3], [3, 8, 6], [7, 9, 4], [4, 9, 5], [5, 7, 8],
  ];
  for (const [a, b, hcf] of hcfCases) {
    const lcm = a * b * hcf;
    pushQ(
      "HCF and LCM",
      `Two numbers are in the ratio ${a}:${b} and their HCF is ${hcf}. Find their LCM.`,
      `இரு எண்களின் விகிதம் ${a}:${b} மற்றும் அவற்றின் மீ.பொ.வ ${hcf} எனில், மீ.பொ.ம என்ன?`,
      String(lcm),
      [String(lcm + hcf), String(a * b), String(lcm * 2)],
      `The numbers are ${a * hcf} and ${b * hcf}. LCM = ${a} × ${b} × ${hcf} = ${lcm}.`,
      "Easy"
    );
  }

  // 2. Simple Interest (12 unique questions)
  const siCases = [
    [5000, 6, 2], [6000, 5, 4], [10000, 8, 3], [12000, 7, 2],
    [15000, 6, 3], [4000, 9, 5], [7500, 8, 2], [9000, 10, 3],
    [20000, 5, 4], [25000, 4, 3], [8500, 6, 2], [16000, 7, 5],
  ];
  for (const [p, r, n] of siCases) {
    const si = (p * n * r) / 100;
    const amt = p + si;
    pushQ(
      "Simple Interest",
      `A principal of ₹${p.toLocaleString("en-IN")} earns simple interest at ${r}% per annum for ${n} years. What is the total simple interest?`,
      `₹${p.toLocaleString("en-IN")} அசலுக்கு ஆண்டுக்கு ${r}% வட்டி வீதத்தில் ${n} ஆண்டுகளில் கிடைக்கும் தனிவட்டி எவ்வளவு?`,
      `₹${si.toLocaleString("en-IN")}`,
      [
        `₹${(si + 200).toLocaleString("en-IN")}`,
        `₹${(si + r * 50).toLocaleString("en-IN")}`,
        `₹${amt.toLocaleString("en-IN")}`,
      ],
      `SI = (P × N × R) / 100 = (${p} × ${n} × ${r}) / 100 = ₹${si.toLocaleString("en-IN")}.`,
      "Easy"
    );
  }

  // 3. Compound Interest (10 unique questions)
  const ciCases = [
    [10000, 10, 2], [8000, 5, 2], [20000, 10, 2], [5000, 10, 2],
    [12000, 10, 2], [10000, 20, 2], [15000, 10, 2], [10000, 5, 2],
    [16000, 5, 2], [4000, 10, 2],
  ];
  for (const [p, r, n] of ciCases) {
    const amount = Math.round(p * Math.pow(1 + r / 100, n));
    const ci = amount - p;
    const si = (p * r * n) / 100;
    pushQ(
      "Compound Interest",
      `Find the compound interest on ₹${p.toLocaleString("en-IN")} at ${r}% per annum for ${n} years compounded annually.`,
      `₹${p.toLocaleString("en-IN")} அசலுக்கு ${r}% கூட்டு வட்டி வீதத்தில் ${n} ஆண்டுகளுக்கு கிடைக்கும் கூட்டு வட்டி எவ்வளவு?`,
      `₹${ci.toLocaleString("en-IN")}`,
      [
        `₹${si.toLocaleString("en-IN")}`,
        `₹${(ci + 100).toLocaleString("en-IN")}`,
        `₹${(ci + 250).toLocaleString("en-IN")}`,
      ],
      `Amount = ${p} × (1 + ${r}/100)^${n} = ₹${amount.toLocaleString("en-IN")}. Compound Interest = ${amount} - ${p} = ₹${ci.toLocaleString("en-IN")}.`,
      "Medium"
    );
  }

  // 4. Percentages (10 unique questions)
  const pctCases = [
    [25, 400], [15, 600], [35, 800], [12, 500], [45, 200],
    [18, 500], [30, 750], [22, 300], [60, 450], [40, 650],
  ];
  for (const [pct, base] of pctCases) {
    const val = (pct * base) / 100;
    pushQ(
      "Percentages",
      `What is ${pct}% of ${base}?`,
      `${base}-ன் ${pct}% மதிப்பு என்ன?`,
      String(val),
      [String(val + 10), String(val + 25), String(Math.max(1, val - 15))],
      `${pct}% of ${base} = (${pct} / 100) × ${base} = ${val}.`,
      "Easy"
    );
  }

  // 5. Ratio & Proportion (10 unique questions)
  const ratioCases = [
    [2, 3, 500], [3, 4, 700], [4, 5, 900], [5, 7, 1200], [3, 7, 1000],
    [2, 5, 1400], [4, 7, 1100], [5, 6, 1100], [7, 8, 1500], [5, 9, 1400],
  ];
  for (const [r1, r2, total] of ratioCases) {
    const first = (total * r1) / (r1 + r2);
    const second = total - first;
    pushQ(
      "Ratio and Proportion",
      `If ₹${total} is divided between A and B in the ratio ${r1}:${r2}, what is B's share?`,
      `₹${total} தொகையை A மற்றும் B-க்கு ${r1}:${r2} என்ற விகிதத்தில் பிரித்தால் B-ன் பங்கு என்ன?`,
      `₹${second}`,
      [`₹${first}`, `₹${second + 50}`, `₹${Math.max(50, second - 50)}`],
      `Total parts = ${r1} + ${r2} = ${r1 + r2}. B's share = (${r2} / ${r1 + r2}) × ${total} = ₹${second}.`,
      "Easy"
    );
  }

  // 6. Time, Speed & Distance (10 unique questions)
  const speedCases = [
    [180, 12], [200, 10], [250, 25], [300, 15], [120, 8],
    [240, 16], [400, 20], [350, 14], [100, 5], [450, 30],
  ];
  for (const [dist, sec] of speedCases) {
    const mps = dist / sec;
    const kmph = Math.round((mps * 18) / 5);
    pushQ(
      "Time and Distance",
      `A train ${dist} meters long crosses a stationary pole in ${sec} seconds. Find its speed in km/h.`,
      `${dist} மீட்டர் நீளமுள்ள ரயில் ஒரு கம்பத்தை ${sec} வினாடிகளில் கடக்கிறது எனில், அதன் வேகம் கி.மீ/மணியில் எவ்வளவு?`,
      `${kmph} km/h`,
      [`${kmph + 9} km/h`, `${kmph + 18} km/h`, `${Math.max(10, kmph - 9)} km/h`],
      `Speed = ${dist} / ${sec} = ${mps} m/s. Converting to km/h: ${mps} × 18/5 = ${kmph} km/h.`,
      "Medium"
    );
  }

  // 7. Time & Work (10 unique questions)
  const workCases = [
    [6, 12], [10, 15], [12, 24], [15, 30], [20, 30],
    [8, 24], [12, 36], [18, 36], [24, 40], [10, 40],
  ];
  for (const [d1, d2] of workCases) {
    const combined = (d1 * d2) / (d1 + d2);
    const display = Number.isInteger(combined) ? `${combined} days` : `${combined.toFixed(1)} days`;
    pushQ(
      "Time and Work",
      `A can finish a piece of work in ${d1} days and B can finish the same work in ${d2} days. In how many days can A and B together complete it?`,
      `A ஒரு வேலையை ${d1} நாட்களிலும் B அதே வேலையை ${d2} நாட்களிலும் முடிப்பார்கள் எனில், இருவரும் சேர்ந்து எத்தனை நாட்களில் முடிப்பார்கள்?`,
      display,
      [`${d1 + 2} days`, `${d2 - 2} days`, `${Math.round((d1 + d2) / 2)} days`],
      `Combined rate = 1/${d1} + 1/${d2} = ${d1 + d2}/${d1 * d2}. Total days = (${d1} × ${d2}) / (${d1} + ${d2}) = ${display}.`,
      "Medium"
    );
  }

  // 8. Profit & Loss (10 unique questions)
  const profitCases = [
    [400, 480], [500, 625], [800, 920], [1000, 1180], [600, 690],
    [1200, 1500], [250, 300], [750, 900], [2000, 2300], [1500, 1725],
  ];
  for (const [cp, sp] of profitCases) {
    const gainPct = Math.round(((sp - cp) / cp) * 100);
    pushQ(
      "Profit and Loss",
      `An article was bought for ₹${cp} and sold for ₹${sp}. Calculate the profit percentage.`,
      `ஒரு பொருள் ₹${cp}-க்கு வாங்கப்பட்டு ₹${sp}-க்கு விற்கப்பட்டால், இலாப சதவீதம் எவ்வளவு?`,
      `${gainPct}%`,
      [`${gainPct + 5}%`, `${gainPct + 10}%`, `${Math.max(2, gainPct - 4)}%`],
      `Profit = ₹${sp - cp}. Profit % = (${sp - cp} / ${cp}) × 100 = ${gainPct}%.`,
      "Easy"
    );
  }

  // 9. Averages (10 unique questions)
  const avgCases = [
    [12, 18, 24, 30, 36],
    [15, 25, 35, 45, 55],
    [22, 26, 30, 34, 38],
    [40, 50, 60, 70, 80],
    [11, 22, 33, 44, 55],
    [14, 21, 28, 35, 42],
    [19, 23, 27, 31, 35],
    [45, 52, 59, 66, 73],
    [8, 16, 24, 32, 40],
    [105, 115, 125, 135, 145],
  ];
  for (const nums of avgCases) {
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    pushQ(
      "Averages",
      `Find the arithmetic average of the numbers: ${nums.join(", ")}.`,
      `${nums.join(", ")} ஆகிய எண்களின் சராசரி என்ன?`,
      String(avg),
      [String(avg + 4), String(avg - 3), String(avg + 7)],
      `Sum = ${nums.reduce((a, b) => a + b, 0)}, Count = ${nums.length}. Average = ${avg}.`,
      "Easy"
    );
  }

  // 10. Mensuration & Number Series (16 unique questions)
  const rectCases = [
    [12, 8], [15, 10], [18, 11], [20, 14], [25, 12], [16, 9], [24, 15], [30, 18],
  ];
  for (const [l, w] of rectCases) {
    const area = l * w;
    const perim = 2 * (l + w);
    pushQ(
      "Mensuration",
      `A rectangular hall measures ${l} m in length and ${w} m in breadth. What is its area in square meters?`,
      `ஒரு செவ்வக வடிவ மண்டபத்தின் நீளம் ${l} மீ மற்றும் அகலம் ${w} மீ எனில், அதன் பரப்பளவு எவ்வளவு?`,
      `${area} sq.m`,
      [`${perim} sq.m`, `${area + 20} sq.m`, `${area - 12} sq.m`],
      `Area of rectangle = length × breadth = ${l} × ${w} = ${area} sq.m.`,
      "Easy"
    );
  }

  const seriesCases: Array<[string, string, string[], string]> = [
    ["2, 6, 12, 20, 30, ?", "42", ["40", "44", "38"], "Differences increase by 2 (+4, +6, +8, +10, +12), so 30 + 12 = 42."],
    ["3, 9, 27, 81, ?", "243", ["162", "324", "216"], "Each term is multiplied by 3; 81 × 3 = 243."],
    ["1, 4, 9, 16, 25, ?", "36", ["34", "49", "32"], "Squares of natural numbers: 1², 2², 3², 4², 5², 6² = 36."],
    ["5, 11, 23, 47, ?", "95", ["93", "97", "89"], "Pattern: ×2 + 1 => 47 × 2 + 1 = 95."],
    ["100, 95, 85, 70, 50, ?", "25", ["30", "20", "15"], "Differences: -5, -10, -15, -20, -25 => 50 - 25 = 25."],
    ["1, 8, 27, 64, 125, ?", "216", ["196", "225", "256"], "Cubes of natural numbers: 6³ = 216."],
    ["7, 10, 14, 19, 25, ?", "32", ["31", "33", "30"], "Differences increase by 1 (+3, +4, +5, +6, +7) => 25 + 7 = 32."],
    ["2, 5, 11, 20, 32, ?", "47", ["45", "49", "44"], "Differences increase by 3 (+3, +6, +9, +12, +15) => 32 + 15 = 47."],
  ];
  for (const [seqStr, ans, dist, expl] of seriesCases) {
    pushQ(
      "Number Series",
      `Find the missing number in the series: ${seqStr}`,
      `தொடரில் விடுபட்ட எண்ணைக் காண்க: ${seqStr}`,
      ans,
      dist,
      expl,
      "Medium"
    );
  }

  return out;
}
