"use client";

import { Copy, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/sonner";
import { trpc } from "@/utils/trpc";

type Assist = {
  summary: string;
  nextStep: string;
  questions: string[];
  replyDraft: string;
  generatedAt: string | null;
};

export function DealAssistCard({ dealId, assist }: { dealId: string; assist: Assist | null }) {
  const utils = trpc.useUtils();
  const summarize = trpc.crm.dealWorkflow.summarize.useMutation({
    onSuccess: () => utils.crm.dealWorkflow.detail.invalidate({ id: dealId }),
    onError: (error) => toast.error(error.message || "Zepo could not write a summary."),
  });

  const copyDraft = async () => {
    if (!assist?.replyDraft) return;
    try {
      await navigator.clipboard.writeText(assist.replyDraft);
      toast.success("Reply draft copied. Check it before you send it.");
    } catch {
      toast.error("Could not copy. Select the text and copy it instead.");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-sm">Zepo summary</CardTitle>
          <CardDescription className="text-xs">
            A summary, questions to ask and a reply draft. Zepo never sends anything; check prices and
            dates yourself.
          </CardDescription>
        </div>
        <Button size="sm" variant="outline" disabled={summarize.isPending} onClick={() => summarize.mutate({ id: dealId })}>
          <FileText className="mr-2 h-4 w-4" />
          {summarize.isPending ? "Writing…" : assist ? "Write again" : "Summarise"}
        </Button>
      </CardHeader>
      {assist ? (
        <CardContent className="flex flex-col gap-3 text-xs">
          <p>{assist.summary}</p>
          <p>
            <span className="font-medium">Next step: </span>
            {assist.nextStep}
          </p>
          {assist.questions.length > 0 ? (
            <div>
              <p className="font-medium">Questions to ask</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {assist.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {assist.replyDraft ? (
            <div>
              <div className="flex items-center justify-between">
                <p className="font-medium">Reply draft</p>
                <Button size="sm" variant="ghost" onClick={() => void copyDraft()}>
                  <Copy className="mr-2 h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
              <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded bg-muted/50 p-3 font-sans">
                {assist.replyDraft}
              </pre>
            </div>
          ) : null}
          {assist.generatedAt ? (
            <p className="text-muted-foreground">
              Written{" "}
              {new Date(assist.generatedAt).toLocaleString("en-KE", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Africa/Nairobi",
              })}
            </p>
          ) : null}
        </CardContent>
      ) : null}
    </Card>
  );
}
