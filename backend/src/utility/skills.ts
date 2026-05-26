import type { ResumeSummary } from '../types/resume.js';

export type SkillLibrary = Record<string, string[]>;
export type SkillStrength = 'strong' | 'partial' | 'weak';
export type SkillPriority = 'required' | 'preferred';

export interface MatchingKeyword {
  keyword: string;
  strength: SkillStrength;
}

export interface MissingKeyword {
  keyword: string;
  priority: SkillPriority;
}

export const SKILLS_LIBRARY = {
  // --- AI & MACHINE LEARNING ---
  'machine learning': [
    'ml',
    'machine learning',
    'supervised learning',
    'unsupervised learning',
    'reinforcement learning',
  ],
  'artificial intelligence': ['ai', 'artificial intelligence', 'genai', 'generative ai'],
  'deep learning': ['dl', 'deep learning', 'neural networks', 'cnn', 'rnn', 'lstm', 'gan'],
  nlp: [
    'nlp',
    'natural language processing',
    'llm',
    'large language models',
    'gpt',
    'bert',
    'transformers',
    'langchain',
    'llamaindex',
  ],
  'computer vision': ['cv', 'computer vision', 'opencv', 'image recognition', 'object detection'],
  'data science': [
    'data science',
    'pandas',
    'numpy',
    'scikit-learn',
    'sklearn',
    'matplotlib',
    'seaborn',
    'jupyter',
    'data analysis',
    'data visualization',
    'tableau',
    'power bi',
    'excel',
  ],
  mlops: ['mlops', 'kubeflow', 'mlflow', 'sagemaker', 'vertex ai'],
  pytorch: ['pytorch', 'torch'],
  tensorflow: ['tensorflow', 'tf', 'keras'],

  // --- PROGRAMMING LANGUAGES ---
  javascript: [
    'javascript',
    'js',
    'ecmascript',
    'es6',
    'es2015',
    'es2016',
    'es2017',
    'es2018',
    'es2019',
    'es2020',
  ],
  typescript: ['typescript', 'ts'],
  python: ['python', 'py'],
  java: ['java', 'jvm'],
  csharp: ['c#', 'csharp'],
  cpp: ['c++', 'cpp', 'cplusplus'],
  c: ['c programming', 'c language'],
  golang: ['go', 'golang'],
  rust: ['rust', 'rustlang'],
  ruby: ['ruby'],
  php: ['php'],
  swift: ['swift'],
  kotlin: ['kotlin'],
  scala: ['scala'],
  r: ['r programming', 'r language'],
  dart: ['dart'],
  elixir: ['elixir', 'phoenix'],
  haskell: ['haskell'],
  matlab: ['matlab'],

  // --- FRONTEND DEVELOPMENT ---
  react: ['react', 'reactjs', 'react.js', 'preact'],
  nextjs: ['nextjs', 'next.js', 'next js'],
  vue: ['vue', 'vuejs', 'vue.js', 'nuxt', 'nuxtjs', 'nuxt.js'],
  angular: [
    'angular',
    'angularjs',
    'angular.js',
    'angular 2',
    'angular 14',
    'angular 15',
    'angular 16',
    'angular 17',
  ],
  svelte: ['svelte', 'sveltekit'],
  html: ['html', 'html5', 'html/css'],
  css: ['css', 'css3', 'scss', 'sass', 'less', 'stylus'],
  tailwindcss: ['tailwind', 'tailwindcss', 'tailwind css'],
  bootstrap: ['bootstrap', 'bootstrap 4', 'bootstrap 5'],
  materialui: ['material ui', 'mui', 'material design', '@mui'],
  shadcn: ['shadcn', 'shadcn ui', 'shadcn/ui'],
  framermotion: ['framer motion', 'framer-motion'],
  redux: ['redux', 'redux toolkit', 'rtk', 'zustand', 'recoil', 'jotai', 'mobx'],
  reactquery: ['react query', 'tanstack query', 'tanstack', 'react-query', '@tanstack/react-query'],
  webpack: ['webpack', 'vite', 'rollup', 'parcel', 'esbuild', 'turbopack'],
  ui_ux: [
    'ui/ux',
    'user interface',
    'user experience',
    'figma',
    'adobe xd',
    'sketch',
    'zeplin',
    'invision',
  ],
  web_performance: ['lighthouse', 'web vitals', 'optimization', 'pwa', 'seo'],
  storybook: ['storybook', 'chromatic'],

  // --- BACKEND DEVELOPMENT ---
  nodejs: ['node', 'nodejs', 'node.js'],
  express: ['express', 'expressjs', 'express.js', 'express js'],
  nestjs: ['nestjs', 'nest.js', 'nest js'],
  django: ['django', 'django rest framework', 'drf'],
  flask: ['flask'],
  fastapi: ['fastapi', 'fast api'],
  spring: ['spring', 'springboot', 'spring boot', 'spring framework', 'hibernate'],
  dotnet: ['.net', 'dotnet', 'asp.net', 'asp.net core', 'entity framework', '.net core'],
  laravel: ['laravel'],
  rails: ['rails', 'ruby on rails', 'ror'],
  graphql: ['graphql', 'apollo', 'apollo server', 'apollo client'],
  rest: ['rest', 'restful', 'rest api', 'apis', 'api development', 'web services'],
  grpc: ['grpc', 'protocol buffers', 'protobuf'],
  websockets: ['websockets', 'socket.io', 'ws', 'real-time', 'realtime'],

  // --- DATABASES ---
  postgresql: ['postgresql', 'postgres', 'pg', 'neon', 'supabase'],
  mysql: ['mysql', 'mariadb'],
  sqlite: ['sqlite'],
  oracle: ['oracle', 'oracle db', 'pl/sql'],
  mssql: ['mssql', 'sql server', 'microsoft sql server', 't-sql'],
  sql: ['sql', 'database design', 'query optimization', 'stored procedures', 'triggers'],
  mongodb: ['mongodb', 'mongo', 'mongoose'],
  redis: ['redis', 'redis cache', 'upstash'],
  cassandra: ['cassandra', 'apache cassandra'],
  dynamodb: ['dynamodb', 'amazon dynamodb'],
  elasticsearch: ['elasticsearch', 'elastic', 'kibana', 'logstash'],
  firebase: ['firebase', 'firestore', 'realtime database'],
  prisma: ['prisma', 'prisma orm'],
  orm: ['orm', 'sequelize', 'typeorm', 'drizzle', 'knex'],

  // --- DEVOPS & CLOUD ---
  aws: [
    'aws',
    'amazon web services',
    'ec2',
    's3',
    'lambda',
    'rds',
    'iam',
    'cloudfront',
    'eks',
    'ecs',
    'route53',
    'cloudwatch',
  ],
  azure: ['azure', 'microsoft azure', 'azure devops', 'azure functions', 'azure blob'],
  gcp: [
    'gcp',
    'google cloud',
    'google cloud platform',
    'bigquery',
    'app engine',
    'cloud run',
    'cloud functions',
  ],
  docker: ['docker', 'docker-compose', 'containerization', 'dockerfile'],
  kubernetes: ['k8s', 'kubernetes', 'helm', 'kubectl'],
  cicd: [
    'ci/cd',
    'cicd',
    'jenkins',
    'github actions',
    'gitlab ci',
    'circleci',
    'travis ci',
    'bitbucket pipelines',
    'argocd',
  ],
  iac: ['terraform', 'cloudformation', 'ansible', 'pulumi', 'chef', 'puppet'],
  linux: [
    'linux',
    'ubuntu',
    'debian',
    'centos',
    'redhat',
    'bash',
    'shell',
    'shell scripting',
    'unix',
  ],
  monitoring: [
    'prometheus',
    'grafana',
    'elk',
    'datadog',
    'new relic',
    'sentry',
    'splunk',
    'cloudwatch',
  ],
  nginx: ['nginx', 'apache', 'load balancing', 'reverse proxy'],
  vercel: ['vercel', 'netlify', 'heroku', 'render', 'railway'],

  // --- SECURITY ---
  cyber_security: ['cyber security', 'cybersecurity', 'infosec', 'information security'],
  penetration_testing: [
    'penetration testing',
    'pentesting',
    'ethical hacking',
    'metasploit',
    'kali linux',
    'burp suite',
  ],
  application_security: ['appsec', 'owasp', 'sast', 'dast', 'vulnerability assessment'],
  network_security: ['firewall', 'vpn', 'ids', 'ips', 'wireshark', 'network security'],
  cryptography: ['cryptography', 'encryption', 'ssl', 'tls', 'pki', 'aes', 'rsa'],
  auth: [
    'oauth',
    'oauth2',
    'jwt',
    'json web token',
    'saml',
    'okta',
    'auth0',
    'authentication',
    'authorization',
    'rbac',
    'sso',
  ],
  soc: ['soc', 'siem', 'incident response', 'forensics'],

  // --- MOBILE DEVELOPMENT ---
  reactnative: ['react native', 'react-native'],
  flutter: ['flutter'],
  ios: ['ios', 'swift', 'swiftui', 'xcode', 'objective-c'],
  android: ['android', 'kotlin', 'java android', 'android studio'],
  expo: ['expo', 'expo go'],

  // --- GAME DEVELOPMENT ---
  unity: ['unity', 'unity3d'],
  unreal_engine: ['unreal', 'unreal engine', 'ue4', 'ue5'],
  game_design: ['game design', 'level design', 'shaders', 'opengl', 'vulkan', 'directx'],
  godot: ['godot', 'gdscript'],

  // --- GENERAL ENGINEERING ---
  agile: ['agile', 'scrum', 'kanban', 'jira', 'confluence', 'sprint', 'standup'],
  git: ['git', 'github', 'gitlab', 'bitbucket', 'version control', 'source control'],
  testing: [
    'testing',
    'unit testing',
    'jest',
    'cypress',
    'selenium',
    'tdd',
    'bdd',
    'qa',
    'mocha',
    'chai',
    'vitest',
    'playwright',
    'supertest',
  ],
  architecture: [
    'microservices',
    'serverless',
    'monolith',
    'system design',
    'soa',
    'event-driven',
    'distributed systems',
    'design patterns',
  ],
  project_management: ['project management', 'pmp', 'product management', 'sdlc', 'product owner'],
  soft_skills: [
    'leadership',
    'mentorship',
    'communication',
    'problem solving',
    'collaboration',
    'teamwork',
    'critical thinking',
  ],
  data_structures: ['data structures', 'algorithms', 'dsa', 'leetcode', 'competitive programming'],
  blockchain: ['blockchain', 'solidity', 'web3', 'ethereum', 'smart contracts', 'nft', 'defi'],
};

