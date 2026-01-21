"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Task = {
    id: string;
    title: string;
    dueDate: Date | null;
    status: string;
};

export function CalendarView({ tasks }: { tasks: Task[] }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const jumpToToday = () => setCurrentMonth(new Date());

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return (
        <div className="h-full flex flex-col bg-white p-4 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-800">
                        {format(currentMonth, "MMMM yyyy")}
                    </h2>
                    <div className="flex items-center rounded-md border bg-white shadow-sm">
                        <Button variant="ghost" size="icon" onClick={prevMonth} className="h-7 w-7">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={jumpToToday} className="h-7 px-2 text-xs font-normal">
                            Today
                        </Button>
                        <Button variant="ghost" size="icon" onClick={nextMonth} className="h-7 w-7">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-t-lg overflow-hidden">
                {weekDays.map(day => (
                    <div key={day} className="bg-slate-50 py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        {day}
                    </div>
                ))}
            </div>

            <div className="flex-1 grid grid-cols-7 grid-rows-5 gap-px bg-slate-200 border-x border-b border-slate-200 rounded-b-lg overflow-hidden">
                {days.map((day, dayIdx) => {
                    const dayTasks = tasks.filter(task =>
                        task.dueDate && isSameDay(new Date(task.dueDate), day)
                    );

                    return (
                        <div
                            key={day.toString()}
                            className={cn(
                                "bg-white p-2 min-h-[100px] flex flex-col gap-1 transition-colors hover:bg-slate-50",
                                !isSameMonth(day, monthStart) && "bg-slate-50 text-gray-400"
                            )}
                        >
                            <div className="flex justify-between items-start">
                                <span className={cn(
                                    "text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full",
                                    isSameDay(day, new Date()) && "bg-blue-600 text-white"
                                )}>
                                    {format(day, dateFormat)}
                                </span>
                            </div>
                            <div className="flex flex-col gap-1 overflow-y-auto max-h-[100px]">
                                {dayTasks.map(task => (
                                    <div
                                        key={task.id}
                                        className={cn(
                                            "text-[10px] truncate px-1.5 py-0.5 rounded border border-l-2 font-medium bg-blue-50 border-blue-200 border-l-blue-500 text-blue-700",
                                            task.status === 'done' && "bg-green-50 border-green-200 border-l-green-500 text-green-700 decoration-slate-400"
                                        )}
                                    >
                                        {task.title}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
