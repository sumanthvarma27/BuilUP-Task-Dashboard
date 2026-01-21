"use client";

import { useState } from "react";
import { DndContext, DragOverlay, useDraggable, useDroppable, DragEndEvent } from '@dnd-kit/core';
import { updateTaskStatus } from "@/app/actions/project";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { User } from "lucide-react";

type Task = {
    id: string;
    title: string;
    status: string;
    priority: string;
    assignee?: string | null;
    section?: { title: string };
};

const COLUMNS = [
    { id: 'new', title: 'New', color: '#00b0ff' },
    { id: 'in_progress', title: 'In Progress', color: '#ffb300' },
    { id: 'in_review', title: 'In Review', color: '#ff4081' },
    { id: 'done', title: 'Done', color: '#42b883' }
];

export function BoardView({ tasks }: { tasks: Task[] }) {
    const [localTasks, setLocalTasks] = useState(tasks);
    const [activeId, setActiveId] = useState<string | null>(null);

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const taskId = active.id as string;
            const newStatus = over.id as string;

            // Optimistic update
            setLocalTasks((prev) =>
                prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
            );

            await updateTaskStatus(taskId, newStatus);
        }
        setActiveId(null);
    };

    const handleDragStart = (event: any) => {
        setActiveId(event.active.id);
    };

    return (
        <DndContext onDragEnd={handleDragEnd} onDragStart={handleDragStart}>
            <div className="flex h-full gap-4 overflow-x-auto p-4 bg-[#fbfbfc]">
                {COLUMNS.map((col) => (
                    <Column key={col.id} col={col} tasks={localTasks.filter(t => t.status === col.id)} />
                ))}
            </div>
            <DragOverlay>
                {activeId ? (
                    <TaskCard task={localTasks.find(t => t.id === activeId)!} isOverlay />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}

function Column({ col, tasks }: { col: any, tasks: Task[] }) {
    const { setNodeRef } = useDroppable({
        id: col.id,
    });

    return (
        <div ref={setNodeRef} className="flex-shrink-0 w-80 flex flex-col gap-2 rounded-xl bg-muted/30 p-2 border">
            <div className="p-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: col.color }} />
                    <span className="text-sm font-semibold">{col.title}</span>
                </div>
                <span className="text-xs text-muted-foreground bg-white px-2 py-0.5 rounded border">
                    {tasks.length}
                </span>
            </div>
            <div className="flex-1 flex flex-col gap-2 min-h-[100px]">
                {tasks.map(task => (
                    <DraggableTaskCard key={task.id} task={task} />
                ))}
            </div>
        </div>
    );
}

function DraggableTaskCard({ task }: { task: Task }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: task.id,
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    if (isDragging) {
        return (
            <div ref={setNodeRef} style={style} className="opacity-50">
                <TaskCard task={task} />
            </div>
        );
    }

    return (
        <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
            <TaskCard task={task} />
        </div>
    );
}

function TaskCard({ task, isOverlay }: { task: Task, isOverlay?: boolean }) {
    return (
        <Card className={cn("cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow", isOverlay && "shadow-xl rotate-2")}>
            <CardContent className="p-3 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium leading-tight">{task.title}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                    <Badge variant="outline" className="text-[10px] py-0 h-5 font-normal text-muted-foreground">
                        {task.section?.title || 'General'}
                    </Badge>
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-[10px]">
                        {task.assignee ? task.assignee[0] : <User className="w-3 h-3" />}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
