import type { EmployeeSkill } from "@workspace/db";

interface SkillVector {
  [skill: string]: number;
}

const CAREER_PATHS: Array<{
  title: string;
  description: string;
  requiredSkills: string[];
  timelineMonths: number;
}> = [
  {
    title: "Senior Software Engineer",
    description: "Lead complex technical projects, mentor junior engineers, and drive architectural decisions.",
    requiredSkills: ["TypeScript", "System Design", "Code Review", "Performance Optimization", "Mentoring"],
    timelineMonths: 18,
  },
  {
    title: "Engineering Manager",
    description: "Transition into people leadership, managing a team of 5-10 engineers.",
    requiredSkills: ["Leadership", "Project Management", "Communication", "Hiring", "Performance Reviews"],
    timelineMonths: 24,
  },
  {
    title: "Staff Engineer",
    description: "Drive company-wide technical strategy and cross-team architectural initiatives.",
    requiredSkills: ["System Design", "Technical Leadership", "Cross-functional Collaboration", "Architecture Patterns"],
    timelineMonths: 30,
  },
  {
    title: "Product Manager",
    description: "Own the product roadmap and work closely with engineering, design, and stakeholders.",
    requiredSkills: ["Product Strategy", "Data Analysis", "Stakeholder Communication", "User Research", "Roadmap Planning"],
    timelineMonths: 12,
  },
  {
    title: "Data Scientist",
    description: "Build and deploy ML models to drive business insights and AI-powered features.",
    requiredSkills: ["Python", "Machine Learning", "Statistics", "SQL", "Data Visualization"],
    timelineMonths: 18,
  },
  {
    title: "DevOps / Platform Engineer",
    description: "Build and scale cloud infrastructure, CI/CD pipelines, and developer tooling.",
    requiredSkills: ["AWS", "Kubernetes", "Terraform", "CI/CD", "Linux", "Observability"],
    timelineMonths: 12,
  },
  {
    title: "Solutions Architect",
    description: "Design enterprise-scale solutions and work with customers on technical strategy.",
    requiredSkills: ["Cloud Architecture", "System Design", "Customer Communication", "Pre-sales", "AWS", "Azure"],
    timelineMonths: 24,
  },
  {
    title: "Security Engineer",
    description: "Protect company systems and data through security audits, tooling, and incident response.",
    requiredSkills: ["Network Security", "Penetration Testing", "Security Auditing", "SIEM", "Cryptography"],
    timelineMonths: 18,
  },
];

const IN_DEMAND_SKILLS = [
  { skillName: "AI/ML Engineering", category: "Engineering", demandScore: 98, growthRate: 45, avgSalaryImpact: 35 },
  { skillName: "Kubernetes", category: "DevOps", demandScore: 91, growthRate: 32, avgSalaryImpact: 22 },
  { skillName: "Rust", category: "Programming Languages", demandScore: 78, growthRate: 55, avgSalaryImpact: 28 },
  { skillName: "TypeScript", category: "Programming Languages", demandScore: 95, growthRate: 28, avgSalaryImpact: 18 },
  { skillName: "AWS", category: "Cloud", demandScore: 92, growthRate: 20, avgSalaryImpact: 20 },
  { skillName: "System Design", category: "Architecture", demandScore: 88, growthRate: 15, avgSalaryImpact: 30 },
  { skillName: "Python", category: "Programming Languages", demandScore: 94, growthRate: 22, avgSalaryImpact: 15 },
  { skillName: "React", category: "Frontend", demandScore: 89, growthRate: 18, avgSalaryImpact: 14 },
  { skillName: "Data Analysis", category: "Data", demandScore: 85, growthRate: 25, avgSalaryImpact: 20 },
  { skillName: "GraphQL", category: "Backend", demandScore: 72, growthRate: 20, avgSalaryImpact: 12 },
  { skillName: "Terraform", category: "DevOps", demandScore: 80, growthRate: 35, avgSalaryImpact: 18 },
  { skillName: "Observability", category: "DevOps", demandScore: 75, growthRate: 30, avgSalaryImpact: 15 },
  { skillName: "Leadership", category: "Soft Skills", demandScore: 86, growthRate: 10, avgSalaryImpact: 25 },
  { skillName: "Product Strategy", category: "Product", demandScore: 80, growthRate: 18, avgSalaryImpact: 22 },
  { skillName: "Security Engineering", category: "Security", demandScore: 87, growthRate: 28, avgSalaryImpact: 25 },
];

