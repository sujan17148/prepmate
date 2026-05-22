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
  ],
  mlops: ['mlops', 'kubeflow', 'mlflow', 'sagemaker', 'vertex ai'],
  pytorch: ['pytorch', 'torch'],
  tensorflow: ['tensorflow', 'tf', 'keras'],

  // --- FRONTEND DEVELOPMENT ---
  javascript: ['javascript', 'js', 'ecmascript', 'es6'],
  typescript: ['typescript', 'ts'],
  react: ['react', 'reactjs', 'react.js', 'preact'],
  nextjs: ['nextjs', 'next.js'],
  vue: ['vue', 'vuejs', 'vue.js', 'nuxt', 'nuxtjs'],
  angular: ['angular', 'angularjs'],
  svelte: ['svelte', 'sveltekit'],
  html: ['html', 'html5'],
  css: ['css', 'css3', 'scss', 'sass', 'less'],
  tailwindcss: ['tailwind', 'tailwindcss', 'tailwind css'],
  ui_ux: ['ui/ux', 'user interface', 'user experience', 'figma', 'adobe xd', 'sketch'],
  web_performance: ['lighthouse', 'web vitals', 'optimization', 'pwa'],

  // --- BACKEND DEVELOPMENT ---
  nodejs: ['node', 'nodejs', 'node.js'],
  python: ['python', 'py', 'django', 'flask', 'fastapi'],
  java: ['java', 'spring', 'springboot', 'spring boot', 'hibernate'],
  csharp: ['c#', 'csharp', '.net', 'dotnet', 'asp.net', 'entity framework'],
  golang: ['go', 'golang'],
  rust: ['rust', 'rustlang'],
  php: ['php', 'laravel', 'symfony', 'wordpress'],
  ruby: ['ruby', 'rails', 'ruby on rails'],
  sql: ['sql', 'postgresql', 'postgres', 'mysql', 'mariadb', 'sqlite', 'oracle'],
  nosql: ['nosql', 'mongodb', 'mongo', 'redis', 'cassandra', 'dynamodb', 'elasticsearch'],
  graphql: ['graphql', 'apollo'],
  rest: ['rest', 'restful', 'rest api', 'apis'],

  // --- DEVOPS & CLOUD ---
  aws: ['aws', 'amazon web services', 'ec2', 's3', 'lambda', 'rds', 'iam', 'cloudfront'],
  azure: ['azure', 'microsoft azure', 'azure devops'],
  gcp: ['gcp', 'google cloud', 'google cloud platform', 'bigquery', 'app engine'],
  docker: ['docker', 'docker-compose', 'containerization'],
  kubernetes: ['k8s', 'kubernetes', 'helm'],
  cicd: ['ci/cd', 'cicd', 'jenkins', 'github actions', 'gitlab ci', 'circleci', 'travis ci'],
  iac: ['terraform', 'cloudformation', 'ansible', 'pulumi', 'chef', 'puppet'],
  linux: ['linux', 'ubuntu', 'debian', 'centos', 'redhat', 'bash', 'shell'],
  monitoring: ['prometheus', 'grafana', 'elk', 'datadog', 'new relic', 'sentry'],

  // --- CYBER SECURITY ---
  cyber_security: ['cyber security', 'infosec', 'information security'],
  penetration_testing: [
    'penetration testing',
    'pentesting',
    'ethical hacking',
    'metasploit',
    'kali linux',
  ],
  application_security: ['appsec', 'owasp', 'sast', 'dast'],
  network_security: ['firewall', 'vpn', 'ids', 'ips', 'wireshark'],
  cryptography: ['cryptography', 'encryption', 'ssl', 'tls', 'pki'],
  iam: ['iam', 'oauth', 'oauth2', 'jwt', 'saml', 'okta', 'auth0'],
  soc: ['soc', 'siem', 'incident response', 'forensics'],

  // --- GAME DEVELOPMENT ---
  unity: ['unity', 'unity3d', 'c#'],
  unreal_engine: ['unreal', 'unreal engine', 'ue4', 'ue5', 'c++'],
  game_design: ['game design', 'level design', 'shaders', 'opengl', 'vulkan', 'directx'],
  godot: ['godot', 'gdscript'],

  // --- GENERAL ENGINEERING & SOFT SKILLS ---
  agile: ['agile', 'scrum', 'kanban', 'jira', 'confluence'],
  git: ['git', 'github', 'gitlab', 'bitbucket'],
  testing: ['testing', 'unit testing', 'jest', 'cypress', 'selenium', 'tdd', 'bdd', 'qa'],
  architecture: ['microservices', 'serverless', 'monolith', 'system design', 'soa', 'event-driven'],
  mobile_dev: ['react native', 'flutter', 'ios', 'android', 'swift', 'kotlin', 'dart'],
  project_management: ['project management', 'pmp', 'product management', 'sdlc'],
  soft_skills: ['leadership', 'mentorship', 'communication', 'problem solving', 'collaboration'],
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

export const calculateOverallMatch = (
  matchingKeywords: MatchingKeyword[],
  missingKeywords: MissingKeyword[],
): number => {
  const BASE_SCORE = 5;
  const MAX_MATCH_POINTS = 5;
  const MAX_PENALTY = 4;
  const MIN_SCORE = 1;

  let matchScore = matchingKeywords.reduce((sum, k) => {
    switch (k.strength) {
      case 'strong':
        return sum + 0.75;
      case 'partial':
        return sum + 0.5;
      case 'weak':
        return sum + 0.25;
      default:
        return sum;
    }
  }, 0);
  matchScore = Math.min(matchScore, MAX_MATCH_POINTS);

  let penalty = missingKeywords.reduce((sum, k) => {
    switch (k.priority) {
      case 'required':
        return sum + 0.75;
      case 'preferred':
        return sum + 0.5;
      default:
        return sum;
    }
  }, 0);
  penalty = Math.min(penalty, MAX_PENALTY);

  let overallMatch = BASE_SCORE + matchScore - penalty;
  overallMatch = Math.max(MIN_SCORE, Math.round(overallMatch));

  return overallMatch;
};
