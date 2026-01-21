"use client";

import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { updateTaskStatus } from "@/app/actions/project";
import { cn } from "@/lib/utils";

export function ClientTaskInteractions({ taskId, initialStatus }: { taskId: string, initialStatus: string }) {
    const [status, setStatus] = useState(initialStatus);
    const [isPending, setIsPending] = useState(false);

    const toggleStatus = async () => {
        const newStatus = status === 'done' ? 'new' : 'done';
        setStatus(newStatus);
        setIsPending(true);

        try {
            await updateTaskStatus(taskId, newStatus);
        } catch (error) {
            // Revert on error
            setStatus(initialStatus);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <button
            onClick={toggleStatus}
            disabled={isPending}
            className="focus:outline-none"
        >
            {status === 'done' ? (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
            ) : (
                <Circle className={cn(
                    "w-5 h-5 text-muted-foreground hover:text-primary transition-colors",
                    isPending && "opacity-50"
                )} />
            )}
        </button>
    );
}
