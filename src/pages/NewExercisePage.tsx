import { ArrowLeft, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import Button from "../components/Button"
import ErrorBox from "../components/ErrorBox"
import ExerciseForm from "../components/ExerciseForm"
import type { ExerciseInput, MuscleGroup } from "../data/exercise"
import { env } from "../utils/env"

type Status = 'loading' | 'error' | 'success';

const NewExercisePage = () => {
    const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([]);
    const [status, setStatus] = useState<Status>('loading');
    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Nuovo esercizio | Palestra"
        loadMuscleGroups()
    }, [])

    // i gruppi servono alla tendina del form
    async function loadMuscleGroups() {
        setStatus('loading');
        try {
            const res = await fetch(`${env.backendUrl}/muscleGroups`);
            if (!res.ok) throw new Error();
            setMuscleGroups(await res.json());
            setStatus('success');
        } catch {
            setStatus('error');
        }
    }

    // se la richiesta fallisce lancio un errore: lo gestisce il form e navigate non parte
    async function onAddExercise(data: ExerciseInput) {
        const res = await fetch(env.backendUrl + '/exercises', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' },
        })
        if (!res.ok) throw new Error();
        navigate('/');
    }

    return (
        <div className="flex justify-center p-8">
            <div className="w-full max-w-md">
                <div className="flex items-center gap-4 mb-4">
                    <Link to="/">
                        <Button onlyIcon variant="secondary">
                            <ArrowLeft />
                        </Button>
                    </Link>
                    <h1 className="font-bold text-4xl">Nuovo esercizio</h1>
                </div>

                {status === 'loading' && <Loader2 className="animate-spin mx-auto" />}
                {status === 'error' && (
                    <ErrorBox message="Non riesco a caricare i gruppi muscolari." onRetry={loadMuscleGroups} />
                )}
                {status === 'success' && (
                    <ExerciseForm muscleGroups={muscleGroups} onSubmit={onAddExercise} />
                )}
            </div>
        </div>
    )
}

export default NewExercisePage
