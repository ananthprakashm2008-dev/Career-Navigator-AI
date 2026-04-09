import { db, usersTable, employeesTable, employeeSkillsTable, performanceReviewsTable, coursesTable, jobOpportunitiesTable } from "@workspace/db";

async function hashPassword(password: string): Promise<string> {
  const crypto = await import("crypto");
  return crypto.createHash("sha256").update(password + "career_salt_2024").digest("hex");
}

async function seed() {
  console.log("Seeding database...");

  const adminHash = await hashPassword("admin123");
  const hrHash = await hashPassword("hr123");
  const empHash = await hashPassword("emp123");

  // Seed users
  const [admin] = await db.insert(usersTable).values({
    email: "admin@techcorp.com",
    passwordHash: adminHash,
    name: "Alex Chen",
    role: "admin",
  }).onConflictDoNothing().returning();

  const [hrUser] = await db.insert(usersTable).values({
    email: "hr@techcorp.com",
    passwordHash: hrHash,
    name: "Sarah Johnson",
    role: "hr",
  }).onConflictDoNothing().returning();

  const [emp1User] = await db.insert(usersTable).values({
    email: "alice@techcorp.com",
    passwordHash: empHash,
    name: "Alice Rodriguez",
    role: "employee",
  }).onConflictDoNothing().returning();

  const [emp2User] = await db.insert(usersTable).values({
    email: "bob@techcorp.com",
    passwordHash: empHash,
    name: "Bob Kim",
    role: "employee",
  }).onConflictDoNothing().returning();

  const [emp3User] = await db.insert(usersTable).values({
    email: "carol@techcorp.com",
    passwordHash: empHash,
    name: "Carol Thompson",
    role: "employee",
  }).onConflictDoNothing().returning();

  const [emp4User] = await db.insert(usersTable).values({
    email: "david@techcorp.com",
    passwordHash: empHash,
    name: "David Patel",
    role: "employee",
  }).onConflictDoNothing().returning();

  const [emp5User] = await db.insert(usersTable).values({
    email: "emma@techcorp.com",
    passwordHash: empHash,
    name: "Emma Wilson",
    role: "employee",
  }).onConflictDoNothing().returning();

  if (!admin && !hrUser && !emp1User) {
    console.log("Users already seeded, skipping...");
    return;
  }

  // Seed employees
  const adminEmp = await db.insert(employeesTable).values({
    userId: admin?.id,
    name: "Alex Chen",
    email: "admin@techcorp.com",
    department: "Engineering",
    position: "VP of Engineering",
    level: "director",
    yearsOfExperience: 15,
    careerGoals: "Scale engineering org to 100+ engineers and drive product innovation",
  }).onConflictDoNothing().returning();

  const hrEmp = await db.insert(employeesTable).values({
    userId: hrUser?.id,
    name: "Sarah Johnson",
    email: "hr@techcorp.com",
    department: "Human Resources",
    position: "HR Manager",
    level: "senior",
    yearsOfExperience: 8,
    careerGoals: "Build a world-class talent development program",
  }).onConflictDoNothing().returning();

  const emp1 = await db.insert(employeesTable).values({
    userId: emp1User?.id,
    name: "Alice Rodriguez",
    email: "alice@techcorp.com",
    department: "Engineering",
    position: "Software Engineer",
    level: "mid",
    yearsOfExperience: 4,
    careerGoals: "Become a senior engineer and specialize in distributed systems",
  }).onConflictDoNothing().returning();

  const emp2 = await db.insert(employeesTable).values({
    userId: emp2User?.id,
    name: "Bob Kim",
    email: "bob@techcorp.com",
    department: "Product",
    position: "Product Manager",
    level: "mid",
    yearsOfExperience: 5,
    careerGoals: "Move into senior PM role and lead a flagship product",
  }).onConflictDoNothing().returning();

  const emp3 = await db.insert(employeesTable).values({
    userId: emp3User?.id,
    name: "Carol Thompson",
    email: "carol@techcorp.com",
    department: "Data Science",
    position: "Data Analyst",
    level: "junior",
    yearsOfExperience: 2,
    careerGoals: "Transition to ML Engineer role within 18 months",
  }).onConflictDoNothing().returning();

  const emp4 = await db.insert(employeesTable).values({
    userId: emp4User?.id,
    name: "David Patel",
    email: "david@techcorp.com",
    department: "Engineering",
    position: "DevOps Engineer",
    level: "senior",
    yearsOfExperience: 7,
    careerGoals: "Build a world-class platform engineering team",
  }).onConflictDoNothing().returning();

  const emp5 = await db.insert(employeesTable).values({
    userId: emp5User?.id,
    name: "Emma Wilson",
    email: "emma@techcorp.com",
    department: "Design",
    position: "UX Designer",
    level: "mid",
    yearsOfExperience: 3,
    careerGoals: "Grow into product design lead role",
  }).onConflictDoNothing().returning();

  // Seed skills for each employee
  if (emp1[0]) {
    await db.insert(employeeSkillsTable).values([
      { employeeId: emp1[0].id, skillName: "TypeScript", category: "Programming Languages", proficiency: 4, yearsUsed: 3 },
      { employeeId: emp1[0].id, skillName: "React", category: "Frontend", proficiency: 4, yearsUsed: 3 },
      { employeeId: emp1[0].id, skillName: "Node.js", category: "Backend", proficiency: 3, yearsUsed: 2 },
      { employeeId: emp1[0].id, skillName: "PostgreSQL", category: "Database", proficiency: 3, yearsUsed: 2 },
      { employeeId: emp1[0].id, skillName: "Git", category: "Tools", proficiency: 5, yearsUsed: 4 },
      { employeeId: emp1[0].id, skillName: "Docker", category: "DevOps", proficiency: 2, yearsUsed: 1 },
    ]).onConflictDoNothing();
  }

  if (emp2[0]) {
    await db.insert(employeeSkillsTable).values([
      { employeeId: emp2[0].id, skillName: "Product Strategy", category: "Product", proficiency: 4, yearsUsed: 4 },
      { employeeId: emp2[0].id, skillName: "Data Analysis", category: "Data", proficiency: 3, yearsUsed: 3 },
      { employeeId: emp2[0].id, skillName: "User Research", category: "Product", proficiency: 4, yearsUsed: 4 },
      { employeeId: emp2[0].id, skillName: "Stakeholder Communication", category: "Soft Skills", proficiency: 5, yearsUsed: 5 },
      { employeeId: emp2[0].id, skillName: "SQL", category: "Database", proficiency: 2, yearsUsed: 1 },
    ]).onConflictDoNothing();
  }

  if (emp3[0]) {
    await db.insert(employeeSkillsTable).values([
      { employeeId: emp3[0].id, skillName: "Python", category: "Programming Languages", proficiency: 3, yearsUsed: 2 },
      { employeeId: emp3[0].id, skillName: "SQL", category: "Database", proficiency: 4, yearsUsed: 2 },
      { employeeId: emp3[0].id, skillName: "Tableau", category: "Data Visualization", proficiency: 3, yearsUsed: 1 },
      { employeeId: emp3[0].id, skillName: "Statistics", category: "Data", proficiency: 3, yearsUsed: 2 },
      { employeeId: emp3[0].id, skillName: "Excel", category: "Tools", proficiency: 4, yearsUsed: 2 },
    ]).onConflictDoNothing();
  }

  if (emp4[0]) {
    await db.insert(employeeSkillsTable).values([
      { employeeId: emp4[0].id, skillName: "Kubernetes", category: "DevOps", proficiency: 5, yearsUsed: 4 },
      { employeeId: emp4[0].id, skillName: "AWS", category: "Cloud", proficiency: 4, yearsUsed: 5 },
      { employeeId: emp4[0].id, skillName: "Terraform", category: "DevOps", proficiency: 4, yearsUsed: 3 },
      { employeeId: emp4[0].id, skillName: "Linux", category: "Systems", proficiency: 5, yearsUsed: 7 },
      { employeeId: emp4[0].id, skillName: "CI/CD", category: "DevOps", proficiency: 4, yearsUsed: 4 },
      { employeeId: emp4[0].id, skillName: "Python", category: "Programming Languages", proficiency: 3, yearsUsed: 3 },
      { employeeId: emp4[0].id, skillName: "Observability", category: "DevOps", proficiency: 3, yearsUsed: 2 },
    ]).onConflictDoNothing();
  }

  if (emp5[0]) {
    await db.insert(employeeSkillsTable).values([
      { employeeId: emp5[0].id, skillName: "Figma", category: "Design Tools", proficiency: 5, yearsUsed: 3 },
      { employeeId: emp5[0].id, skillName: "User Research", category: "Product", proficiency: 4, yearsUsed: 3 },
      { employeeId: emp5[0].id, skillName: "Prototyping", category: "Design", proficiency: 4, yearsUsed: 2 },
      { employeeId: emp5[0].id, skillName: "Design Systems", category: "Design", proficiency: 3, yearsUsed: 2 },
      { employeeId: emp5[0].id, skillName: "CSS", category: "Frontend", proficiency: 3, yearsUsed: 3 },
    ]).onConflictDoNothing();
  }

  if (adminEmp[0]) {
    await db.insert(employeeSkillsTable).values([
      { employeeId: adminEmp[0].id, skillName: "Leadership", category: "Soft Skills", proficiency: 5, yearsUsed: 10 },
      { employeeId: adminEmp[0].id, skillName: "System Design", category: "Architecture", proficiency: 5, yearsUsed: 12 },
      { employeeId: adminEmp[0].id, skillName: "TypeScript", category: "Programming Languages", proficiency: 4, yearsUsed: 8 },
      { employeeId: adminEmp[0].id, skillName: "AWS", category: "Cloud", proficiency: 5, yearsUsed: 10 },
    ]).onConflictDoNothing();
  }

  if (hrEmp[0]) {
    await db.insert(employeeSkillsTable).values([
      { employeeId: hrEmp[0].id, skillName: "Hiring", category: "HR", proficiency: 5, yearsUsed: 7 },
      { employeeId: hrEmp[0].id, skillName: "Performance Reviews", category: "HR", proficiency: 4, yearsUsed: 6 },
      { employeeId: hrEmp[0].id, skillName: "Stakeholder Communication", category: "Soft Skills", proficiency: 5, yearsUsed: 8 },
      { employeeId: hrEmp[0].id, skillName: "Leadership", category: "Soft Skills", proficiency: 4, yearsUsed: 5 },
    ]).onConflictDoNothing();
  }

  // Seed performance reviews
  const empIds = [emp1[0]?.id, emp2[0]?.id, emp3[0]?.id, emp4[0]?.id, emp5[0]?.id].filter(Boolean) as number[];

  const reviewData = [
    { score: 4.2, tech: 4.5, comm: 4.0, lead: 3.5, comment: "Strong technical contributions this quarter.", reviewer: "Alex Chen" },
    { score: 3.8, tech: 3.5, comm: 4.2, lead: 3.8, comment: "Great stakeholder management and product thinking.", reviewer: "Sarah Johnson" },
    { score: 3.5, tech: 3.8, comm: 3.2, lead: 3.0, comment: "Solid analytical skills, needs more initiative.", reviewer: "Alex Chen" },
    { score: 4.5, tech: 4.8, comm: 4.2, lead: 4.0, comment: "Exceptional infrastructure work, promoted CI/CD maturity.", reviewer: "Alex Chen" },
    { score: 4.0, tech: 3.8, comm: 4.5, lead: 3.5, comment: "Excellent design quality, collaborative approach.", reviewer: "Sarah Johnson" },
  ];

  for (let i = 0; i < empIds.length; i++) {
    const d = reviewData[i];
    const reviewDate = new Date();
    reviewDate.setMonth(reviewDate.getMonth() - (i % 3 + 1));
    await db.insert(performanceReviewsTable).values({
      employeeId: empIds[i],
      reviewDate,
      overallScore: d.score,
      technicalScore: d.tech,
      communicationScore: d.comm,
      leadershipScore: d.lead,
      comments: d.comment,
      reviewer: d.reviewer,
    }).onConflictDoNothing();
  }

  // Seed courses
  await db.insert(coursesTable).values([
    {
      title: "Machine Learning Fundamentals",
      provider: "Coursera",
      category: "AI/ML",
      description: "Comprehensive introduction to ML algorithms, model training, and deployment.",
      duration: "8 weeks",
      difficulty: "intermediate",
      skills: ["Python", "Machine Learning", "Statistics", "Data Analysis"],
      rating: 4.8,
      url: "https://coursera.org",
      isFree: false,
    },
    {
      title: "Kubernetes for Developers",
      provider: "Linux Foundation",
      category: "DevOps",
      description: "Master container orchestration with Kubernetes from fundamentals to production.",
      duration: "6 weeks",
      difficulty: "intermediate",
      skills: ["Kubernetes", "Docker", "DevOps", "CI/CD"],
      rating: 4.7,
      url: "https://training.linuxfoundation.org",
      isFree: false,
    },
    {
      title: "AWS Solutions Architect",
      provider: "AWS Training",
      category: "Cloud",
      description: "Design and implement scalable, reliable cloud architecture on AWS.",
      duration: "10 weeks",
      difficulty: "advanced",
      skills: ["AWS", "Cloud Architecture", "System Design"],
      rating: 4.9,
      url: "https://aws.amazon.com/training",
      isFree: false,
    },
    {
      title: "TypeScript Deep Dive",
      provider: "Udemy",
      category: "Programming",
      description: "Master TypeScript from basics to advanced generics and type-level programming.",
      duration: "4 weeks",
      difficulty: "intermediate",
      skills: ["TypeScript", "JavaScript", "Node.js"],
      rating: 4.6,
      url: "https://udemy.com",
      isFree: false,
    },
    {
      title: "System Design Interview",
      provider: "Educative",
      category: "Architecture",
      description: "Design large-scale distributed systems with proven patterns and approaches.",
      duration: "6 weeks",
      difficulty: "advanced",
      skills: ["System Design", "Architecture Patterns", "Technical Leadership"],
      rating: 4.8,
      url: "https://educative.io",
      isFree: false,
    },
    {
      title: "Product Management Fundamentals",
      provider: "Product School",
      category: "Product",
      description: "Build products users love — from discovery to launch to iteration.",
      duration: "8 weeks",
      difficulty: "beginner",
      skills: ["Product Strategy", "Roadmap Planning", "User Research", "Stakeholder Communication"],
      rating: 4.5,
      url: "https://productschool.com",
      isFree: false,
    },
    {
      title: "Data Analysis with Python",
      provider: "DataCamp",
      category: "Data",
      description: "Learn pandas, numpy, and visualization to extract insights from data.",
      duration: "5 weeks",
      difficulty: "beginner",
      skills: ["Python", "Data Analysis", "Data Visualization", "Statistics"],
      rating: 4.6,
      url: "https://datacamp.com",
      isFree: false,
    },
    {
      title: "Security Engineering Essentials",
      provider: "SANS Institute",
      category: "Security",
      description: "Core security concepts, threat modeling, and defensive engineering practices.",
      duration: "8 weeks",
      difficulty: "intermediate",
      skills: ["Security Engineering", "Network Security", "Penetration Testing"],
      rating: 4.7,
      url: "https://sans.org",
      isFree: false,
    },
    {
      title: "Leadership and Management",
      provider: "LinkedIn Learning",
      category: "Leadership",
      description: "Develop leadership skills to motivate teams and drive organizational outcomes.",
      duration: "3 weeks",
      difficulty: "beginner",
      skills: ["Leadership", "Mentoring", "Performance Reviews", "Communication"],
      rating: 4.4,
      url: "https://linkedin.com/learning",
      isFree: true,
    },
    {
      title: "Terraform Infrastructure as Code",
      provider: "HashiCorp",
      category: "DevOps",
      description: "Automate infrastructure provisioning using Terraform best practices.",
      duration: "4 weeks",
      difficulty: "intermediate",
      skills: ["Terraform", "AWS", "DevOps", "CI/CD"],
      rating: 4.7,
      url: "https://developer.hashicorp.com",
      isFree: true,
    },
  ]).onConflictDoNothing();

  // Seed job opportunities
  const twoMonthsFromNow = new Date();
  twoMonthsFromNow.setMonth(twoMonthsFromNow.getMonth() + 2);

  await db.insert(jobOpportunitiesTable).values([
    {
      title: "Senior Software Engineer",
      department: "Engineering",
      level: "senior",
      description: "Join our core platform team to build scalable distributed systems serving millions of users.",
      requiredSkills: ["TypeScript", "System Design", "Node.js", "PostgreSQL"],
      preferredSkills: ["Kubernetes", "AWS", "GraphQL"],
      isActive: true,
      closingDate: twoMonthsFromNow,
    },
    {
      title: "Staff Machine Learning Engineer",
      department: "Data Science",
      level: "lead",
      description: "Drive AI/ML strategy and build production-grade ML pipelines.",
      requiredSkills: ["Python", "Machine Learning", "System Design", "AWS"],
      preferredSkills: ["Rust", "Kubernetes", "Statistics"],
      isActive: true,
      closingDate: twoMonthsFromNow,
    },
    {
      title: "DevOps / Platform Engineer",
      department: "Engineering",
      level: "senior",
      description: "Build and scale our cloud infrastructure and developer experience tooling.",
      requiredSkills: ["Kubernetes", "AWS", "Terraform", "CI/CD"],
      preferredSkills: ["Rust", "Observability", "Linux"],
      isActive: true,
      closingDate: twoMonthsFromNow,
    },
    {
      title: "Senior Product Manager",
      department: "Product",
      level: "senior",
      description: "Own a key product area and work with cross-functional teams to deliver value.",
      requiredSkills: ["Product Strategy", "Data Analysis", "Stakeholder Communication", "Roadmap Planning"],
      preferredSkills: ["SQL", "User Research", "Product Analytics"],
      isActive: true,
      closingDate: twoMonthsFromNow,
    },
    {
      title: "Security Engineer",
      department: "Engineering",
      level: "mid",
      description: "Protect company systems and data, lead security audits and incident response.",
      requiredSkills: ["Security Engineering", "Network Security", "Linux"],
      preferredSkills: ["Penetration Testing", "AWS", "Python"],
      isActive: true,
      closingDate: twoMonthsFromNow,
    },
    {
      title: "Data Scientist",
      department: "Data Science",
      level: "mid",
      description: "Build models and dashboards that drive key business decisions.",
      requiredSkills: ["Python", "Machine Learning", "Statistics", "SQL"],
      preferredSkills: ["Data Visualization", "AWS", "Tableau"],
      isActive: true,
      closingDate: twoMonthsFromNow,
    },
  ]).onConflictDoNothing();

  console.log("Seeding complete!");
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
