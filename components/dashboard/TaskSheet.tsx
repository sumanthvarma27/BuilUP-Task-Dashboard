"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getTaskDetails, addComment, updateTaskDates } from "@/app/actions/project";
import { uploadDocument } from "@/app/actions/documents";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, FileText, Paperclip, User, Loader2 } from "lucide-react";
import { StatusDropdown } from "./StatusDropdown";
import { cn } from "@/lib/utils";

export function TaskSheet() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const taskId = searchParams.get("taskId");
    const [task, setTask] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [comment, setComment] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isOpen = !!taskId;

    const fetchTask = async (id: string) => {
        setLoading(true);
        try {
            const data = await getTaskDetails(id);
            setTask(data);
        } catch (error) {
            console.error("Failed to fetch task", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (taskId) {
            fetchTask(taskId);
        } else {
            setTask(null);
        }
    }, [taskId]);

    const handleClose = () => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("taskId");
        router.push(`?${params.toString()}`);
    };

    const handleAddComment = async () => {
        if (!comment.trim() || !taskId) return;
        await addComment(taskId, comment);
        setComment("");
        const updated = await getTaskDetails(taskId);
        setTask(updated);
    };

    const handleDateSelect = async (date: Date | undefined) => {
        if (!taskId || !date) return;
        await updateTaskDates(taskId, undefined, date); // Update due date
        const updated = await getTaskDetails(taskId);
        setTask(updated);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !taskId) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("taskId", taskId);
        // Project ID will be inferred in the backend

        try {
            await uploadDocument(formData);
            const updated = await getTaskDetails(taskId);
            setTask(updated);
        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to upload document");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    if (!isOpen) return null;

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <SheetContent side="right" className="w-[400px] sm:w-[540px] flex flex-col p-0 gap-0">
                {loading || !task ? (
                    <div className="p-8 flex items-center justify-center h-full">
                        <span className="text-muted-foreground">Loading task details...</span>
                    </div>
                ) : (
                    <>
                        <div className="p-6 border-b">
                            <div className="flex items-center gap-2 mb-4">
                                <StatusDropdown taskId={task.id} initialStatus={task.status} />
                                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold border px-2 py-0.5 rounded">
                                    {task.priority || 'Medium'} Priority
                                </span>
                            </div>
                            <SheetTitle className="text-xl">{task.title}</SheetTitle>
                        </div>

                        <Tabs defaultValue="overview" className="flex-1 flex flex-col overflow-hidden">
                            <div className="px-6 border-b">
                                <TabsList className="w-full justify-start h-12 bg-transparent p-0">
                                    <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4">
                                        Overview
                                    </TabsTrigger>
                                    <TabsTrigger value="documents" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4">
                                        Documents ({task.documents?.length || 0})
                                    </TabsTrigger>
                                    <TabsTrigger value="comments" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4">
                                        Comments ({task.comments?.length || 0})
                                    </TabsTrigger>
                                </TabsList>
                            </div>

                            <ScrollArea className="flex-1">
                                <div className="p-6">
                                    <TabsContent value="overview" className="mt-0 space-y-6">
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Description</h3>
                                            <p className="text-sm leading-relaxed text-[#374151]">
                                                {task.description || "No description provided."}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <h3 className="text-xs font-medium text-muted-foreground uppercase">Assignee</h3>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                                                        {task.assignee ? task.assignee[0] : <User className="w-3 h-3" />}
                                                    </div>
                                                    <span className="text-sm font-medium">{task.assignee || "Unassigned"}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="text-xs font-medium text-muted-foreground uppercase">Due Date</h3>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-full justify-start text-left font-normal",
                                                                !task.dueDate && "text-muted-foreground"
                                                            )}
                                                        >
                                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                                            {task.dueDate ? format(new Date(task.dueDate), "PPP") : <span>Pick a date</span>}
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0">
                                                        <Calendar
                                                            mode="single"
                                                            selected={task.dueDate ? new Date(task.dueDate) : undefined}
                                                            onSelect={handleDateSelect}
                                                            initialFocus
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                            </div>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="documents" className="mt-0">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-sm font-medium">Attachments</h3>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    ref={fileInputRef}
                                                    onChange={handleFileUpload}
                                                />
                                                <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                                                    {isUploading ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : <Paperclip className="w-3 h-3 mr-2" />}
                                                    {isUploading ? "Uploading..." : "Add File"}
                                                </Button>
                                            </div>
                                        </div>
                                        {task.documents?.length === 0 ? (
                                            <div className="text-center py-8 border rounded-lg border-dashed">
                                                <p className="text-sm text-muted-foreground">No documents attached</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {task.documents?.map((doc: any) => (
                                                    <div key={doc.id} className="flex items-center gap-3 p-3 border rounded-lg bg-white">
                                                        <div className="h-8 w-8 bg-slate-100 rounded flex items-center justify-center">
                                                            <FileText className="w-4 h-4 text-slate-500" />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium truncate hover:underline hover:text-blue-600 block">
                                                                {doc.name}
                                                            </a>
                                                            <p className="text-xs text-muted-foreground">{doc.type}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </TabsContent>

                                    <TabsContent value="comments" className="mt-0">
                                        <div className="space-y-6">
                                            <div className="space-y-4">
                                                {task.comments?.map((comment: any) => (
                                                    <div key={comment.id} className="flex gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">
                                                            {comment.userName[0]}
                                                        </div>
                                                        <div className="space-y-1">
                                                            <div className="flex items-baseline gap-2">
                                                                <span className="text-sm font-medium">{comment.userName}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {new Date(comment.createdAt).toLocaleDateString()}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-[#374151]">{comment.content}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="space-y-2 pt-4 border-t">
                                                <Textarea
                                                    placeholder="Write a comment..."
                                                    value={comment}
                                                    onChange={(e) => setComment(e.target.value)}
                                                    className="resize-none min-h-[80px]"
                                                />
                                                <div className="flex justify-end">
                                                    <Button size="sm" onClick={handleAddComment}>Post Comment</Button>
                                                </div>
                                            </div>
                                        </div>
                                    </TabsContent>
                                </div>
                            </ScrollArea>
                        </Tabs>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