function buildSkillVector(skills: EmployeeSkill[]): SkillVector {
  const vector: SkillVector = {};
  for (const s of skills) {
    vector[s.skillName.toLowerCase()] = s.proficiency / 5;
  }
  return vector;
}

function cosineSimilarity(a: SkillVector, b: SkillVector): number {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of keys) {
    const va = a[k] ?? 0;
    const vb = b[k] ?? 0;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function computeCareerPathRecommendations(skills: EmployeeSkill[]) {
  const employeeVector = buildSkillVector(skills);

  return CAREER_PATHS.map((path) => {
    const pathVector: SkillVector = {};
    for (const s of path.requiredSkills) {
      pathVector[s.toLowerCase()] = 1;
    }
    const similarity = cosineSimilarity(employeeVector, pathVector);
    const matchScore = Math.round(similarity * 100);
    const missingSkills = path.requiredSkills.filter(
      (s) => !employeeVector[s.toLowerCase()]
    );
    return {
      ...path,
      matchScore: Math.max(matchScore, 5),
      requiredSkills: path.requiredSkills,
    };
  }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);
}

export function computeSkillGaps(
  skills: EmployeeSkill[],
  targetRole?: string
) {
  const employeeSkillNames = new Set(skills.map((s) => s.skillName.toLowerCase()));

  const gaps = IN_DEMAND_SKILLS.filter(
    (ds) => !employeeSkillNames.has(ds.skillName.toLowerCase())
  ).slice(0, 8).map((ds, i) => {
    const importance: "low" | "medium" | "high" | "critical" =
      i < 2 ? "critical" : i < 4 ? "high" : i < 6 ? "medium" : "low";
    const existingSkill = skills.find(
      (s) => s.skillName.toLowerCase() === ds.skillName.toLowerCase()
    );
    return {
      skillName: ds.skillName,
      category: ds.category,
      currentLevel: existingSkill?.proficiency ?? null,
      requiredLevel: 3,
      importance,
    };
  });

  return gaps;
}

export function getMarketTrends() {
  return IN_DEMAND_SKILLS.map((s, i) => ({
    ...s,
    rank: i + 1,
  }));
}

export function computeMarketComparison(skills: EmployeeSkill[]) {
  const employeeSkillNames = new Map(skills.map((s) => [s.skillName.toLowerCase(), s]));

  const employeeSkillsMarket = skills.map((s) => {
    const marketSkill = IN_DEMAND_SKILLS.find(
      (ms) => ms.skillName.toLowerCase() === s.skillName.toLowerCase()
    );
    return {
      skillName: s.skillName,
      proficiency: s.proficiency,
      marketDemand: marketSkill?.demandScore ?? 30,
      isInDemand: !!marketSkill,
    };
  });

  const inDemandMissing = IN_DEMAND_SKILLS.filter(
    (ds) => !employeeSkillNames.has(ds.skillName.toLowerCase())
  ).slice(0, 6).map((s, i) => ({ ...s, rank: i + 1 }));

  const inDemandHeld = IN_DEMAND_SKILLS.filter(
    (ds) => employeeSkillNames.has(ds.skillName.toLowerCase())
  );

  const marketFitScore = Math.round(
    (inDemandHeld.length / Math.max(IN_DEMAND_SKILLS.length, 1)) * 100
  );

  return {
    employeeSkills: employeeSkillsMarket,
    inDemandMissing,
    marketFitScore,
  };
}
