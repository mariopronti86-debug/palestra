import { useEffect, useState } from "react";
import Button from "./Button";
import type { Exercise, ExerciseInput, MuscleGroup } from "../data/exercise";
import { Loader2, Plus, Save } from "lucide-react";

type ExerciseFormProps = {
    muscleGroups: MuscleGroup[];
    defaultValues?: Exercise;
    onSubmit: (data: ExerciseInput) => Promise<void>;
    onCancel?: () => void;
};

const defaultState = {
    isSubmitting: false,
    values: {
        name: "",
        muscleGroupId: "",
        sets: "",
        reps: "",
        weightKg: "",
    },
    errors: {
        name: [] as string[],
        muscleGroupId: [] as string[],
        sets: [] as string[],
        reps: [] as string[],
        weightKg: [] as string[],
    },
};

const inputClass = "bg-gray-200 rounded-full w-full py-2 px-4";

const ExerciseForm = ({ muscleGroups, defaultValues, onSubmit, onCancel }: ExerciseFormProps) => {
    const [formState, setFormState] = useState(defaultState);

    useEffect(() => {
        setFormState({
            ...defaultState,
            values: defaultValues
                ? {
                    name: defaultValues.name,
                    muscleGroupId: defaultValues.muscleGroupId,
                    sets: String(defaultValues.sets),
                    reps: String(defaultValues.reps),
                    weightKg: String(defaultValues.weightKg),
                }
                : defaultState.values,
        });
    }, [defaultValues]);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        let errors = { ...defaultState.errors };

        setFormState(prev => ({
            ...prev,
            errors: defaultState.errors,
        }));

        const trimmedName = formState.values.name.trim();
        if (!trimmedName) {
            errors = { ...errors, name: ["Il nome è obbligatorio"] };
        } else {
            if (trimmedName.length < 3) {
                errors = {
                    ...errors,
                    name: Array.from(new Set([...errors.name, "Il nome deve avere almeno 3 caratteri"])),
                };
            }
            if (!/^[\p{L}\p{N} ]+$/u.test(trimmedName)) {
                errors = {
                    ...errors,
                    name: Array.from(new Set([...errors.name, "Il nome non può contenere caratteri speciali"])),
                };
            }
        }

        if (!formState.values.muscleGroupId) {
            errors = { ...errors, muscleGroupId: ["Scegli un gruppo muscolare"] };
        }

        const sets = Number(formState.values.sets);
        if (formState.values.sets.trim() === "" || !Number.isInteger(sets) || sets <= 0) {
            errors = { ...errors, sets: ["Le serie devono essere un numero intero maggiore di 0"] };
        }

        const reps = Number(formState.values.reps);
        if (formState.values.reps.trim() === "" || !Number.isInteger(reps) || reps <= 0) {
            errors = { ...errors, reps: ["Le ripetizioni devono essere un numero intero maggiore di 0"] };
        }

        const weightKg = Number(formState.values.weightKg);
        if (formState.values.weightKg.trim() === "" || Number.isNaN(weightKg)) {
            errors = { ...errors, weightKg: ["Inserisci il peso (0 per il corpo libero)"] };
        } else if (weightKg < 0) {
            errors = { ...errors, weightKg: ["Il peso non può essere negativo"] };
        }

        if (Object.values(errors).some(arr => arr.length)) {
            setFormState(prev => ({ ...prev, errors }));
            return;
        }

        setFormState(prev => ({ ...prev, isSubmitting: true }));
        await onSubmit({
            name: trimmedName,
            muscleGroupId: formState.values.muscleGroupId,
            sets,
            reps,
            weightKg,
        });
        setFormState(defaultState);
    }

    return (
        <form onSubmit={handleSubmit} className="mb-8 flex flex-col gap-4">
            <input
                className={inputClass}
                placeholder="Nome esercizio"
                value={formState.values.name}
                onChange={(e) => {
                    const nextValue = e.target.value;
                    const trimmed = nextValue.trim();
                    const nameValid =
                        trimmed.length >= 3 && /^[\p{L}\p{N} ]+$/u.test(trimmed);

                    setFormState(prev => ({
                        ...prev,
                        values: { ...prev.values, name: nextValue },
                        errors: {
                            ...prev.errors,
                            name: nameValid ? [] : prev.errors.name,
                        },
                    }));
                }}
            />
            {formState.errors.name.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <select
                className={inputClass}
                value={formState.values.muscleGroupId}
                onChange={(e) => {
                    setFormState(prev => ({
                        ...prev,
                        values: { ...prev.values, muscleGroupId: e.target.value },
                    }));
                }}
            >
                <option value="">Gruppo muscolare...</option>
                {muscleGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                        {group.name}
                    </option>
                ))}
            </select>
            {formState.errors.muscleGroupId.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <input
                className={inputClass}
                placeholder="Serie"
                type="number"
                value={formState.values.sets}
                onChange={(e) => {
                    setFormState(prev => ({
                        ...prev,
                        values: { ...prev.values, sets: e.target.value },
                    }));
                }}
            />
            {formState.errors.sets.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <input
                className={inputClass}
                placeholder="Ripetizioni per serie"
                type="number"
                value={formState.values.reps}
                onChange={(e) => {
                    setFormState(prev => ({
                        ...prev,
                        values: { ...prev.values, reps: e.target.value },
                    }));
                }}
            />
            {formState.errors.reps.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <input
                className={inputClass}
                placeholder="Peso in kg (0 = corpo libero)"
                type="number"
                step="any"
                value={formState.values.weightKg}
                onChange={(e) => {
                    setFormState(prev => ({
                        ...prev,
                        values: { ...prev.values, weightKg: e.target.value },
                    }));
                }}
            />
            {formState.errors.weightKg.map((error, i) => (
                <p key={i} className="text-red-500 text-xs">{error}</p>
            ))}

            <div className="flex gap-4">
                <Button disabled={formState.isSubmitting} className="w-fit">
                    {formState.isSubmitting ? (
                        <Loader2 className="animate-spin" />
                    ) : defaultValues ? (
                        <Save />
                    ) : (
                        <Plus />
                    )}
                    {defaultValues ? "Salva modifiche" : "Aggiungi esercizio"}
                </Button>

                {defaultValues && (
                    <Button
                        type="button"
                        disabled={formState.isSubmitting}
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