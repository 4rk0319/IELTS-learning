import type {
  ListeningPart,
  ListeningTestPayload,
  ReadingPassagePayload,
  ReadingTrack,
  SpeakingPart,
  VocabularyFocus,
  WritingTask2Category,
  WritingTaskType,
} from '../types/ielts';

export interface TopicPresetItem {
  id: string;
  label: string;
  topic: string;
}

export interface SpeakingPresetItem extends TopicPresetItem {
  cueOrQuestion: string;
}

export interface VocabPresetItem extends TopicPresetItem {
  sampleSentence: string;
}

export interface WritingPresetItem {
  id: string;
  task: WritingTaskType;
  category: WritingTask2Category;
  label: string;
  title: string;
  question: string;
  sampleEssay?: string;
}

export const LISTENING_TOPIC_PRESETS: Record<ListeningPart, TopicPresetItem[]> = {
  part1: [
    {
      id: 'lp1-hotel',
      label: 'ホテル・語学コース予約',
      topic: 'Hotel & Summer Language Course Booking Inquiry',
    },
    {
      id: 'lp1-apartment',
      label: 'アパート内覧・賃貸契約',
      topic: 'Shared Apartment Viewing & Tenancy Agreement',
    },
    {
      id: 'lp1-gym',
      label: 'スポーツジム会員登録',
      topic: 'Sports Centre & Swimming Club Membership Registration',
    },
    {
      id: 'lp1-insurance',
      label: '遺失物・旅行保険請求',
      topic: 'Lost Luggage Report & Travel Insurance Claim',
    },
    {
      id: 'lp1-parttime',
      label: '学内アルバイト応募',
      topic: 'Part-time Campus Café Job Inquiry & Shift Schedule',
    },
  ],
  part2: [
    {
      id: 'lp2-gallery',
      label: '美術館音声ガイド',
      topic: 'City Art Gallery Renovation & Exhibition Tour',
    },
    {
      id: 'lp2-park',
      label: '市民公園リニューアル',
      topic: 'Riverside Park Redevelopment & Visitor Facilities',
    },
    {
      id: 'lp2-volunteer',
      label: 'ボランティア事前説明',
      topic: 'Annual Music Festival Volunteer Orientation Briefing',
    },
    {
      id: 'lp2-library',
      label: '図書館・地域センター',
      topic: 'Local Community Library & Digital Media Centre Guide',
    },
    {
      id: 'lp2-botanical',
      label: '植物園マップ案内',
      topic: 'Botanical Gardens Trail Map & Glasshouse Highlights',
    },
  ],
  part3: [
    {
      id: 'lp3-saltmarsh',
      label: '沿岸塩湿地調査',
      topic: 'Coastal Saltmarsh Restoration Fieldwork',
    },
    {
      id: 'lp3-survey',
      label: '卒論アンケート設計',
      topic: 'Dissertation Literature Review & Questionnaire Design',
    },
    {
      id: 'lp3-energy',
      label: '再生可能エネルギー実験',
      topic: 'Renewable Energy Lab Report & Methodology Feedback',
    },
    {
      id: 'lp3-intern',
      label: 'インターン振り返り',
      topic: 'Civil Engineering Internship Placement Debrief',
    },
    {
      id: 'lp3-transport',
      label: '都市交通ケーススタディ',
      topic: 'Urban Light-Rail Case Study Presentation Prep',
    },
  ],
  part4: [
    {
      id: 'lp4-microplastics',
      label: '海洋マイクロプラスチック',
      topic: 'Marine Microplastics & Deep-Water Food Chains',
    },
    {
      id: 'lp4-soundscapes',
      label: '都市音響デザイン史',
      topic: 'History of Urban Soundscapes & Acoustic Architecture',
    },
    {
      id: 'lp4-bioluminescence',
      label: '深海生物の発光現象',
      topic: 'Bioluminescence in Deep-Sea Marine Ecology',
    },
    {
      id: 'lp4-concrete',
      label: '古代ローマコンクリート',
      topic: 'Self-Healing Ancient Roman Concrete & Marine Engineering',
    },
    {
      id: 'lp4-decision',
      label: '意思決定疲労の心理学',
      topic: 'Cognitive Psychology of Decision Fatigue & Choice Overload',
    },
  ],
};

