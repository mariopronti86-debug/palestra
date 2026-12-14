import { Link } from "react-router";
import { Dumbbell } from "lucide-react";
import { useWorkout } from "../context/WorkoutContext";

const Header = () => {
    const { workout } = useWorkout();
    const totalSets = workout.reduce((sum, ex) => sum + ex.sets, 0);

    return (
        <header className="h-16 bg-blue-500 text-white sticky top-0 z-10">
            <div className="h-full max-w-xl mx-auto px-8 flex items-center justify-between">
                <Link to="/" className="font-bold text-xl flex items-center gap-2">
                    <Dumbbell /> Palestra
                </Link>
                <p className="font-semibold">
                    Oggi: {workout.length} {workout.length === 1 ? 'esercizio' : 'esercizi'} · {totalSets} serie
                </p>
            </div>
        </header>
    )
}

export default Header