export const normalizeJobDescription = (jobDescription: string): string =>
  jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9 #.+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const extractSkills = (text: string, library: SkillLibrary): string[] => {
  if (!text) return [];
  const normalizedText = text.toLowerCase();
  const foundSkills = new Set<string>();

  for (const [standardName, variations] of Object.entries(library)) {
    for (const variation of variations) {
      const escapedVariation = variation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      const regex = new RegExp(
        `(?:^|[^a-zA-Z0-9+#/.])(${escapedVariation})(?=[^a-zA-Z0-9+#/.]|$)`,
        'gi',
      );

      if (regex.test(normalizedText)) {
        foundSkills.add(standardName);
        break;
      }
    }
  }

  return Array.from(foundSkills);
};

export const getResumeSkills = (resumeSummary: ResumeSummary): string[] => {
  if (!resumeSummary || typeof resumeSummary !== 'object') return [];

  const skills = [
    ...(resumeSummary.skills || []),
    ...(resumeSummary.projects?.flatMap((p) => p.tech) || []),
    ...(resumeSummary.experience?.flatMap((e) => e.tech) || []),
  ]
    .map((s) => String(s).toLowerCase().trim())
    .filter(Boolean);

  return Array.from(new Set(skills));
};

export const jaccardSimilarity = (
  resumeSummary: ResumeSummary,
  jdText: string,
): {
  matchingKeywords: string[];
  missingKeywords: string[];
  jaccardScore: number;
  coverageScore: number;
} => {
  const rawResumeSkills = getResumeSkills(resumeSummary);

  const resumeSkills = new Set(
    rawResumeSkills.flatMap((skill) => {
      const extracted = extractSkills(skill, SKILLS_LIBRARY);
      return extracted.length ? extracted : [skill];
    }),
  );

  const jdSkills = new Set(extractSkills(normalizeJobDescription(jdText), SKILLS_LIBRARY));

  const matchingKeywords = [...resumeSkills].filter((s) => jdSkills.has(s));
  const missingKeywords = [...jdSkills].filter((s) => !resumeSkills.has(s));

  const unionSize = new Set([...resumeSkills, ...jdSkills]).size;
  const jaccardScore = unionSize === 0 ? 0 : matchingKeywords.length / unionSize;
  const coverageScore = jdSkills.size === 0 ? 0 : matchingKeywords.length / jdSkills.size;

  return {
    matchingKeywords,
    missingKeywords,
    jaccardScore: parseFloat(jaccardScore.toFixed(2)),
    coverageScore: parseFloat(coverageScore.toFixed(2)),
  };
};

export const calculateOverallMatch = (
  matchingKeywords: MatchingKeyword[],
  missingKeywords: MissingKeyword[],
): number => {
  const BASE_SCORE = 5;
  const MAX_SCORE = 10;
  const MIN_SCORE = 1;

  const MATCH_WEIGHTS = {
    strong: 1.0,
    partial: 0.6,
    weak: 0.3,
  };

  const PENALTY_WEIGHTS = {
    required: 1.0,
    preferred: 0.5,
  };

  const rawMatchScore = matchingKeywords.reduce(
    (sum, k) => sum + (MATCH_WEIGHTS[k.strength] ?? 0),
    0,
  );
  const matchScore =
    matchingKeywords.length > 0 ? (rawMatchScore / matchingKeywords.length) * 5 : 0;

  const rawPenalty = missingKeywords.reduce(
    (sum, k) => sum + (PENALTY_WEIGHTS[k.priority] ?? 0),
    0,
  );
  const penalty = missingKeywords.length > 0 ? (rawPenalty / missingKeywords.length) * 4 : 0;

  const score = BASE_SCORE + matchScore - penalty;

  return Math.min(MAX_SCORE, Math.max(MIN_SCORE, Math.round(score)));
};
