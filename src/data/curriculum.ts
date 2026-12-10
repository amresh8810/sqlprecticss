import { MODULES_PART_1 } from './modulesPart1';
import { MODULES_PART_2 } from './modulesPart2';
import { CurriculumModule } from './types';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  ...MODULES_PART_1,
  ...MODULES_PART_2,
];

export function getModuleById(id: string): CurriculumModule | undefined {
  return CURRICULUM_MODULES.find((m) => m.id === id);
}

export function getAllExercises() {
  return CURRICULUM_MODULES.flatMap((m) =>
    m.exercises.map((ex) => ({ ...ex, moduleNumber: m.number, moduleTitle: m.title }))
  );
}
