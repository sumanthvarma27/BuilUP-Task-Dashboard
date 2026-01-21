import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { createTask, updateTaskStatus } from "@/app/actions/project";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Plus, CheckCircle2, Circle, FileText, Paperclip, MoreHorizontal } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ClientTaskInteractions } from "@/components/dashboard/ClientTaskInteractions";
import { StatusDropdown } from "@/components/dashboard/StatusDropdown";
import { TaskSheet } from "@/components/dashboard/TaskSheet";
import { BoardView } from "@/components/dashboard/BoardView";
import { CalendarView } from "@/components/dashboard/CalendarView";
import { TaskRow } from "@/components/dashboard/TaskRow";
import Link from "next/link";
import { DocumentUploadButton } from "@/components/dashboard/DocumentUploadButton";
import { MeetingDialog } from "@/components/dashboard/MeetingDialog";
import { MeetingSheet } from "@/components/dashboard/MeetingSheet";

export default async function ProjectDashboard({
    params,
    searchParams
}: {
    params: Promise<{ projectId: string }>,
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const { projectId } = await params;
    const { view = 'Table' } = await searchParams;

    // Normalize view string
    const currentView = Array.isArray(view) ? view[0] : view;

    const project: any = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
            sections: {
                include: {
                    tasks: {
                        orderBy: { createdAt: 'asc' },
                        include: { documents: true, comments: true }
                    }
                },
                orderBy: { order: 'asc' }
            },
            documents: true,
            meetings: {
                orderBy: { date: 'asc' }
            }
        }
    } as any);

    if (!project) {
        return <div>Project not found</div>;
    }

    // Flatten tasks for Board View
    const allTasks = project.sections.flatMap((section: any) =>
        section.tasks.map((task: any) => ({
            ...task,
            section: { title: section.title },
            // Ensure properties match BoardView expectation map
            priority: task.priority || 'medium',
        }))
    );

    return (
        <div className="flex flex-col h-full bg-[#fbfbfc]">
            {/* Project Header */}
            <div className="px-8 pt-6 pb-2 border-b bg-white">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                    <span>Projects</span>
                    <span className="text-[10px]">/</span>
                    <span className="font-medium text-foreground">{project.name}</span>
                </div>

                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">{project.name}</h1>
                    <div className="flex gap-3">
                        <Button variant="outline" className="h-9 px-4 text-xs font-medium border-[#e5e7eb] hover:bg-[#f9fafb]">
                            Invite
                        </Button>
                        <Button className="h-9 px-4 text-xs font-medium bg-[#0070f3] hover:bg-[#0060d3] text-white">
                            New Task
                        </Button>
                    </div>
                </div>

                {/* View Tabs */}
                <div className="flex items-center gap-8 -mb-[1px]">
                    {['Table', 'Board', 'Calendar', 'Gantt Chart', 'Documents', 'Meetings'].map((v) => (
                        <Link
                            key={v}
                            href={`?view=${v}`}
                            className={cn(
                                "pb-3 text-xs font-medium border-b-2 transition-colors",
                                currentView === v
                                    ? "border-[#0070f3] text-[#0070f3]"
                                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30"
                            )}
                        >
                            {v}
                        </Link>
                    ))}
                </div>
            </div>

            {/* Summary Boxes */}
            <div className="px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'All tasks', value: allTasks.length, color: '#3b82f6' },
                    { label: 'Completed', value: allTasks.filter((t: any) => t.status === 'done').length, color: '#10b981' },
                    { label: 'In Progress', value: allTasks.filter((t: any) => t.status === 'in_progress').length, color: '#f59e0b' },
                    { label: 'Efficiency', value: '92%', color: '#8b5cf6' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl border border-[#e5e7eb] shadow-sm flex flex-col gap-1">
                        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</span>
                        <div className="flex items-end gap-2 text-2xl font-bold text-[#111827]">
                            {stat.value}
                            <div className="h-1 w-8 rounded-full mb-2" style={{ backgroundColor: stat.color }} />
                        </div>
                    </div>
                ))}
            </div>

            {/* View Content */}
            <div className="flex-1 overflow-hidden">
                {currentView === 'Board' ? (
                    <BoardView tasks={allTasks} />
                ) : currentView === 'Calendar' ? (
                    <CalendarView tasks={allTasks} />
                ) : currentView === 'Gantt Chart' ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                        <div className="bg-slate-100 p-4 rounded-full">
                            <div className="w-8 h-8 rounded bg-slate-200" />
                        </div>
                        <p>Gantt Chart module is being initialized...</p>
                    </div>
                ) : currentView === 'Documents' ? (
                    <div className="flex flex-col h-full">
                        <div className="px-8 py-4 border-b flex justify-between items-center bg-slate-50">
                            <h3 className="font-medium text-sm">Project Documents</h3>
                            <DocumentUploadButton projectId={projectId} size="sm">
                                <Paperclip className="w-3 h-3 mr-2" /> Upload File
                            </DocumentUploadButton>
                        </div>
                        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-auto content-start">
                            {project.documents && project.documents.length > 0 ? (
                                project.documents.map((doc: any) => (
                                    <Card key={doc.id} className="flex flex-col gap-3 p-4 hover:shadow-md transition-shadow cursor-pointer h-max">
                                        <div className="bg-blue-50 w-10 h-10 rounded-lg flex items-center justify-center text-blue-600">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="font-medium text-sm truncate hover:underline block" title={doc.name}>{doc.name}</a>
                                            <div className="text-xs text-muted-foreground uppercase">{doc.type}</div>
                                        </div>
                                        <div className="mt-2 pt-2 flex justify-between items-center text-xs text-muted-foreground border-t">
                                            <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                                            <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-[10px] font-medium">ACTIVE</span>
                                        </div>
                                    </Card>
                                ))
                            ) : (
                                <div className="col-span-full flex flex-col items-center justify-center py-20 text-muted-foreground">
                                    <FileText className="h-12 w-12 mb-4 opacity-20" />
                                    <p>No documents found</p>
                                    <DocumentUploadButton projectId={projectId} className="mt-4" />
                                </div>
                            )}
                        </div>
                    </div>
                ) : currentView === 'Meetings' ? (
                    <div className="p-8 overflow-auto h-full">
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
                                <h3 className="font-medium text-sm">Scheduled Meetings</h3>
                                <MeetingDialog projectId={projectId}>
                                    <Button size="sm" className="h-8">Schedule Meeting</Button>
                                </MeetingDialog>
                            </div>
                            <div className="divide-y relative">
                                {project.meetings && project.meetings.length > 0 ? (
                                    project.meetings.map((meeting: any) => (
                                        <Link
                                            key={meeting.id}
                                            href={`?view=Meetings&meetingId=${meeting.id}`}
                                            className="p-4 flex items-center justify-between hover:bg-slate-50 group transition-colors cursor-pointer"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="flex flex-col items-center justify-center bg-blue-50 text-blue-700 w-12 h-12 rounded-lg border border-blue-100">
                                                    <span className="text-xs font-bold uppercase">{format(new Date(meeting.date), "MMM")}</span>
                                                    <span className="text-lg font-bold">{format(new Date(meeting.date), "d")}</span>
                                                </div>
                                                <div>
                                                    <div className="font-medium text-[#111827]">{meeting.title}</div>
                                                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                                                        <span>{format(new Date(meeting.date), "h:mm a")}</span>
                                                        <span>•</span>
                                                        <span>{meeting.duration} min</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button variant="outline" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                View Details
                                            </Button>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="p-12 text-center text-muted-foreground text-sm">
                                        No meetings scheduled
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 h-full overflow-auto bg-[#fbfbfc] px-8 pb-8">
                        <div className="bg-white rounded-xl border border-[#e5e7eb] shadow-sm overflow-hidden min-w-max">
                            <div className="grid grid-cols-[1fr_200px_200px_150px_100px] gap-4 px-8 py-3 border-b text-[11px] font-semibold text-muted-foreground uppercase tracking-wider sticky top-0 bg-[#fbfbfc] z-10">
                                <div>Title</div>
                                <div>Status</div>
                                <div>Assignee</div>
                                <div>Due Date</div>
                                <div className="text-right">Actions</div>
                            </div>

                            <div className="divide-y divide-[#f3f4f6]">
                                {project.sections.map((section: any) => (
                                    <div key={section.id}>
                                        <div className="px-8 py-2 bg-[#f9fafb] flex items-center gap-2 text-[11px] font-bold text-muted-foreground border-y border-[#f3f4f6]">
                                            <div className="w-4 h-4 rounded-sm bg-[#e5e7eb] flex items-center justify-center text-[10px]">
                                                {section.tasks.length}
                                            </div>
                                            {section.title}
                                        </div>
                                        {section.tasks.length === 0 ? (
                                            <div className="px-6 py-4 text-xs text-muted-foreground">
                                                No tasks in this phase
                                            </div>
                                        ) : (
                                            section.tasks.map((task: any) => (
                                                <TaskRow key={task.id} task={task} />
                                            ))
                                        )}
                                        <div className="px-6 py-2 bg-white flex items-center">
                                            <AddTaskInline sectionId={section.id} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <TaskSheet />
            <MeetingSheet />
        </div>
    );
}


function AddTaskInline({ sectionId }: { sectionId: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <button className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground hover:text-[#0070f3] transition-colors">
                    <Plus className="h-3 w-3" />
                    Add task
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Task</DialogTitle>
                </DialogHeader>
                <form action={createTask}>
                    <input type="hidden" name="sectionId" value={sectionId} />
                    <div className="grid gap-4 py-4">
                        <Input id="title" name="title" placeholder="What needs to be done?" required />
                    </div>
                    <DialogFooter>
                        <Button type="submit">Create Task</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
