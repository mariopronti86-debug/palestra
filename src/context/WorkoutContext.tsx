import { createContext, use, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import type { Exercise } from "../data/exercise";

// come SongContext in playlist: il context tiene solo lo stato condiviso tra le pagine,
// le richieste al server le fa ogni pagina con fetch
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
    // l'allenamento tiene gli esercizi interi (non gli id): la lista in home cambia con la ricerca,
    // l'allenamento no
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
