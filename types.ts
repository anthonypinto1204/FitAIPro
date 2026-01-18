
export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Goal = 'lose_weight_gain_muscle' | 'gain_muscle' | 'stay_in_shape';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Expert';

export interface UserProfile {
  age: number;
  weight: number; // in lbs
  height: number; // in inches
  gender: Gender;
  activityLevel: ActivityLevel;
  goal: Goal;
  workoutsPerWeek: number;
  dailyCalorieTarget: number;
  macrosTarget: {
    protein: number;
    carbs: number;
    fats: number;
  };
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  restaurant?: string;
  timestamp: number;
}

export interface ExerciseSet {
  weight: number;
  reps: number;
  completed: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  muscles: string[];
  sets: ExerciseSet[];
  restSeconds: number;
  difficulty: Difficulty;
  instructions?: string;
  videoUrl?: string;
  imageUrl?: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  days: { [key: string]: Exercise[] }; // key is day name e.g. "Monday"
  active: boolean;
}

export interface AppSettings {
  themeColor: string;
  bgImageUrl: string;
  bgOpacity: number;
  bgPosition: { x: number; y: number };
  bgScale: number;
}

export interface ActiveWorkoutSession {
  routineId: string;
  dayName: string;
  startTime: number;
  exercises: Exercise[];
}

export interface AppState {
  user: UserProfile;
  foodLogs: FoodItem[];
  routines: Routine[];
  settings: AppSettings;
  activeSession: ActiveWorkoutSession | null;
}
