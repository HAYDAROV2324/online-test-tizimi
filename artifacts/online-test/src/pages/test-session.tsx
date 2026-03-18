import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useStartTest, useSubmitTest } from "@workspace/api-client-react";
import { TestSession as ITestSession } from "@workspace/api-client-react/src/generated/api.schemas";
import { Loader2, CheckCircle2, ChevronRight, HelpCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

export default function TestSession() {
  const [, params] = useRoute("/test/:topicId");
  const topicId = parseInt(params?.topicId || "0");
  const [, setLocation] = useLocation();

  const { mutateAsync: startTest, isPending: starting } = useStartTest();
  const { mutateAsync: submitTest, isPending: submitting } = useSubmitTest();

  const [session, setSession] = useState<ITestSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (topicId) {
      startTest({ data: { topicId } })
        .then(res => setSession(res))
        .catch(err => setError("Failed to load test. Please try again."));
    }
  }, [topicId, startTest]);

  if (error) {
    return (
      <div className="py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
        <h2 className="text-2xl font-bold">{error}</h2>
        <Button onClick={() => setLocation("/")}>Go Home</Button>
      </div>
    );
  }

  if (starting || !session) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium animate-pulse">Preparing your test...</p>
      </div>
    );
  }

  const questions = session.questions;
  
  if (questions.length === 0) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-bold">No questions available for this topic.</h2>
        <Button className="mt-4" onClick={() => setLocation("/")}>Go Home</Button>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const progress = ((currentIdx) / questions.length) * 100;
  const isLast = currentIdx === questions.length - 1;

  const handleSelect = (optNum: number) => {
    setAnswers(prev => ({ ...prev, [currentQ.id]: optNum }));
  };

  const handleNext = async () => {
    if (isLast) {
      const formattedAnswers = Object.entries(answers).map(([qId, sel]) => ({
        questionId: parseInt(qId),
        selectedOption: sel
      }));

      try {
        await submitTest({ data: { topicId, answers: formattedAnswers } });
        setLocation("/results");
      } catch (err) {
        setError("Failed to submit test.");
      }
    } else {
      setCurrentIdx(prev => prev + 1);
    }
  };

  const hasAnsweredCurrent = !!answers[currentQ.id];

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
            {session.topicName}
          </span>
          <span className="text-sm font-semibold text-primary">
            Question {currentIdx + 1} of {questions.length}
          </span>
        </div>
        <Progress value={progress} className="h-2 rounded-full bg-secondary" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIdx}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="p-6 md:p-10 shadow-xl border-border/50 bg-card rounded-3xl mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-snug mb-8 flex items-start gap-4">
              <span className="text-primary mt-1"><HelpCircle className="w-8 h-8" /></span>
              {currentQ.text}
            </h2>

            {currentQ.imageUrl && (
              <div className="mb-8 rounded-xl overflow-hidden border border-border bg-secondary/30 flex justify-center">
                <img src={currentQ.imageUrl} alt="Question figure" className="max-h-80 object-contain" />
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              {[1, 2, 3, 4].map((optNum) => {
                const text = currentQ[`option${optNum}` as keyof typeof currentQ] as string;
                const isSelected = answers[currentQ.id] === optNum;
                
                return (
                  <button
                    key={optNum}
                    onClick={() => handleSelect(optNum)}
                    className={`
                      w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between
                      ${isSelected 
                        ? 'border-primary bg-primary/5 shadow-md scale-[1.01]' 
                        : 'border-border/60 hover:border-primary/40 hover:bg-secondary/50 bg-background'}
                    `}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors
                        ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}
                      `}>
                        {String.fromCharCode(64 + optNum)}
                      </div>
                      <span className={`text-lg font-medium ${isSelected ? 'text-foreground' : 'text-foreground/80'}`}>
                        {text}
                      </span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-6 h-6 text-primary" />}
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="flex justify-end">
            <Button 
              size="lg"
              disabled={!hasAnsweredCurrent || submitting}
              onClick={handleNext}
              className="h-14 px-8 text-lg font-semibold rounded-xl bg-primary shadow-lg shadow-primary/20 hover:shadow-primary/30"
            >
              {submitting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : isLast ? (
                "Submit Assessment"
              ) : (
                <>Next Question <ChevronRight className="w-5 h-5 ml-2" /></>
              )}
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
