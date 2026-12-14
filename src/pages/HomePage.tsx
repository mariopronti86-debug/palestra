import { useEffect, useRef, useState } from "react";
import { AutoSkeleton } from "auto-skeleton-react";
import { Loader2, Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import Button from "../components/Button";
import ErrorBox from "../components/ErrorBox";
import ExerciseRow from "../components/ExerciseRow";
import type { Exercise } from "../data/exercise";
import { useWorkout } from "../context/WorkoutContext";
import { env } from "../utils/env";

const placeholder: Exercise = {
  id: "",
  name: "",
  sets: 0,
  reps: 0,
  weightKg: 0,
  muscleGroupId: ""
};

type Status = 'loading' | 'error' | 'success';

function HomePage() {
  const { exercises, setExercises, workout, setWorkout } = useWorkout();

  const [status, setStatus] = useState<Status>(
    exercises.length ? 'success' : 'loading'
  );

  const [actionError, setActionError] = useState("");

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  // La ricerca sta anche nell'indirizzo
  const searchValue = searchParams.get('search') || "";
  const [search, setSearch] = useState(searchValue);

  // Ricorda l'ultima ricerca
  const previousSearch = useRef(search);

  useEffect(() => {
    document.title = "Palestra";
  }, []);

  // La ricerca aspetta 300ms prima di interrogare il server
  useEffect(() => {
    clearTimeout(debounce.current);

    const searchChanged = previousSearch.current !== search;
    previousSearch.current = search;

    debounce.current = setTimeout(() => {
      handleSearch(searchChanged);
    }, 300);

    return () => clearTimeout(debounce.current);
  }, [search]);

  async function handleSearch(showLoading = true) {
    // Aggiorna l'indirizzo senza riempire la cronologia
    setSearchParams(search ? { search } : {}, { replace: true });

    if (showLoading) {
      setStatus('loading');
    }

    try {
      const where = { name: { contains: search } };

      const res = await fetch(
        `${env.backendUrl}/exercises?_embed=muscleGroup&_where=${encodeURIComponent(JSON.stringify(where))}`
      );

      if (!res.ok) throw new Error();

      const data = await res.json();

      setExercises(data);
      setStatus('success');

    } catch {
      setStatus('error');
    }
  }

  async function onDeleteExercise(id: string) {
    setActionError("");

    try {
      const res = await fetch(
        `${env.backendUrl}/exercises/${id}`,
        { method: 'DELETE' }
      );

      if (!res.ok) throw new Error();

      setExercises(prev =>
        prev.filter(exercise => exercise.id !== id)
      );

      setWorkout(prev =>
        prev.filter(exercise => exercise.id !== id)
      );

    } catch {
      setActionError("Eliminazione non riuscita, riprova.");
    }
  }

  function onToggleWorkout(exercise: Exercise) {
    // Se l'esercizio è già presente lo rimuove, altrimenti lo aggiunge
    setWorkout(prev =>
      prev.some(ex => ex.id === exercise.id)
        ? prev.filter(ex => ex.id !== exercise.id)
        : [...prev, exercise]
    );
  }

  return (
    <section className="flex justify-center p-8">
      <div className="w-full max-w-xl">

        <div className="flex items-center justify-between mb-8">
          <h1 className="font-bold text-4xl">Esercizi</h1>

          {status === 'loading' && !!exercises.length && (
            <Loader2 className="animate-spin" />
          )}

          <Link to="/exercise/new">
            <Button>
              <Plus /> Aggiungi
            </Button>
          </Link>
        </div>

        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          type="text"
          className="rounded-full bg-gray-200 p-4 mb-6 w-full"
          placeholder="Cerca per nome..."
        />

        {actionError && (
          <p className="text-red-500 font-semibold mb-4">
            {actionError}
          </p>
        )}

        <div className="flex flex-col gap-4">

          {status === 'loading' && !exercises.length && (
            <AutoSkeleton loading>
              <ExerciseRow exercise={placeholder} groupName="" />
              <ExerciseRow exercise={placeholder} groupName="" />
              <ExerciseRow exercise={placeholder} groupName="" />
              <ExerciseRow exercise={placeholder} groupName="" />
            </AutoSkeleton>
          )}

          {status === 'error' && (
            <ErrorBox
              message="Non riesco a caricare gli esercizi."
              onRetry={handleSearch}
            />
          )}

          {status === 'success' && !exercises.length && (
            <p>
              {search
                ? "Nessun esercizio con questo nome."
                : "Non ci sono esercizi!"}
            </p>
          )}

          {status !== 'error' && exercises.map(exercise =>
            <ExerciseRow
              key={exercise.id}
              exercise={exercise}
              groupName={exercise.muscleGroup?.name ?? 'Senza gruppo'}
              active={workout.some(ex => ex.id === exercise.id)}
              onClick={() => onToggleWorkout(exercise)}
              onEdit={() => navigate(`/exercise/${exercise.id}`)}
              onDelete={() => onDeleteExercise(exercise.id)}
            />
          )}

        </div>
      </div>
    </section>
  );
}

export default HomePage;