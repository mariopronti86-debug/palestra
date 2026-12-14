import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Button from "../components/Button";
import ErrorBox from "../components/ErrorBox";
import ExerciseForm from "../components/ExerciseForm";
import { useWorkout } from "../context/WorkoutContext";
import type { Exercise, ExerciseInput, MuscleGroup } from "../data/exercise";
import { env } from "../utils/env";
import NotFoundPage from "./NotFoundPage";

type Status = 'loading' | 'error' | 'notfound' | 'success';

const ExercisePage = () => {
    const { id } = useParams<{ id: string }>();
    const { setWorkout } = useWorkout();
    const [exercise, setExercise] = useState<Exercise>();
    const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([]);
    const [status, setStatus] = useState<Status>('loading');
    const navigate = useNavigate();

    useEffect(() => {
        loadData()
    }, [id]);

    // come SongPage: la pagina chiede da sola al server l'esercizio (e i gruppi per la tendina)
    async function loadData() {
        setStatus('loading');
        try {
            const [exerciseRes, groupsRes] = await Promise.all([
                fetch(`${env.backendUrl}/exercises/${id}?_embed=muscleGroup`),
                fetch(`${env.backendUrl}/muscleGroups`),
            ]);
            if (exerciseRes.status === 404) {
                setStatus('notfound');
                return;
            }
            if (!exerciseRes.ok || !groupsRes.ok) throw new Error();

            const data: Exercise = await exerciseRes.json();
            setExercise(data);
            setMuscleGroups(await groupsRes.json());
            document.title = `${data.name} | Palestra`
            setStatus('success');
        } catch {
            setStatus('error');
        }
    }

    // se la richiesta fallisce lancio un errore: lo gestisce il form e navigate non parte
    async function onUpdateExercise(data: ExerciseInput) {
        const res = await fetch(`${env.backendUrl}/exercises/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) throw new Error();
        const updated: Exercise = await res.json();
        // se l'esercizio è nell'allenamento, aggiorno anche lì (le serie cambiano il totale)
        setWorkout(prev => prev.map(ex => ex.id === updated.id ? updated : ex));
        navigate('/');
    }

    if (status === 'notfound') {
        return <NotFoundPage message="Questo esercizio non esiste." />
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
                    <h1 className="font-bold text-4xl">{exercise?.name ?? "Esercizio"}</h1>
                </div>

                {status === 'loading' && <Loader2 className="animate-spin mx-auto" />}
                {status === 'error' && (
                    <ErrorBox message="Non riesco a caricare l'esercizio." onRetry={loadData} />
                )}
                {status === 'success' && exercise && (
                    <>
                        <p className="mb-6 opacity-70">
                            {exercise.muscleGroup?.name ?? 'Senza gruppo'} · {exercise.sets} serie da {exercise.reps} ripetizioni · {exercise.weightKg === 0 ? 'corpo libero' : `${exercise.weightKg} kg`}
                        </p>
                        <ExerciseForm
                            muscleGroups={muscleGroups}
                            defaultValues={exercise}
                            onSubmit={onUpdateExercise}
                            onCancel={() => navigate('/')}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default ExercisePage;