export const READING_TOPIC_PRESETS: Record<ReadingTrack, TopicPresetItem[]> = {
  academic: [
    {
      id: 'rp-ac-microclimate',
      label: '都市微気候・環境建築',
      topic: 'Urban Microclimates & Sustainable Architecture',
    },
    {
      id: 'rp-ac-timekeeping',
      label: '機械式時計と航海史',
      topic: 'History of Mechanical Timekeeping & Marine Longitude',
    },
    {
      id: 'rp-ac-bilingual',
      label: 'バイリンガル認知科学',
      topic: 'Cognitive Effects of Bilingualism Across the Lifespan',
    },
    {
      id: 'rp-ac-mycorrhizal',
      label: '森林菌根ネットワーク',
      topic: 'Mycorrhizal Fungal Networks in Forest Ecology',
    },
    {
      id: 'rp-ac-polynesian',
      label: 'ポリネシア天測航海術',
      topic: 'Early Polynesians & Celestial Ocean Navigation',
    },
  ],
  general: [
    {
      id: 'rp-gt-remote',
      label: '在宅勤務・フレックス規程',
      topic: 'Workplace Flexible Hours & Remote Work Policy',
    },
    {
      id: 'rp-gt-recycling',
      label: '自治体ごみ分別ガイド',
      topic: 'Residential Recycling & Municipal Waste Guidelines',
    },
    {
      id: 'rp-gt-safety',
      label: '職場安全・新人研修要項',
      topic: 'Employee Onboarding & Workplace Health Safety Handbook',
    },
    {
      id: 'rp-gt-warranty',
      label: '消費者保証・返品規定',
      topic: 'Consumer Product Warranty, Refunds & Repair Rights',
    },
    {
      id: 'rp-gt-vocational',
      label: '夜間職業訓練コース案内',
      topic: 'Short Vocational Evening Course Prospectus & Enrolment',
    },
  ],
};

export const SPEAKING_TOPIC_PRESETS: Record<SpeakingPart, SpeakingPresetItem[]> = {
  part1: [
    {
      id: 'sp1-parks',
      label: '公園・自然スポット',
      topic: 'Urban Parks & Green Spaces',
      cueOrQuestion: 'Do you enjoy spending time in public parks or green spaces in your city? Why or why not?',
    },
    {
      id: 'sp1-hometown',
      label: '地元・住んでいる街',
      topic: 'Hometown & Neighbourhood',
      cueOrQuestion: 'What do you like most about the neighbourhood where you currently live, and has it changed much in recent years?',
    },
    {
      id: 'sp1-routine',
      label: '毎日の習慣・時間管理',
      topic: 'Daily Routine & Time Management',
      cueOrQuestion: 'Which part of your daily routine do you find most productive, and how do you usually organise your schedule?',
    },
    {
      id: 'sp1-hobbies',
      label: '音楽・読書と余暇',
      topic: 'Music, Reading & Free-time Habits',
      cueOrQuestion: 'What kind of music or books do you tend to choose when you want to relax after work or study?',
    },
    {
      id: 'sp1-food',
      label: '料理・食生活の習慣',
      topic: 'Cooking & Everyday Food Habits',
      cueOrQuestion: 'Do you prefer cooking meals at home or eating out with friends? Why?',
    },
  ],
  part2: [
    {
      id: 'sp2-tech',
      label: '役立つテクノロジー',
      topic: 'Technology and Daily Life',
      cueOrQuestion:
        'Describe a piece of technology that you find particularly useful in your daily life.\nYou should say:\n- what the technology is\n- how often you use it\n- what problem it helps you solve\nand explain why it is important to you.',
    },
    {
      id: 'sp2-journey',
      label: '印象的な旅・移動',
      topic: 'A Memorable Journey or Trip',
      cueOrQuestion:
        'Describe a memorable journey you made recently.\nYou should say:\n- where you went and how you travelled\n- who you went with\n- what happened during the journey\nand explain why this trip stood out to you.',
    },
    {
      id: 'sp2-person',
      label: '影響を受けた人物',
      topic: 'A Person Who Inspired You',
      cueOrQuestion:
        'Describe a person who inspired you to achieve something important.\nYou should say:\n- who this person is and how you know them\n- what qualities they have\n- what advice or example they gave you\nand explain how they influenced your choices.',
    },
    {
      id: 'sp2-place',
      label: '落ち着ける静かな場所',
      topic: 'A Quiet Place You Like to Visit',
      cueOrQuestion:
        'Describe a quiet place where you like to spend time.\nYou should say:\n- where this place is\n- how often you go there\n- what you usually do while you are there\nand explain why you find it peaceful.',
    },
    {
      id: 'sp2-skill',
      label: '最近身につけたスキル',
      topic: 'A Practical Skill You Learned Recently',
      cueOrQuestion:
        'Describe a practical skill you learned recently.\nYou should say:\n- what the skill is\n- why you decided to learn it\n- what difficulties you faced at first\nand explain how useful it has been for you.',
    },
  ],
  part3: [
    {
      id: 'sp3-ai-edu',
      label: 'AIと大学教育の未来',
      topic: 'AI and the Future of University Education',
      cueOrQuestion: 'In what ways do you think artificial intelligence will change university education and assessment over the next decade?',
    },
    {
      id: 'sp3-urban',
      label: '都市化と緑地保全',
      topic: 'Urbanisation, Housing & Green Spaces',
      cueOrQuestion: 'As cities become more densely populated, how should governments balance affordable housing construction with preserving public green spaces?',
    },
    {
      id: 'sp3-media',
      label: 'メディアと情報の信頼性',
      topic: 'Mass Media & Information Trust',
      cueOrQuestion: 'Why do many people struggle to evaluate the reliability of news on social media today, and whose responsibility is it to improve media literacy?',
    },
    {
      id: 'sp3-work',
      label: '働き方と自動化の影響',
      topic: 'Automation & Work-Life Balance',
      cueOrQuestion: 'Do you think workplace automation will ultimately give workers more leisure time, or simply raise productivity expectations?',
    },
    {
      id: 'sp3-heritage',
      label: '文化遺産とグローバル化',
      topic: 'Cultural Heritage & Globalisation',
      cueOrQuestion: 'Should historic buildings in city centres always be protected by law, even when preserving them limits modern infrastructure development?',
    },
  ],
};

