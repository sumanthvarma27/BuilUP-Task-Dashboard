"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { getMeetingDetails, updateMeetingNotes } from "@/app/actions/project";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { CalendarIcon, Clock, MapPin } from "lucide-react";

export function MeetingSheet() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const meetingId = searchParams.get("meetingId");
    const [meeting, setMeeting] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);

    const isOpen = !!meetingId;

    useEffect(() => {
        if (meetingId) {
            setLoading(true);
            getMeetingDetails(meetingId).then((data) => {
                setMeeting(data);
                if (data?.notes) setNotes(data.notes);
                setLoading(false);
            });
        } else {
            setMeeting(null);
            setNotes("");
        }
    }, [meetingId]);

    const handleClose = () => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("meetingId");
        router.push(`?${params.toString()}`);
    };

    const handleSaveNotes = async () => {
        if (!meetingId) return;
        setSaving(true);
        try {
            await updateMeetingNotes(meetingId, notes);
        } catch (error) {
            console.error("Failed to save notes", error);
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <SheetContent side="right" className="w-[400px] sm:w-[540px] flex flex-col p-0 gap-0">
                {loading || !meeting ? (
                    <div className="p-8 flex items-center justify-center h-full">
                        <span className="text-muted-foreground">Loading meeting details...</span>
                    </div>
                ) : (
                    <>
                        <div className="p-6 border-b">
                            <SheetTitle className="text-xl mb-1">{meeting.title}</SheetTitle>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                    <CalendarIcon className="w-3.5 h-3.5" />
                                    <span>{format(new Date(meeting.date), "PPP")}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>{format(new Date(meeting.date), "h:mm a")}</span>
                                </div>
                            </div>
                        </div>

                        <ScrollArea className="flex-1">
                            <div className="p-6 space-y-6">
                                <div className="space-y-3">
                                    <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Meeting Notes</h3>
                                    <Textarea
                                        placeholder="Add meeting notes, agenda, or key takeaways..."
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        className="min-h-[300px] text-sm leading-relaxed"
                                    />
                                    <div className="flex justify-end">
                                        <Button onClick={handleSaveNotes} disabled={saving}>
                                            {saving ? "Saving..." : "Save Notes"}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </ScrollArea>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
