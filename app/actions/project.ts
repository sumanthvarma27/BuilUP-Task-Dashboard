'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createProject(formData: FormData) {
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;

    const project = await prisma.project.create({
        data: {
            name,
            description,
            sections: {
                create: [
                    { title: 'Research' },
                    { title: 'Design' },
                    { title: 'Permits' },
                    { title: 'Budgets' },
                    { title: 'Vendors' },
                    { title: 'Construction' },
                ]
            }
        },
        include: {
            sections: true
        }
    });

    revalidatePath('/');
}

export async function getProjects() {
    return await prisma.project.findMany({
        include: {
            sections: {
                include: {
                    tasks: true
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
}

export async function createTask(formData: FormData) {
    const title = formData.get('title') as string;
    const sectionId = formData.get('sectionId') as string;

    await prisma.task.create({
        data: {
            title,
            sectionId,
            status: 'new'
        }
    });

    revalidatePath('/');
}

export async function updateTaskStatus(taskId: string, status: string) {
    await prisma.task.update({
        where: { id: taskId },
        data: { status }
    });
    revalidatePath('/');
}

export async function getTaskDetails(taskId: string) {
    return await prisma.task.findUnique({
        where: { id: taskId },
        include: {
            documents: true,
            comments: {
                orderBy: { createdAt: 'desc' }
            }
        }
    });
}

export async function addComment(taskId: string, content: string, userId: string = "user-1", userName: string = "Sumanth Varma") {
    await prisma.comment.create({
        data: {
            content,
            taskId,
            userId,
            userName
        }
    });
    revalidatePath('/');
}

export async function updateTaskDates(taskId: string, startDate?: Date, dueDate?: Date) {
    await prisma.task.update({
        where: { id: taskId },
        data: {
            startDate: startDate,
            dueDate: dueDate
        }
    });
    revalidatePath('/');
}

export async function updateTaskPriority(taskId: string, priority: string) {
    await prisma.task.update({
        where: { id: taskId },
        data: { priority }
    });
    revalidatePath('/');
}

export async function createMeeting(formData: FormData) {
    const title = formData.get('title') as string;
    const projectId = formData.get('projectId') as string;
    const dateStr = formData.get('date') as string;

    await prisma.meeting.create({
        data: {
            title,
            projectId,
            date: new Date(dateStr),
        }
    });
    revalidatePath('/');
}

export async function getMeetingDetails(meetingId: string) {
    return await prisma.meeting.findUnique({
        where: { id: meetingId }
    });
}

export async function updateMeetingNotes(meetingId: string, notes: string) {
    await prisma.meeting.update({
        where: { id: meetingId },
        data: { notes }
    });
    revalidatePath('/');
}
