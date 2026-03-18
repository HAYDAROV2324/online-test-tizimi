import { useRoute, Link } from "wouter";
import { useGetSubject } from "@workspace/api-client-react";
import { BookOpen, ChevronLeft, LayoutList, PlayCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SubjectDetail() {
  const [, params] = useRoute("/subjects/:id");
  const subjectId = parseInt(params?.id || "0");
  
  const { data: subject, isLoading, error } = useGetSubject(subjectId);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex justify-center items-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary/50" />
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-destructive mb-2">Subject Not Found</h2>
        <Link href="/">
          <Button variant="outline"><ChevronLeft className="w-4 h-4 mr-2" /> Back to Subjects</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> Back to all subjects
        </Link>
        <div className="bg-gradient-to-br from-secondary to-background border border-border p-8 rounded-3xl shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-primary/10 p-3 rounded-2xl">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">{subject.name}</h1>
          </div>
          {subject.description && (
            <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed">
              {subject.description}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-display font-bold flex items-center gap-2 px-2">
          <LayoutList className="w-6 h-6 text-primary" />
          Topics to Master
        </h2>

        {subject.topics.length === 0 ? (
          <div className="text-center py-16 bg-secondary/30 rounded-2xl border border-dashed border-border">
            <p className="text-muted-foreground">No topics have been added to this subject yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {subject.topics.map((topic) => (
              <Card key={topic.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md transition-shadow bg-card">
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-1">{topic.name}</h3>
                  <p className="text-sm font-medium text-muted-foreground bg-secondary inline-flex px-2 py-1 rounded-md">
                    {topic.questionCount} Questions Available
                  </p>
                </div>
                
                <Link href={`/test/${topic.id}`}>
                  <Button 
                    disabled={topic.questionCount === 0}
                    className="w-full sm:w-auto font-semibold rounded-xl"
                  >
                    <PlayCircle className="w-4 h-4 mr-2" />
                    {topic.questionCount > 0 ? "Start Test" : "No Questions"}
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
