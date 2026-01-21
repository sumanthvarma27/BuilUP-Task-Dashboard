"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Paperclip } from "lucide-react";
import { ClientTaskInteractions } from "./ClientTaskInteractions";
import { StatusDropdown } from "./StatusDropdown";

export function TaskRow({ task }: { task: any }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const handleRowClick = () => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("taskId", task.id);
        router.push(`?${params.toString()}`);
    };

    return (
        <div
            onClick={handleRowClick}
            className="grid grid-cols-[1fr_200px_200px_150px_100px] gap-4 px-6 py-3.5 hover:bg-[#f9fafb] transition-colors bg-white group items-center border-b border-[#f3f4f6] last:border-0 cursor-pointer text-inherit decoration-0"
        >
            <div className="flex items-center gap-3">
                <div onClick={(e) => e.stopPropagation()}>
                    <ClientTaskInteractions taskId={task.id} initialStatus={task.status} />
                </div>
                <span className={cn(
                    "text-[13px] font-medium text-[#374151]",
                    task.status === 'done' && "text-muted-foreground line-through"
                )}>
                    {task.title}
                </span>
            </div>
            <div onClick={(e) => e.stopPropagation()}>
                <StatusDropdown taskId={task.id} initialStatus={task.status} />
            </div>
            <div className="text-xs text-[#6b7280]">
                {task.assignee || "Unassigned"}
            </div>
            <div className="text-xs text-[#6b7280]">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No deadline"}
            </div>
            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                    <Paperclip className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
            </div>
        </div>
    );
}
