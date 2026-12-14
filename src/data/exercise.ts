export type MuscleGroup = {
    id: string;
    name: string;
}

export type Exercise = {
    id: string;
    name: string;
    sets: number;
    reps: number;
    weightKg: number;
    muscleGroupId: string;
    // arriva dal server quando la richiesta ha ?_embed=muscleGroup
    muscleGroup?: MuscleGroup;
}

export type ExerciseInput = Omit<Exercise, 'id' | 'muscleGroup'>;
