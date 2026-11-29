export type MissionId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type DominanceMode = 'complete' | 'incomplete';

export type GenotypeOption = 'AA' | 'Aa' | 'aa';

export interface OrganismSpec {
  id: string;
  category: 'Tumbuhan Lokal Jember' | 'Hewan Lokal' | 'Manusia';
  name: string;
  traitName: string;
  dominantSymbol: string;
  recessiveSymbol: string;
  dominantPhenotype: string;
  recessivePhenotype: string;
  intermediatePhenotype: string;
  dominantColor: string;
  recessiveColor: string;
  intermediateColor: string;
  localContext: string;
  scientificNote: string;
}

export interface StudentIdentity {
  name: string;
  className: string;
  absentNumber: string;
  date: string;
}

export interface LabTrial {
  id: string;
  timestamp: string;
  organismId: string;
  organismName: string;
  traitName: string;
  dominanceMode: DominanceMode;
  parent1: string; // e.g., "Hh"
  parent2: string; // e.g., "Hh"
  sampleSize: number;
  theoreticalGenotypes: Record<string, number>; // counts out of 4 or percentages
  theoreticalPhenotypes: Array<{ label: string; percentage: number; color: string }>;
  simulatedGenotypes: Record<string, number>;
  simulatedPhenotypes: Array<{ label: string; count: number; percentage: number; color: string }>;
}

export interface BadgeInfo {
  id: string;
  title: string;
  mission: MissionId;
  description: string;
}

export interface ConceptMatchPair {
  id: string;
  term: string;
  definition: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint1: string;
  hint2: string;
}

export interface AppState {
  currentMission: MissionId;
  maxUnlockedMission: MissionId;
  student: StudentIdentity;
  mission1: {
    question: string;
    hypothesis: string;
  };
  mission2: {
    activeTab: number;
    matchedPairs: Record<string, string>; // termId -> selected definitionId
    quizAnswers: Record<string, number>;
    quizHintsUsed: Record<string, number>; // 0, 1, 2
  };
  mission3: {
    selectedOrganismId: string;
    dominanceMode: DominanceMode;
    parent1Type: GenotypeOption;
    parent2Type: GenotypeOption;
    sampleSize: number;
    punnettGuesses: Record<string, string>; // "0-0" -> guessed genotype
    trials: LabTrial[];
    independentVar: string;
    dependentVar: string;
    controlVar: string;
    observationNote: string;
  };
  mission4: {
    selectedTrialId: string;
    patternInterpretation: string;
    sampleSizeExplanation: string;
  };
  mission5: {
    chosenStrategyId: string;
    engineeringPlan: string;
    scientificReason: string;
    predictedRatio: string;
    humanDiversityNote: string;
  };
  mission6: {
    hypothesisComparison: string;
    dailyApplication: string;
    antiDiscriminationCommitment: string;
  };
  mission7: {
    answers: Record<string, number>;
    hintsUsed: Record<string, number>;
    submitted: boolean;
  };
  gamification: {
    points: number;
    badges: string[];
  };
  accessibility: {
    largeFont: boolean;
    muted: boolean;
    bgmEnabled: boolean;
  };
}
