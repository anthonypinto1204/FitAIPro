
import React from 'react';
import { UserProfile, AppSettings, Difficulty } from './types';

export const DEFAULT_USER: UserProfile = {
  age: 25,
  weight: 155, // 155 lbs
  height: 69,  // 69 inches (5'9")
  gender: 'male',
  activityLevel: 'moderate',
  goal: 'stay_in_shape',
  workoutsPerWeek: 3,
  dailyCalorieTarget: 2200,
  macrosTarget: {
    protein: 155,
    carbs: 250,
    fats: 70
  }
};

export const DEFAULT_SETTINGS: AppSettings = {
  themeColor: '#3b82f6', // blue-500
  bgImageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  bgOpacity: 0.3,
  bgPosition: { x: 50, y: 50 },
  bgScale: 1.2
};

export const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export const THEME_PRESETS = [
  { name: 'Emerald', color: '#10b981' },
  { name: 'Azure', color: '#3b82f6' },
  { name: 'Violet', color: '#8b5cf6' },
  { name: 'Rose', color: '#f43f5e' },
  { name: 'Amber', color: '#f59e0b' },
  { name: 'Slate', color: '#475569' }
];

export const MUSCLE_GROUPS = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Abs'
];

export const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Expert'];

export const EXERCISE_LIBRARY: { name: string; muscles: string[]; instructions: string; videoUrl: string; difficulty: Difficulty }[] = [
  // Chest
  { name: 'Bench Press', muscles: ['Chest', 'Triceps'], difficulty: 'Intermediate', instructions: 'Lie on a flat bench. Grip bar slightly wider than shoulders. Lower to mid-chest, then press back up.', videoUrl: 'https://www.youtube.com/watch?v=vcBig73ojpE' },
  { name: 'Incline Dumbbell Press', muscles: ['Chest', 'Shoulders', 'Triceps'], difficulty: 'Intermediate', instructions: 'Adjust bench to 30-45 degrees. Press dumbbells up from chest level while maintaining a stable core.', videoUrl: 'https://www.youtube.com/watch?v=8iPEnn-ltC8' },
  { name: 'Chest Flys', muscles: ['Chest'], difficulty: 'Beginner', instructions: 'Lie on bench with arms slightly bent. Open arms wide, then squeeze chest to bring weights together at top.', videoUrl: 'https://www.youtube.com/watch?v=eGjt4lk6gjw' },
  { name: 'Push-Ups', muscles: ['Chest', 'Shoulders', 'Triceps'], difficulty: 'Beginner', instructions: 'Place hands shoulder-width. Lower body until chest nearly touches floor, then push back up.', videoUrl: 'https://www.youtube.com/watch?v=_l3ySVKYVJ8' },
  
  // Back
  { name: 'Deadlifts', muscles: ['Back', 'Glutes', 'Hamstrings'], difficulty: 'Expert', instructions: 'Hip-width stance. Grip bar. Keep back flat and lift by extending hips and knees simultaneously.', videoUrl: 'https://www.youtube.com/watch?v=ytGaGIn3SjE' },
  { name: 'Lat Pulldowns', muscles: ['Back', 'Biceps'], difficulty: 'Beginner', instructions: 'Sit at machine. Pull bar down to upper chest, retracting shoulder blades.', videoUrl: 'https://www.youtube.com/watch?v=CAwf7n6Luuc' },
  { name: 'Barbell Rows', muscles: ['Back', 'Biceps'], difficulty: 'Intermediate', instructions: 'Hinge at hips. Pull bar to lower ribs while keeping elbows tucked.', videoUrl: 'https://www.youtube.com/watch?v=9efgcAjQW7E' },
  { name: 'Pull-Ups', muscles: ['Back', 'Biceps'], difficulty: 'Intermediate', instructions: 'Grip bar wide. Pull chest to bar. Controlled descent.', videoUrl: 'https://www.youtube.com/watch?v=eGo4IYlbE5g' },
  
  // Legs
  { name: 'Squats', muscles: ['Quads', 'Glutes', 'Hamstrings'], difficulty: 'Intermediate', instructions: 'Shoulder-width stance. Lower hips below knees. Keep chest up and heels planted.', videoUrl: 'https://www.youtube.com/watch?v=X0qC1k0Zi6k' },
  { name: 'Leg Press', muscles: ['Quads', 'Glutes'], difficulty: 'Beginner', instructions: 'Place feet on platform. Push away without locking knees. Slow return.', videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ' },
  { name: 'Leg Curls', muscles: ['Hamstrings'], difficulty: 'Beginner', instructions: 'Lie or sit. Curl weight toward glutes. Focus on hamstring contraction.', videoUrl: 'https://www.youtube.com/watch?v=ELOCsoDSmrg' },
  { name: 'Calf Raises', muscles: ['Calves'], difficulty: 'Beginner', instructions: 'Stand on edge of step. Lift heels as high as possible. Lower below step level.', videoUrl: 'https://www.youtube.com/watch?v=-M4-G8p8fmc' },
  
  // Shoulders
  { name: 'Overhead Press', muscles: ['Shoulders', 'Triceps'], difficulty: 'Intermediate', instructions: 'Feet shoulder-width. Press bar from shoulders to full arm extension overhead.', videoUrl: 'https://www.youtube.com/watch?v=2yjwxt077Xo' },
  { name: 'Lateral Raises', muscles: ['Shoulders'], difficulty: 'Beginner', instructions: 'Stand with dumbbells. Raise arms to sides until parallel to floor. Slight elbow bend.', videoUrl: 'https://www.youtube.com/watch?v=WJm9JqD07MA' },
  { name: 'Face Pulls', muscles: ['Shoulders', 'Back'], difficulty: 'Beginner', instructions: 'Use rope attachment. Pull toward face, pulling ends apart. Focus on rear delts.', videoUrl: 'https://www.youtube.com/watch?v=rep-qVOkqgk' },
  
  // Arms
  { name: 'Bicep Curls', muscles: ['Biceps'], difficulty: 'Beginner', instructions: 'Stand with weights. Curl toward shoulders. Keep elbows fixed to sides.', videoUrl: 'https://www.youtube.com/watch?v=ykJmrZ5v0BA' },
  { name: 'Tricep Pushdowns', muscles: ['Triceps'], difficulty: 'Beginner', instructions: 'Use cable machine. Push bar down to full extension. Keep elbows tucked.', videoUrl: 'https://www.youtube.com/watch?v=2-LAMcpzODU' },
  { name: 'Skull Crushers', muscles: ['Triceps'], difficulty: 'Intermediate', instructions: 'Lie on bench. Lower weight toward forehead by bending only at elbows.', videoUrl: 'https://www.youtube.com/watch?v=d_KZx7pKNM4' },
  
  // Core
  { name: 'Plank', muscles: ['Abs'], difficulty: 'Beginner', instructions: 'Forearms and toes on floor. Maintain straight body line. Tighten core.', videoUrl: 'https://www.youtube.com/watch?v=pSHjTRCQxIw' },
  { name: 'Leg Raises', muscles: ['Abs'], difficulty: 'Beginner', instructions: 'Lie on back. Raise legs to 90 degrees without bending knees. Controlled lower.', videoUrl: 'https://www.youtube.com/watch?v=l4kQd9eWclE' }
];
