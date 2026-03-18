import { useState, useRef } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useGetQuestions, useCreateQuestion } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { ArrowLeft, Plus, Image as ImageIcon, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

export default function AdminQuestions() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  if (!user?.isAdmin) {
    setLocation("/");
    return null;
  }

  const [, params] = useRoute("/admin/questions/new/:topicId");
  const topicId = parseInt(params?.topicId || "0");

  const { data: questions, isLoading, refetch } = useGetQuestions(topicId);
  const { mutateAsync: createQuestion, isPending } = useCreateQuestion();

  const [text, setText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctOption, setCorrectOption] = useState(1);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (options.some(opt => !opt.trim())) {
      setErrorMsg("All 4 options must be filled.");
      return;
    }

    try {
      await createQuestion({
        topicId,
        data: {
          text,
          option1: options[0],
          option2: options[1],
          option3: options[2],
          option4: options[3],
          correctOption,
          image: imageFile || undefined
        }
      });
      
      // Reset form
      setText("");
      setOptions(["", "", "", ""]);
      setCorrectOption(1);
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      refetch();
      
    } catch (err) {
      setErrorMsg("Failed to create question. Please check all fields.");
    }
  };

  const updateOption = (index: number, val: string) => {
    const newOptions = [...options];
    newOptions[index] = val;
    setOptions(newOptions);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Link href="/admin" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold">Manage Questions</h1>
      </div>

      <Card className="p-6 md:p-8 rounded-3xl border-border bg-card shadow-sm">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-border pb-4">
          <Plus className="w-5 h-5 text-primary" /> Add New Question
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {errorMsg && (
            <div className="bg-destructive/10 text-destructive p-3 rounded-lg text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {errorMsg}
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-base">Question Text</Label>
            <Textarea 
              required 
              value={text} 
              onChange={e => setText(e.target.value)} 
              placeholder="Enter the question here..." 
              className="min-h-[100px] text-base resize-y"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-base flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-muted-foreground" /> Optional Image
            </Label>
            <Input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef}
              onChange={e => setImageFile(e.target.files?.[0] || null)}
              className="cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
            />
          </div>

          <div className="space-y-4 pt-4">
            <Label className="text-base">Answer Options & Correct Answer</Label>
            <p className="text-sm text-muted-foreground mb-4">Provide 4 options and select the correct one.</p>
            
            <div className="grid gap-4">
              {[1, 2, 3, 4].map((num, idx) => (
                <div 
                  key={num} 
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${correctOption === num ? 'border-primary bg-primary/5' : 'border-border/60 bg-background'}`}
                >
                  <button 
                    type="button"
                    onClick={() => setCorrectOption(num)}
                    className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${correctOption === num ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:bg-secondary/80'}`}
                  >
                    {correctOption === num ? <CheckCircle2 className="w-5 h-5" /> : String.fromCharCode(64 + num)}
                  </button>
                  <Input 
                    required 
                    value={options[idx]}
                    onChange={e => updateOption(idx, e.target.value)}
                    placeholder={`Option ${num}`}
                    className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 px-0"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-border">
            <Button type="submit" size="lg" disabled={isPending} className="w-full sm:w-auto font-semibold rounded-xl px-8">
              {isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
              Create Question
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-4 pt-8">
        <h3 className="text-xl font-bold border-b border-border pb-2">Existing Questions ({questions?.length || 0})</h3>
        {isLoading ? (
          <div className="py-10 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary/50" /></div>
        ) : (
          <div className="grid gap-4">
            {questions?.map((q, i) => (
              <Card key={q.id} className="p-5 bg-card/50">
                <div className="flex gap-4">
                  <div className="font-bold text-muted-foreground w-6">{i + 1}.</div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground mb-3">{q.text}</p>
                    {q.imageUrl && <img src={q.imageUrl} alt="Ref" className="h-20 rounded mb-3 border" />}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      {[1, 2, 3, 4].map((optNum) => (
                        <div key={optNum} className={`p-2 rounded flex items-center gap-2 ${q.correctOption === optNum ? 'bg-green-500/10 text-green-700 font-medium' : 'bg-secondary/50 text-muted-foreground'}`}>
                          <span className="opacity-50">{String.fromCharCode(64 + optNum)}.</span> 
                          {q[`option${optNum}` as keyof typeof q]}
                          {q.correctOption === optNum && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
