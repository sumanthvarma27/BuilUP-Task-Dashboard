"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateTaskStatus } from "@/app/actions/project";
import { useState } from "react";

const statuses = [
    { value: 'new', label: 'New', color: '#00b0ff' },
    { value: 'in_progress', label: 'In Progress', color: '#ffb300' },
    { value: 'in_review', label: 'In Review', color: '#ff4081' },
    { value: 'done', label: 'Done', color: '#42b883' },
];

export function StatusDropdown({ taskId, initialStatus }: { taskId: string, initialStatus: string }) {
    const [status, setStatus] = useState(initialStatus);
    const [isPending, setIsPending] = useState(false);

    const currentStatus = statuses.find(s => s.value === status) || statuses[0];

    const handleUpdate = async (newStatus: string) => {
        setIsPending(true);
        setStatus(newStatus);
        try {
            await updateTaskStatus(taskId, newStatus);
        } catch (error) {
            setStatus(initialStatus);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    disabled={isPending}
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white transition-opacity hover:opacity-80 active:scale-95 disabled:opacity-50"
                    style={{ backgroundColor: currentStatus.color }}
                >
                    {currentStatus.label}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[150px]">
                {statuses.map((s) => (
                    <DropdownMenuItem
                        key={s.value}
                        onClick={() => handleUpdate(s.value)}
                        className="flex items-center gap-2 cursor-pointer"
                    >
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="text-xs">{s.label}</span>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
