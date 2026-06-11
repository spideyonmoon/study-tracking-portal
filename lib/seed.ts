import { Chapter, Data, Subject } from "./types";

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// Chapters follow the HSC 2025 rearranged (short) syllabus.
// Everything is editable from the Chapters page — verify against the official NCTB PDF.
const SUBJECT_DEFS: {
  name: string;
  nameBn: string;
  color: string;
  chapters: string[];
}[] = [
  {
    name: "Physics",
    nameBn: "পদার্থবিজ্ঞান",
    color: "#6366f1",
    chapters: [
      "১ম: ভেক্টর",
      "১ম: নিউটনিয়ান বলবিদ্যা",
      "১ম: কাজ, শক্তি ও ক্ষমতা",
      "১ম: মহাকর্ষ ও অভিকর্ষ",
      "১ম: পদার্থের গাঠনিক ধর্ম",
      "১ম: পর্যাবৃত্ত গতি",
      "১ম: আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব",
      "২য়: তাপগতিবিদ্যা",
      "২য়: স্থির তড়িৎ",
      "২য়: চল তড়িৎ",
      "২য়: ভৌত আলোকবিজ্ঞান",
      "২য়: আধুনিক পদার্থবিজ্ঞানের সূচনা",
      "২য়: পরমাণুর মডেল ও নিউক্লিয়ার পদার্থবিজ্ঞান",
      "২য়: সেমিকন্ডাক্টর ও ইলেকট্রনিক্স",
    ],
  },
  {
    name: "Chemistry",
    nameBn: "রসায়ন",
    color: "#10b981",
    chapters: [
      "১ম: গুণগত রসায়ন",
      "১ম: মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন",
      "১ম: রাসায়নিক পরিবর্তন",
      "২য়: পরিবেশ রসায়ন",
      "২য়: জৈব রসায়ন",
      "২য়: পরিমাণগত রসায়ন",
      "২য়: তড়িৎ রসায়ন",
    ],
  },
  {
    name: "Higher Mathematics",
    nameBn: "উচ্চতর গণিত",
    color: "#f59e0b",
    chapters: [
      "১ম: ম্যাট্রিক্স ও নির্ণায়ক",
      "১ম: সরলরেখা",
      "১ম: বৃত্ত",
      "১ম: সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত",
      "১ম: অন্তরীকরণ",
      "১ম: যোগজীকরণ",
      "২য়: জটিল সংখ্যা",
      "২য়: বহুপদী ও বহুপদী সমীকরণ",
      "২য়: কনিকস",
      "২য়: বিপরীত ত্রিকোণমিতিক ফাংশন ও ত্রিকোণমিতিক সমীকরণ",
      "২য়: স্থিতিবিদ্যা",
      "২য়: সমতলে বস্তুকণার গতি",
    ],
  },
  {
    name: "Biology",
    nameBn: "জীববিজ্ঞান",
    color: "#84cc16",
    chapters: [
      "১ম: কোষ ও এর গঠন",
      "১ম: কোষ বিভাজন",
      "১ম: কোষ রসায়ন",
      "১ম: অণুজীব",
      "১ম: টিস্যু ও টিস্যুতন্ত্র",
      "১ম: উদ্ভিদ শারীরতত্ত্ব",
      "২য়: প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস",
      "২য়: প্রাণীর পরিচিতি",
      "২য়: মানব শারীরতত্ত্ব: রক্ত ও সঞ্চালন",
      "২য়: মানব শারীরতত্ত্ব: শ্বাসক্রিয়া",
      "২য়: মানবদেহের প্রতিরক্ষা",
      "২য়: জিনতত্ত্ব ও বিবর্তন",
    ],
  },
  {
    name: "English",
    nameBn: "ইংরেজি",
    color: "#0ea5e9",
    chapters: [
      "1st: Seen Passage (Q1–Q3)",
      "1st: Gap Filling & Vocabulary",
      "1st: Summary & Theme",
      "1st: Writing (Paragraph, Story, Email)",
      "2nd: Preposition & Special Uses",
      "2nd: Completing Sentences",
      "2nd: Right Form of Verbs",
      "2nd: Narration",
      "2nd: Modifier",
      "2nd: Sentence Connectors",
      "2nd: Synonym & Antonym",
      "2nd: Punctuation",
      "2nd: Writing Part (Application, Report, Graph)",
    ],
  },
  {
    name: "Bangla",
    nameBn: "বাংলা",
    color: "#f43f5e",
    chapters: [
      "১ম: অপরিচিতা",
      "১ম: মাসি-পিসি",
      "১ম: বায়ান্নর দিনগুলো",
      "১ম: সোনার তরী",
      "১ম: তাহারেই পড়ে মনে",
      "১ম: ফেব্রুয়ারি ১৯৬৯",
      "১ম: লালসালু (উপন্যাস)",
      "১ম: সিরাজউদ্দৌলা (নাটক)",
      "২য়: ব্যাকরণ: ধ্বনিতত্ত্ব ও বানান",
      "২য়: ব্যাকরণ: শব্দ ও পদ",
      "২য়: নির্মিতি: ভাব-সম্প্রসারণ ও সারাংশ",
      "২য়: নির্মিতি: প্রবন্ধ ও প্রতিবেদন",
    ],
  },
  {
    name: "ICT",
    nameBn: "তথ্য ও যোগাযোগ প্রযুক্তি",
    color: "#a855f7",
    chapters: [
      "অধ্যায় ১: বিশ্ব ও বাংলাদেশ প্রেক্ষিত",
      "অধ্যায় ২: কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং",
      "অধ্যায় ৩: সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস",
      "অধ্যায় ৪: ওয়েব ডিজাইন পরিচিতি ও HTML",
      "অধ্যায় ৫: প্রোগ্রামিং ভাষা (C)",
      "অধ্যায় ৬: ডেটাবেজ ম্যানেজমেন্ট সিস্টেম",
    ],
  },
];

export function seedData(): Data {
  const subjects: Subject[] = [];
  const chapters: Chapter[] = [];
  for (const def of SUBJECT_DEFS) {
    const sid = uid();
    subjects.push({
      id: sid,
      name: def.name,
      nameBn: def.nameBn,
      color: def.color,
    });
    for (const ch of def.chapters) {
      chapters.push({
        id: uid(),
        subjectId: sid,
        name: ch,
        status: "not_started",
        weak: false,
        revisions: 0,
        lastRevision: null,
      });
    }
  }
  return {
    version: 1,
    subjects,
    chapters,
    sessions: [],
    mcqs: [],
    cqs: [],
    mocks: [],
    tasks: [],
    notes: [],
    settings: { dailyGoalMinutes: 360 },
  };
}
