import { Loader2, Trash2 } from "lucide";
import { Check, Dumbbell, Pencil } from "lucide-react";
import { MorphIcon } from "morphicons/react";
import { useState } from "react";
import type { Exercise } from "../data/exercise";
import { cn } from "../utils/cn";
import Button from "./Button";

type ExerciseRowProps = {
    exercise: Exercise;
    groupName: string;
    active?: boolean;
    onClick?: () => void;
    onEdit?: () => void;
    onDelete?: () => Promise<void>;
}

const ExerciseRow = ({ exercise, groupName, active, onClick, onEdit, onDelete }: ExerciseRowProps) => {
    const [isDeleting, setIsDeleting] = useState(false);

    return (
        <div
            onClick={onClick}
            className={cn(
                "flex items-center justify-between gap-4 p-4 rounded-full border border-gray-300 cursor-pointer",
                active && "border-blue-600 bg-blue-50"
            )}>

            <div className="flex items-center gap-4">
                <div className={cn(
                    "size-12 shrink-0 rounded-full flex items-center justify-center bg-black text-white",
                    active && "bg-blue-600"
                )}>
                    {active ? <Check /> : <Dumbbell />}
                </div>
                <div>
                    <p className="font-semibold">{exercise.name}</p>
                    <p className="opacity-70">
                        {groupName} · {exercise.sets}x{exercise.reps} · {exercise.weightKg === 0 ? 'corpo libero' : `${exercise.weightKg} kg`}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <Button
                    variant="secondary"
                    onlyIcon
                    onClick={e => {
                        e.stopPropagation();
                        onEdit?.();
                    }}>
                    <Pencil />
                </Button>

                <Button
                    variant="danger"
                    onlyIcon
                    disabled={isDeleting}
                    className={cn(isDeleting && 'animate-spin')}
                    onClick={async (e) => {
                        e.stopPropagation();
                        setIsDeleting(true);
                        await onDelete?.();
                        setIsDeleting(false);
                    }}>
                    <MorphIcon icon={isDeleting ? Loader2 : Trash2} />
                </Button>
            </div>
        </div>
    )
}

export default ExerciseRow