export const VOCAB_TOPIC_PRESETS: Record<VocabularyFocus, VocabPresetItem[]> = {
  collocations: [
    {
      id: 'vc-env',
      label: '環境・気候政策',
      topic: 'Environment, Climate Policy & Urbanisation',
      sampleSentence: 'Many governments should make strict laws to stop big air pollution problems in busy cities.',
    },
    {
      id: 'vc-tech',
      label: 'テクノロジー・リモートワーク',
      topic: 'Technology, AI & Remote Work',
      sampleSentence: 'Working from home helps employees save travel time, though it can also make communication harder.',
    },
    {
      id: 'vc-health',
      label: '公衆衛生・教育格差',
      topic: 'Public Health, Education & Inequality',
      sampleSentence: 'Schools need to give students better food and teach them good habits for staying healthy.',
    },
    {
      id: 'vc-ageing',
      label: '高齢化社会と医療',
      topic: 'Ageing Population & Healthcare Funding',
      sampleSentence: 'Because old people are living longer, hospitals have a very heavy burden and need more money.',
    },
  ],
  paraphrasing: [
    {
      id: 'vp-traffic',
      label: '交通渋滞と公共交通',
      topic: 'Traffic Congestion & Public Transport Investment',
      sampleSentence: 'Making buses and trains free is a good way to convince car drivers not to drive into the city centre.',
    },
    {
      id: 'vp-online-edu',
      label: 'オンライン教育 vs 対面',
      topic: 'Online Learning vs. Classroom Instruction',
      sampleSentence: 'Some people think studying online is better because students can learn whenever they want.',
    },
    {
      id: 'vp-fashion',
      label: '大量消費と持続可能性',
      topic: 'Consumerism & Sustainable Consumption',
      sampleSentence: 'People buy too many cheap clothes nowadays and throw them away quickly, which hurts the environment.',
    },
    {
      id: 'vp-screen',
      label: '若者のSNS・画面時間',
      topic: 'Youth Screen Time & Digital Well-being',
      sampleSentence: 'Teenagers spend too much time looking at phones, so they sleep less and talk less with family.',
    },
  ],
  topic_lexis: [
    {
      id: 'vt-biodiversity',
      label: '生物多様性・自然保護',
      topic: 'Biodiversity Loss & Ecosystem Conservation',
      sampleSentence: 'Cutting down forests destroys animal homes and makes many rare species disappear forever.',
    },
    {
      id: 'vt-tourism',
      label: '文化遺産と観光公害',
      topic: 'Cultural Heritage & Overtourism',
      sampleSentence: 'Too many tourists visiting small historic towns causes crowding and damages old buildings.',
    },
    {
      id: 'vt-crime',
      label: '犯罪予防と更生支援',
      topic: 'Crime Prevention & Offender Rehabilitation',
      sampleSentence: 'Giving prisoners job training helps them find work later and stops them from committing crimes again.',
    },
    {
      id: 'vt-space',
      label: '宇宙開発と科学予算',
      topic: 'Space Exploration & Public Scientific Funding',
      sampleSentence: 'Spending huge amounts of tax money on space rockets is wasteful when poor people need help on Earth.',
    },
  ],
  cohesive_devices: [
    {
      id: 'vd-concession',
      label: '譲歩・反論の接続表現',
      topic: 'Balancing Counter-arguments & Concession Structures',
      sampleSentence: 'Cars are convenient. On the other hand, they cause pollution. Therefore, we should use buses more.',
    },
    {
      id: 'vd-cause',
      label: '原因・結果の論理連鎖',
      topic: 'Cause-and-Effect Chains in Policy Essays',
      sampleSentence: 'Rent is very expensive in cities. Because of this, young workers move far away and commute longer.',
    },
    {
      id: 'vd-chart',
      label: '図表の対比・推移表現',
      topic: 'Task 1 Data Comparison & Trend Transitions',
      sampleSentence: 'Solar power went up fast from 2010 to 2025. Meanwhile, coal went down steadily in the same period.',
    },
    {
      id: 'vd-solution',
      label: '問題提起と解決策の展開',
      topic: 'Problem-Solution Sequencing & Concluding Synthesis',
      sampleSentence: 'First, cities have housing shortages. Second, governments can build affordable flats near train stations.',
    },
  ],
};

