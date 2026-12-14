import { useEffect, useRef, useState } from "react";
import ExerciseRow from "../components/ExerciseRow";
import { env } from "../utils/env";
import Button from "../components/Button";
import { Loader2, Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { AutoSkeleton } from "auto-skeleton-react";
import { useWorkout } from "../context/WorkoutContext";

function HomePage() {
  const { exercises, setExercises, workout, setWorkout } = useWorkout();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  const searchValue = searchParams.get('search') || "";
  const [search, setSearch] = useState(searchValue);

  useEffect(() => {
    document.title = "Palestra";
    handleSearch();
  }, []);

  async function onDeleteExercise(id: string) {
    await fetch(`${env.backendUrl}/exercises/${id}`, {
      method: 'DELETE'
    });

    setExercises(prev => prev.filter(exercise => exercise.id !== id));
    setWorkout(prev => prev.filter(exercise => exercise.id !== id));
  }

  useEffect(() => {
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      handleSearch();
    }, 300);
  }, [search]);

  async function handleSearch(e?: React.SubmitEvent<HTMLFormElement>) {
    e?.preventDefault();
    setSearchParams(search ? { search } : {});
    setLoading(true);

    const where = {
      name: { contains: search }
    };

    const res = await fetch(
      `${env.backendUrl}/exercises?_embed=muscleGroup&_where=${JSON.stringify(where)}`
    );
    const data = await res.json();
    console.log(data);
    setExercises(data);
    setLoading(false);
  }

  return (
    <>
      <section className="min-h-screen flex justify-center items-center p-8">
        <div className="w-full max-w-xl">

          <div className="flex items-center justify-between mb-8">
            <h1 className="font-bold text-4xl">Esercizi</h1>
            {loading && !!exercises.length && <Loader2 className="animate-spin" />}
            <Link to={'/exercise/new'}>
              <Button>
                <Plus /> Aggiungi Esercizio
              </Button>
            </Link>
          </div>

          <form onSubmit={handleSearch}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              type="text"
              className="rounded-full bg-gray-200 p-4 mb-6 w-full"
              placeholder="Cerca..."
            />
          </form>

          <div className="flex flex-col gap-4">
            {loading && !exercises.length ? (
              <AutoSkeleton loading>
                <ExerciseRow exercise={{ id: "", name: "", sets: 0, reps: 0, weightKg: 0, muscleGroupId: "" }} groupName="" />
                <ExerciseRow exercise={{ id: "", name: "", sets: 0, reps: 0, weightKg: 0, muscleGroupId: "" }} groupName="" />
                <ExerciseRow exercise={{ id: "", name: "", sets: 0, reps: 0, weightKg: 0, muscleGroupId: "" }} groupName="" />
                <ExerciseRow exercise={{ id: "", name: "", sets: 0, reps: 0, weightKg: 0, muscleGroupId: "" }} groupName="" />
              </AutoSkeleton>
            ) : !exercises.length ? (
              <div>
                <p>Non ci sono esercizi!</p>
              </div>
            ) : (
              exercises.map(exercise => (
                <ExerciseRow
                  key={exercise.id}
                  exercise={exercise}
                  groupName={exercise.muscleGroup?.name || 'Senza gruppo'}
                  onClick={() => {
                    setWorkout(prev =>
                      prev.some(ex => ex.id === exercise.id)
                        ? prev.filter(ex => ex.id !== exercise.id)
                        : [...prev, exercise]
                    );
                  }}
                  active={workout.some(ex => ex.id === exercise.id)}
                  onDelete={() => onDeleteExercise(exercise.id)}
                  onEdit={() => navigate(`/exercise/${exercise.id}`)}
                />
              ))
            )}
          </div>

        </div>
      </section>
    </>
  );
}

export default HomePage;