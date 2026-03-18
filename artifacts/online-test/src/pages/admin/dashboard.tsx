import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetSubjects, useCreateSubject, useCreateTopic } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { LayoutDashboard, Plus, FolderPlus, Settings, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user?.isAdmin) {
    setLocation("/");
    return null;
  }

  const { data: subjects, isLoading, refetch: refetchSubjects } = useGetSubjects();
  const { mutate: createSubject, isPending: isCreatingSub } = useCreateSubject();
  const { mutate: createTopic, isPending: isCreatingTop } = useCreateTopic();

  const [newSubName, setNewSubName] = useState("");
  const [newSubDesc, setNewSubDesc] = useState("");
  const [isSubOpen, setIsSubOpen] = useState(false);

  const [activeSubId, setActiveSubId] = useState<number | null>(null);
  const [newTopicName, setNewTopicName] = useState("");
  const [isTopOpen, setIsTopOpen] = useState(false);

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    createSubject({ data: { name: newSubName, description: newSubDesc } }, {
      onSuccess: () => {
        setIsSubOpen(false);
        setNewSubName("");
        setNewSubDesc("");
        refetchSubjects();
      }
    });
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubId) return;
    createTopic({ subjectId: activeSubId, data: { name: newTopicName } }, {
      onSuccess: () => {
        setIsTopOpen(false);
        setNewTopicName("");
        refetchSubjects(); // Simple way to refresh counts, ideally we'd fetch topic details individually or invalidate
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <Settings className="w-8 h-8 text-primary" /> Admin Panel
          </h1>
          <p className="text-muted-foreground mt-1">Manage subjects, topics, and questions.</p>
        </div>

        <Dialog open={isSubOpen} onOpenChange={setIsSubOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-lg shadow-primary/20"><Plus className="w-4 h-4 mr-2" /> Add Subject</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Create New Subject</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSubject} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Subject Name</Label>
                <Input required value={newSubName} onChange={e => setNewSubName(e.target.value)} placeholder="e.g. Mathematics" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={newSubDesc} onChange={e => setNewSubDesc(e.target.value)} placeholder="Brief description..." />
              </div>
              <Button type="submit" disabled={isCreatingSub} className="w-full">
                {isCreatingSub ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Subject"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isTopOpen} onOpenChange={setIsTopOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Add Topic</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateTopic} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Topic Name</Label>
              <Input required value={newTopicName} onChange={e => setNewTopicName(e.target.value)} placeholder="e.g. Algebra Basics" />
            </div>
            <Button type="submit" disabled={isCreatingTop} className="w-full">
              {isCreatingTop ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Topic"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary/50" /></div>
      ) : (
        <div className="grid gap-6">
          {subjects?.map(sub => (
            <Card key={sub.id} className="p-6 border-border bg-card shadow-sm rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-primary/10 text-primary p-2 rounded-lg"><LayoutDashboard className="w-5 h-5" /></div>
                  <h3 className="text-xl font-bold">{sub.name}</h3>
                </div>
                <p className="text-muted-foreground text-sm max-w-2xl">{sub.description}</p>
                <div className="mt-4 flex gap-4 text-sm font-medium">
                  <span className="bg-secondary px-3 py-1 rounded-full text-secondary-foreground">{sub.topicCount} Topics</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="rounded-xl" onClick={() => { setActiveSubId(sub.id); setIsTopOpen(true); }}>
                  <FolderPlus className="w-4 h-4 mr-2" /> Add Topic
                </Button>
                <Link href={`/subjects/${sub.id}`}>
                  <Button variant="secondary" className="rounded-xl w-full sm:w-auto">Manage Topics</Button>
                </Link>
              </div>
            </Card>
          ))}
          {subjects?.length === 0 && (
            <div className="text-center py-20 bg-secondary/50 rounded-2xl border border-dashed border-border">
              <p className="text-muted-foreground">No subjects found. Create one to get started.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
