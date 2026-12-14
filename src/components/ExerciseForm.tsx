import { Loader2, Plus, Save } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useState } from "react";
import type { Exercise, ExerciseInput, MuscleGroup } from "../data/exercise";
import { cn } from "../utils/cn";
import Button from "./Button";

type ExerciseFormProps = {
    muscleGroups: MuscleGroup[];
    defaultValues?: Exercise;
    onSubmit: (data: ExerciseInput) => Promise<void>;
    onCancel?: () => void;
};

type FormValues = {
    name: string;
    sets: string;
    reps: string;
    weightKg: string;
    muscleGroupId: string;
};

type FormErrors = {
    name?: string[];
    sets?: string[];
    reps?: string[];
    weightKg?: string[];
    muscleGroupId?: string[];
};

function validate(values: FormValues): FormErrors {
    const errors: FormErrors = {};

    const name = values.name.trim();
    if (!name) {
        errors.name = ["Il nome è obbligatorio"];
    } else {
        const nameErrors: string[] = [];
        if (name.length < 3) {
            nameErrors.push("Il nome deve avere almeno 3 caratteri");
        }
        if (!/^[\p{L}\p{N} ]+$/u.test(name)) {
            nameErrors.push("Il nome non può contenere caratteri speciali");
        }
        if (nameErrors.length > 0) errors.name = nameErrors;
    }

    const sets = Number(values.sets);
    if (values.sets.trim() === "" || !Number.isInteger(sets) || sets <= 0) {
        errors.sets = ["Le serie devono essere un numero intero maggiore di 0"];
    }

    const reps = Number(values.reps);
    if (values.reps.trim() === "" || !Number.isInteger(reps) || reps <= 0) {
        errors.reps = ["Le ripetizioni devono essere un numero intero maggiore di 0"];
    }

    const weightKg = Number(values.weightKg);
    if (values.weightKg.trim() === "" || Number.isNaN(weightKg)) {
        errors.weightKg = ["Inserisci il peso (0 per il corpo libero)"];
    } else if (weightKg < 0) {
        errors.weightKg = ["Il peso non può essere negativo"];
    }

    if (!values.muscleGroupId) {
        errors.muscleGroupId = ["Scegli un gruppo muscolare"];
    }

    return errors;
}

function toFormValues(exercise?: Exercise): FormValues {
    return {
        name: exercise?.name || "",
        sets: exercise ? String(exercise.sets) : "",
        reps: exercise ? String(exercise.reps) : "",
        weightKg: exercise ? String(exercise.weightKg) : "",
        muscleGroupId: exercise?.muscleGroupId || "",
    };
}

const inputClass = "bg-gray-200 rounded-full w-full py-2 px-4";

const ExerciseForm = ({ muscleGroups, defaultValues, onSubmit, onCancel }: ExerciseFormProps) => {
    const [values, setValues] = useState<FormValues>(toFormValues(defaultValues));
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    function setField(field: keyof FormValues, value: string) {
        const newValues = { ...values, [field]: value };
        setValues(newValues);
        setErrors((prev) => ({ ...prev, [field]: validate(newValues)[field] }));
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitError("");

        const newErrors = validate(values);
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        setIsSubmitting(true);
        try {
            await onSubmit({
                name: values.name.trim(),
                sets: Number(values.sets),
                reps: Number(values.reps),
                weightKg: Number(values.weightKg),
                muscleGroupId: values.muscleGroupId,
            });
            if (!defaultValues) {
                setValues(toFormValues());
                setErrors({});
            }
        } catch {
            setSubmitError("Salvataggio non riuscito, riprova.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="mb-8 flex flex-col gap-4">
            <input
                className={inputClass}
                placeholder="Nome esercizio"
                value={values.name}
                onChange={(e) => setField("name", e.target.value)}
            />
            {errors.name?.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <select
                className={inputClass}
                value={values.muscleGroupId}
                onChange={(e) => setField("muscleGroupId", e.target.value)}
            >
                <option value="">Gruppo muscolare...</option>
                {muscleGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                        {group.name}
                    </option>
                ))}
            </select>
            {errors.muscleGroupId?.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <input
                className={inputClass}
                placeholder="Serie"
                type="number"
                value={values.sets}
                onChange={(e) => setField("sets", e.target.value)}
            />
            {errors.sets?.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <input
                className={inputClass}
                placeholder="Ripetizioni per serie"
                type="number"
                value={values.reps}
                onChange={(e) => setField("reps", e.target.value)}
            />
            {errors.reps?.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <input
                className={inputClass}
                placeholder="Peso in kg (0 = corpo libero)"
                type="number"
                step="any"
                value={values.weightKg}
                onChange={(e) => setField("weightKg", e.target.value)}
            />
            {errors.weightKg?.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            {submitError && <p className="text-red-500 text-sm font-semibold">{submitError}</p>}

            <div className="flex gap-4">
                <Button disabled={isSubmitting} className="w-fit">
                    <MorphIcon
                        className={cn(isSubmitting && "animate-spin")}
                        icon={isSubmitting ? Loader2 : defaultValues ? Save : Plus}
                    />
                    {defaultValues ? "Salva modifiche" : "Aggiungi esercizio"}
                </Button>

                {onCancel && (
                    <Button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onCancel}
                        variant="tertiary"
                    >
                        Annulla
                    </Button>
                )}
            </div>
        </form>
    );
};

export default ExerciseForm;