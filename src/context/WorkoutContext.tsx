import { createContext, use, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import type { Exercise } from "../data/exercise";

type WorkoutContextType = {
    exercises: Exercise[],
    setExercises: Dispatch<SetStateAction<Exercise[]>>
    workout: Exercise[],
    setWorkout: Dispatch<SetStateAction<Exercise[]>>
}

export const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

type WorkoutProviderProps = {
    children: ReactNode;
}

const WorkoutProvider = ({ children }: WorkoutProviderProps) => {
    const [exercises, setExercises] = useState<Exercise[]>([]);

    const [workout, setWorkout] = useState<Exercise[]>([]);

    return (
        <WorkoutContext value={{
            exercises,
            setExercises,
            workout,
            setWorkout
        }}>{children}</WorkoutContext>
    )
}

export default WorkoutProvider


export function useWorkout() {
    const context = use(WorkoutContext);
    if (!context) {
        throw new Error('useWorkout deve essere usato da un componente che è all\'interno di <WorkoutProvider />')
    }
    return context;
}