export const WRITING_TOPIC_PRESETS: WritingPresetItem[] = [
  // Task 2: Opinion
  {
    id: 'w1',
    task: 'task2',
    category: 'opinion',
    label: '都市交通・マイカー規制',
    title: 'Urban Public Transport vs. Car Restrictions',
    question:
      'Some people believe that the best way to reduce traffic congestion in major cities is to ban private cars from city centres, while others argue that investing in free public transport is more effective. Discuss both views and give your own opinion.',
    sampleEssay: `Traffic gridlock has become one of the most pressing infrastructure challenges in modern metropolises. While some urban planners advocate prohibiting private vehicles in downtown districts, others contend that subsidising public transit offers a more sustainable long-term remedy. Although vehicle bans yield immediate relief in central streets, I believe that expanding accessible mass transit addresses the root cause of congestion more equitably.

Admittedly, restricting private cars from central zones can drastically curtail exhaust emissions and road congestion within a short timeframe. Cities such as Oslo and Madrid have demonstrated that pedestrianising core commercial streets lowers particulate pollution, encourages cycling, and revitalises local retail footfall. Nevertheless, an outright ban without viable regional alternatives risks isolating elderly residents, disabled commuters, and shift workers who travel from poorly connected outer suburbs where rail coverage remains sparse.

Conversely, making public transportation free or heavily subsidised encourages voluntary behavioural change across all socioeconomic groups. When buses, trams, and metro lines operate frequently, punctually, and comfortably, commuters naturally abandon private cars to avoid rising parking expenses, insurance premiums, and fuel costs. However, funding a zero-fare network requires substantial municipal tax revenue, which may strain local budgets unless paired with targeted congestion charges on peak-hour motorists entering inner districts.

In conclusion, while central car bans produce rapid environmental benefits, they are impractical and socially unfair unless commuters have dependable alternatives. Therefore, municipal governments should prioritise high-frequency, affordable public transit networks while gradually introducing low-emission zones.`,
  },
  {
    id: 'wt2-op-space',
    task: 'task2',
    category: 'opinion',
    label: '宇宙開発 vs 社会福祉予算',
    title: 'Government Funding for Space Exploration',
    question:
      'Some people think governments should spend public money on space exploration, whereas others believe this funding should be directed toward solving urgent problems on Earth. To what extent do you agree or disagree?',
  },
  // Task 2: Discussion
  {
    id: 'wt2-disc-remote',
    task: 'task2',
    category: 'discussion',
    label: 'リモートワークの普及是非',
    title: 'Remote Work vs. Office Collaboration',
    question:
      'In many industries, employees are increasingly allowed to work from home rather than commute to an office. Discuss the advantages and disadvantages of this trend and state whether you think the benefits outweigh the drawbacks.',
  },
  {
    id: 'wt2-disc-ai',
    task: 'task2',
    category: 'discussion',
    label: 'AIと初等・高等教育',
    title: 'AI Tools in School and University Classrooms',
    question:
      'Some educators argue that generative AI tools should be integrated into school curricula, while others worry that over-reliance on AI weakens students’ critical thinking. Discuss both views and give your own opinion.',
  },
  // Task 2: Problem & Solution
  {
    id: 'wt2-prob-plastic',
    task: 'task2',
    category: 'problem_solution',
    label: 'プラスチック包装と廃棄物',
    title: 'Single-Use Packaging Waste in Cities',
    question:
      'Supermarkets and delivery services continue to rely heavily on single-use plastic packaging, creating serious environmental damage. What are the main causes of this problem, and what measures can governments and businesses take to reduce it?',
  },
  {
    id: 'wt2-prob-loneliness',
    task: 'task2',
    category: 'problem_solution',
    label: '都市住民の孤立と高齢化',
    title: 'Social Isolation in Modern Cities',
    question:
      'People living in large cities increasingly report feeling isolated from their neighbours and local communities. Why is this happening, and what practical steps could be taken to strengthen community ties?',
  },
  // Task 2: Advantages & Disadvantages
  {
    id: 'wt2-adv-gapyear',
    task: 'task2',
    category: 'advantages_disadvantages',
    label: '大学進学前のギャップイヤー',
    title: 'Taking a Gap Year Before University',
    question:
      'In some countries, young people are encouraged to work or travel for a year between finishing high school and starting university studies. Discuss the advantages and disadvantages of taking a gap year.',
  },
  {
    id: 'wt2-adv-cashless',
    task: 'task2',
    category: 'advantages_disadvantages',
    label: '完全キャッシュレス社会',
    title: 'Moving Toward a Cashless Society',
    question:
      'Digital payments are rapidly replacing cash transactions around the world. Do the advantages of a cashless society outweigh the disadvantages?',
  },
  // Task 2: Two-part Questions
  {
    id: 'wt2-dbl-news',
    task: 'task2',
    category: 'double_question',
    label: '若者のニュース離れ',
    title: 'Declining Youth Interest in Traditional News',
    question:
      'Fewer young adults read printed newspapers or watch traditional news broadcasts today. Why is this shift occurring, and is it a positive or negative development for society?',
  },
  {
    id: 'wt2-dbl-skill',
    task: 'task2',
    category: 'double_question',
    label: '専門特化 vs 幅広い教養',
    title: 'Early Career Specialisation vs. Broad Education',
    question:
      'In many educational systems, students must specialise in a narrow range of subjects at age sixteen. Why do schools require early specialisation, and how does this affect students’ future adaptability?',
  },
  // Task 1 Academic
  {
    id: 'w2',
    task: 'task1_academic',
    category: 'opinion',
    label: '再生可能エネルギー推移表',
    title: 'Renewable Energy Share (2010–2025)',
    question:
      'The chart below compares the percentage of electricity generated from solar, wind, and hydroelectric sources in four European countries between 2010 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    sampleEssay: `The data illustrates the proportion of electricity produced via solar, wind, and hydropower across four European nations over a fifteen-year period from 2010 to 2025. Overall, wind and solar generation expanded markedly in every country, whereas hydroelectric output remained relatively static throughout the timeframe.

In 2010, hydroelectric power dominated renewable output in Norway and Austria, accounting for approximately 62% and 48% respectively, while solar contributed less than 4% in all four states. By 2020, however, Germany and Spain experienced a rapid surge in wind capacity, each surpassing 25% of total electricity supply.

Between 2020 and 2025, solar power recorded the steepest relative growth, tripling in Spain from 11% to 33%. Meanwhile, Norway maintained its reliance on hydroelectricity at roughly 60%, adding modest offshore wind capacity to reach a combined renewable share exceeding 75%.`,
  },
  {
    id: 'wt1a-map',
    task: 'task1_academic',
    category: 'opinion',
    label: '沿岸都市の再開発マップ',
    title: 'Coastal Town Redevelopment Map (1995 vs. Today)',
    question:
      'The two maps below show the coastal town of Seaview in 1995 and at the present time, highlighting changes to its harbour, residential zones, and transport links. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
  },
  {
    id: 'wt1a-process',
    task: 'task1_academic',
    category: 'opinion',
    label: 'ガラス・プラスチック再生工程',
    title: 'Glass Bottle Recycling Process Diagram',
    question:
      'The diagram below illustrates the stages involved in collecting, sorting, and recycling used glass bottles into new commercial containers. Summarise the information by selecting and reporting the main features.',
  },
  {
    id: 'wt1a-table',
    task: 'task1_academic',
    category: 'opinion',
    label: '家計支出割合の国際比較表',
    title: 'Household Expenditure Table Across Five Countries',
    question:
      'The table below shows the proportion of household income spent on housing, food, healthcare, and leisure across five countries in 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
  },
  // Task 1 General Training
  {
    id: 'wt1g-complaint',
    task: 'task1_general',
    category: 'opinion',
    label: '宿泊施設・機材トラブル苦情(Formal)',
    title: 'Formal Letter: Defective Rental Equipment / Accommodation',
    question:
      'You recently rented an apartment for a two-week business trip, but several promised facilities were not working properly. Write a formal letter to the accommodation agency explaining what went wrong, how it affected your stay, and what compensation or action you expect.',
  },
  {
    id: 'wt1g-manager',
    task: 'task1_general',
    category: 'opinion',
    label: '職場勤務シフト変更相談(Semi-formal)',
    title: 'Semi-formal Letter: Requesting Flexible Hours for Study',
    question:
      'You have been accepted onto an evening professional qualification course and would like to adjust your working hours twice a week. Write a letter to your line manager explaining the course benefits, proposing a schedule adjustment, and reassuring them about your workload.',
  },
  {
    id: 'wt1g-friend',
    task: 'task1_general',
    category: 'opinion',
    label: '来訪する友人への街案内(Informal)',
    title: 'Informal Letter: Local Recommendations for a Visiting Friend',
    question:
      'An English-speaking friend is planning to visit your city for the first time next month and asked for local advice. Write a letter welcoming them, suggesting places to visit and eat, and advising them on local transport and weather.',
  },
  {
    id: 'wt1g-council',
    task: 'task1_general',
    category: 'opinion',
    label: '自治体への地域施設改善提案(Formal)',
    title: 'Formal Letter: Suggesting Safer Cycling Lanes to City Council',
    question:
      'Write a letter to your local city council regarding unsafe traffic conditions for cyclists near a local school. Describe the current hazard, explain why urgent action is needed, and suggest specific improvements.',
  },
];

// Preserved legacy exports for backward compatibility
export const SAMPLE_WRITING_PROMPTS = WRITING_TOPIC_PRESETS.filter(
  (item): item is WritingPresetItem & { sampleEssay: string } => typeof item.sampleEssay === 'string'
);

export const SAMPLE_SPEAKING_PROMPTS: Record<SpeakingPart, string> = {
  part1: SPEAKING_TOPIC_PRESETS.part1[0].cueOrQuestion,
  part2: SPEAKING_TOPIC_PRESETS.part2[0].cueOrQuestion,
  part3: SPEAKING_TOPIC_PRESETS.part3[0].cueOrQuestion,
};

export const SAMPLE_VOCAB_TOPICS = VOCAB_TOPIC_PRESETS.collocations.map((item) => item.topic);

export const SAMPLE_LISTENING_TEST: ListeningTestPayload = {
  title: 'Coastal Saltmarsh Restoration Fieldwork',
  partLabel: 'Part 3 · Academic Discussion',
  contextBrief:
    'Two university environmental science students—Liam (Australian) and Dr. Clarke (British)—discuss the methodology and scheduling adjustments for their coastal saltmarsh survey.',
  accentSummary: 'Australian Male + British Female',
  turns: [
    {
      speaker: 'Dr. Clarke',
      role: 'Senior Lecturer',
      accent: 'British',
      voiceStyle: 'Crisp British RP academic tone, measured pacing',
      text: 'Morning, Liam. Have you finalised the equipment checklist for Thursday’s saltmarsh survey at Mudeford Estuary?',
    },
    {
      speaker: 'Liam',
      role: 'Undergraduate Researcher',
      accent: 'Australian',
      voiceStyle: 'Natural Australian university student, friendly and focused',
      text: 'Almost, Dr. Clarke. Originally we booked twelve salinity probes from the lab, right? Well, two of them failed calibration yesterday, so we’re taking ten working units instead.',
    },
    {
      speaker: 'Dr. Clarke',
      role: 'Senior Lecturer',
      accent: 'British',
      voiceStyle: 'Crisp British RP academic tone, measured pacing',
      text: 'Ten should suffice for the outer transect. What about the tide timetable? Remember we cannot access the lower reeds after midday.',
    },
    {
      speaker: 'Liam',
      role: 'Undergraduate Researcher',
      accent: 'Australian',
      voiceStyle: 'Natural Australian university student, friendly and focused',
      text: 'Right, I initially noted down eight-thirty for arrival, but the minibus driver warned me about roadworks near the bridge. So we’ve pushed departure forward to seven forty-five to arrive by eight-fifteen.',
    },
    {
      speaker: 'Dr. Clarke',
      role: 'Senior Lecturer',
      accent: 'British',
      voiceStyle: 'Crisp British RP academic tone, measured pacing',
      text: 'Smart move. Also, regarding the sediment cores—last year’s cohort stored samples in plastic tubs, which distorted the organic carbon readings. Make sure your team uses glass vials exclusively.',
    },
    {
      speaker: 'Liam',
      role: 'Undergraduate Researcher',
      accent: 'Australian',
      voiceStyle: 'Natural Australian university student, friendly and focused',
      text: 'Got it. Glass vials only. And for the bird disturbance log, should we record every species or focus strictly on migratory waders?',
    },
    {
      speaker: 'Dr. Clarke',
      role: 'Senior Lecturer',
      accent: 'British',
      voiceStyle: 'Crisp British RP academic tone, measured pacing',
      text: 'Stick to migratory waders for the core dataset. Counting gulls and resident ducks just skews the baseline density.',
    },
  ],
  questions: [
    {
      id: 1,
      type: 'gap_fill',
      prompt: 'Number of calibrated salinity probes the team will actually take: ______',
      correctAnswer: '10',
      acceptedAnswers: ['ten'],
      wordLimitNote: 'ONE NUMBER ONLY',
      evidenceQuote: 'Originally we booked twelve... two of them failed calibration yesterday, so we’re taking ten working units instead.',
      explanation:
        '典型的なIELTSのDistractor（ひっかけ）です。最初に "twelve" と言及した直後に、2台が校正に失敗したため "ten" に変更されたと訂正しています。',
    },
    {
      id: 2,
      type: 'multiple_choice',
      prompt: 'Why did Liam change the departure time to 7:45?',
      options: [
        'A. To catch an earlier low tide at the estuary',
        'B. To avoid delays caused by bridge roadworks',
        'C. Because the minibus driver finishes early',
      ],
      correctAnswer: 'B. To avoid delays caused by bridge roadworks',
      acceptedAnswers: ['b', 'to avoid delays caused by bridge roadworks'],
      evidenceQuote: 'the minibus driver warned me about roadworks near the bridge. So we’ve pushed departure forward to seven forty-five',
      explanation:
        '潮位（tide）の話が直前に出ますが、出発時刻を7:45に早めた直接の理由は橋付近の道路工事（roadworks）です。',
    },
    {
      id: 3,
      type: 'gap_fill',
      prompt: 'Sediment cores must be stored strictly in ______ vials.',
      correctAnswer: 'glass',
      acceptedAnswers: ['glass'],
      wordLimitNote: 'ONE WORD ONLY',
      evidenceQuote: 'Make sure your team uses glass vials exclusively.',
      explanation:
        'plastic tubs は去年の失敗例（Distractor）であり、今回は "glass" vials を使用するよう指示されています。',
    },
    {
      id: 4,
      type: 'multiple_choice',
      prompt: 'Which birds should be recorded for the core dataset?',
      options: [
        'A. All coastal species including gulls',
        'B. Resident ducks only',
        'C. Migratory waders only',
      ],
      correctAnswer: 'C. Migratory waders only',
      acceptedAnswers: ['c', 'migratory waders only'],
      evidenceQuote: 'Stick to migratory waders for the core dataset.',
      explanation:
        '"Stick to X"（Xだけに絞る）という口語的パラフレーズが使われています。gullsとresident ducksはデータ密度を歪めるため除外されます。',
    },
  ],
};

export const SAMPLE_READING_PASSAGE: ReadingPassagePayload = {
  title: 'Cooling the Concrete Canopy: Urban Microclimates',
  trackLabel: 'Academic Module',
  topic: 'Urban Microclimates & Sustainable Architecture',
  paragraphs: [
    {
      label: 'A',
      text: 'Across rapidly expanding metropolitan regions, ambient temperatures consistently exceed those of surrounding rural landscapes by between two and five degrees Celsius—a phenomenon termed the Urban Heat Island (UHI) effect. Conventional asphalt roadways and dark bitumen roofs absorb short-wave solar radiation throughout the afternoon and release stored thermal energy long after sunset. Consequently, nocturnal cooling slows dramatically, increasing peak electricity demand for mechanical air conditioning and elevating heat-related health risks among vulnerable residents.',
    },
    {
      label: 'B',
      text: 'Historically, municipal engineers tackled overheating primarily by installing reflective "cool roof" coatings designed to bounce solar energy back into the atmosphere. While high-albedo paint lowers rooftop surface temperatures by up to 20 degrees, field trials in dense high-rise districts revealed an unintended drawback: reflected radiation occasionally bounced laterally onto adjacent glass facades, raising cooling loads inside neighbouring office towers.',
    },
    {
      label: 'C',
      text: 'As a result, contemporary urban climatologists increasingly favour vegetative interventions, particularly multi-layered street canopies and modular green roofs. Unlike reflective paint, living foliage cools the surrounding air via evapotranspiration—converting liquid water into vapour while absorbing ambient heat. A three-year comparative study in Melbourne found that streets shaded by mature deciduous trees experienced daytime pedestrian-level air temperatures 1.8 degrees cooler than unshaded avenues, while also retaining 40% more stormwater during sudden downpours.',
    },
    {
      label: 'D',
      text: 'Nonetheless, scaling green infrastructure faces formidable financial and structural hurdles. Retrofitting older commercial buildings with soil-heavy rooftop gardens often requires costly steel reinforcement, and drought-prone cities cannot justify irrigating non-native lawns. Planners therefore advocate pairing drought-tolerant native succulents with permeable paving materials, creating hybrid microclimate corridors that operate passively with minimal freshwater input.',
    },
  ],
  questions: [
    {
      id: 1,
      type: 'tfng',
      prompt: 'Dark asphalt roads stop releasing heat as soon as the sun sets.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'FALSE',
      evidenceQuote: 'Conventional asphalt roadways and dark bitumen roofs... release stored thermal energy long after sunset.',
      explanation:
        '本文（Paragraph A）では日没後も長時間熱を放出し続ける（release stored thermal energy long after sunset）と明記されており、設問の記述と真っ向から矛盾するため FALSE です。',
    },
    {
      id: 2,
      type: 'tfng',
      prompt: 'Reflective roof coatings in high-rise districts can inadvertently warm neighbouring buildings.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'TRUE',
      evidenceQuote: 'reflected radiation occasionally bounced laterally onto adjacent glass facades, raising cooling loads inside neighbouring office towers.',
      explanation:
        'Paragraph B で「反射光が隣接するガラス外壁に当たり、隣のオフィスビルの冷房負荷を高めた」と述べられており、TRUE です。',
    },
    {
      id: 3,
      type: 'tfng',
      prompt: 'Melbourne spent more money on street tree planting than on permeable paving.',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctAnswer: 'NOT GIVEN',
      evidenceQuote: 'A three-year comparative study in Melbourne found that streets shaded by mature deciduous trees...',
      explanation:
        'Paragraph C にメルボルンの街路樹調査の結果は記載されていますが、透水性舗装との予算・支出額の比較については一切言及されていないため NOT GIVEN です。',
    },
    {
      id: 4,
      type: 'gap_fill',
      prompt: 'Living plants reduce surrounding air temperatures through a biological process called ______.',
      correctAnswer: 'evapotranspiration',
      wordLimitNote: 'ONE WORD ONLY',
      evidenceQuote: 'living foliage cools the surrounding air via evapotranspiration',
      explanation:
        'Paragraph C の "via evapotranspiration" が設問の "through a biological process called ______" とパラフレーズ対応しています。',
    },
    {
      id: 5,
      type: 'gap_fill',
      prompt: 'Retrofitting older buildings for rooftop gardens frequently demands expensive ______ reinforcement.',
      correctAnswer: 'steel',
      wordLimitNote: 'ONE WORD ONLY',
      evidenceQuote: 'Retrofitting older commercial buildings with soil-heavy rooftop gardens often requires costly steel reinforcement',
      explanation:
        'Paragraph D より、"costly" → "expensive"、"requires" → "demands" の言い換えを見抜いて "steel" を抜き出します。',
    },
  ],
};
