'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function uploadDocument(formData: FormData) {
    const file = formData.get('file') as File;
    const taskId = formData.get('taskId') as string;
    const projectId = formData.get('projectId') as string;

    if (!file) {
        throw new Error('No file provided');
    }

    // Ensure uploads directory exists
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    try {
        await mkdir(uploadsDir, { recursive: true });
    } catch (e) {
        console.error('Error creating uploads directory', e);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create a unique filename to avoid collisions
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = file.name.replace(/[^a-zA-Z0-9.-]/g, ''); // Sanitize
    const finalFilename = `${uniqueSuffix}-${filename}`;
    const filepath = join(uploadsDir, finalFilename);

    await writeFile(filepath, buffer);
    const publicUrl = `/uploads/${finalFilename}`;

    // Create Document record
    // If we have a taskId, we need to find the project ID if not provided, 
    // but the schema says Document belongs to Project.
    // If projectId is not provided, we must find it from the task.

    let finalProjectId = projectId;

    if (!finalProjectId && taskId) {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { section: true }
        });
        if (task) {
            finalProjectId = task.section.projectId;
        }
    }

    if (!finalProjectId) {
        throw new Error("Project ID is required");
    }

    await prisma.document.create({
        data: {
            name: file.name,
            url: publicUrl,
            type: 'FILE', // You could infer this from extension
            taskId: taskId || null,
            projectId: finalProjectId
        }
    });

    // Revalidate the path to reflect the new document
    revalidatePath('/');
    return { success: true };
}
