import { getProjects, createProject } from "@/app/actions/project";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, ArrowRight, LayoutDashboard, Calendar, ClipboardList, Settings } from "lucide-react";
import Link from "next/link";

export default async function Home() {
  const projects = await getProjects();

  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Sidebar */}
      <div className="hidden border-r bg-muted/40 md:block md:w-64 lg:w-72">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <LayoutDashboard className="h-6 w-6" />
              <span className="">BuildUP</span>
            </Link>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              <Link
                href="#"
                className="flex items-center gap-3 rounded-lg bg-muted px-3 py-2 text-primary transition-all hover:text-primary"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                href="#"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <ClipboardList className="h-4 w-4" />
                Waitlist / Tasks
              </Link>
              <Link
                href="#"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <Calendar className="h-4 w-4" />
                Schedule
              </Link>
              <Link
                href="#"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Your Projects</h2>
            <form action={createProject} className="flex gap-2">
              <Input name="name" placeholder="New Project Name" className="w-64" required />
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" /> Create Project
              </Button>
            </form>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.length === 0 ? (
              <div className="col-span-full text-center py-10 text-muted-foreground">
                No projects yet. Create one to get started!
              </div>
            ) : (
              projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function ProjectCard({ project }: { project: any }) {
  // Calculate total progress across all sections
  const totalTasks = project.sections.reduce((acc: number, section: any) => acc + section.tasks.length, 0);
  const completedTasks = project.sections.reduce((acc: number, section: any) =>
    acc + section.tasks.filter((t: any) => t.status === 'done').length, 0
  );

  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-bold">
          <Link href={`/dashboard/${project.id}`} className="hover:underline">
            {project.name}
          </Link>
        </CardTitle>
        <Link href={`/dashboard/${project.id}`}>
          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
        </Link>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-4">
          {project.description || "Renovation project"}
        </p>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {project.sections.slice(0, 3).map((section: any) => (
            <div key={section.id} className="text-xs bg-secondary px-2 py-1 rounded-md text-secondary-foreground">
              {section.title}
            </div>
          ))}
          {project.sections.length > 3 && (
            <div className="text-xs bg-secondary px-2 py-1 rounded-md text-secondary-foreground">
              +{project.sections.length - 3} more
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
