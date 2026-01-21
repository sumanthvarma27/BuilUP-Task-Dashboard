import Link from "next/link"
import { LayoutDashboard, Calendar, ClipboardList, Settings, ArrowLeft } from "lucide-react"

export default async function DashboardLayout({
    children,
    params,
}: {
    children: React.ReactNode
    params: Promise<{ projectId: string }>
}) {
    const { projectId } = await params;
    return (
        <div className="flex min-h-screen w-full bg-[#fbfbfc]">
            {/* Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r bg-white sm:flex">
                <div className="flex h-16 items-center px-6 border-b">
                    <Link href="/" className="flex items-center gap-2 font-bold text-[#111827] text-lg">
                        <div className="w-8 h-8 bg-[#0070f3] rounded-lg flex items-center justify-center text-white">
                            <LayoutDashboard className="h-5 w-5" />
                        </div>
                        <span>BuildUP</span>
                    </Link>
                </div>

                <div className="flex flex-col flex-1 gap-1 px-3 py-6">
                    <div className="px-3 mb-2 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.1em]">
                        Workspace
                    </div>
                    <Link
                        href={`/dashboard/${projectId}`}
                        className="flex items-center gap-3 rounded-lg bg-[#f0f7ff] px-3 py-2.5 text-[13px] font-medium text-[#0070f3] transition-all"
                    >
                        <LayoutDashboard className="h-4 w-4" />
                        Project Overview
                    </Link>

                    <div className="mt-8 px-3 mb-2 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.1em]">
                        Configuration
                    </div>
                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-[#4b5563] transition-all hover:bg-[#f9fafb] hover:text-[#111827]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Exit Project
                    </Link>
                </div>

                <div className="p-4 border-t">
                    <div className="flex items-center gap-3 px-3 py-2">
                        <div className="w-8 h-8 rounded-full bg-[#e5e7eb] flex items-center justify-center text-[10px] font-bold text-[#4b5563]">
                            SV
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-semibold text-[#111827]">Sumanth Varma</span>
                            <span className="text-[10px] text-muted-foreground">Admin</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex flex-col sm:pl-60 w-full overflow-hidden">
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}
