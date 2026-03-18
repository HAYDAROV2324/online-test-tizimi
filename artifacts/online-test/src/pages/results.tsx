import { useGetResults } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Trophy, CheckCircle, HelpCircle, Calendar, GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Results() {
  const { data: results, isLoading } = useGetResults();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <Trophy className="w-8 h-8 text-primary" /> 
            My Learning Journey
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">Track your progress and test scores.</p>
        </div>
      </div>

      {!results || results.length === 0 ? (
        <div className="text-center py-20 bg-secondary/50 rounded-3xl border border-dashed border-border">
          <GraduationCap className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-40" />
          <h2 className="text-xl font-bold mb-2">No tests completed yet</h2>
          <p className="text-muted-foreground mb-6">Start exploring subjects to take your first test.</p>
          <Link href="/">
            <Button size="lg" className="rounded-xl">Browse Subjects</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map((result, idx) => {
            const percentage = Math.round((result.correctAnswers / result.totalQuestions) * 100) || 0;
            const isGood = percentage >= 70;
            const isOk = percentage >= 40 && percentage < 70;
            
            return (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="p-6 hover:shadow-lg transition-shadow border-border/50 bg-card rounded-2xl h-full flex flex-col">
                  <div className="mb-4">
                    <div className="text-sm font-bold text-primary uppercase tracking-wider mb-1">
                      {result.subjectName}
                    </div>
                    <h3 className="text-xl font-bold text-foreground line-clamp-1">{result.topicName}</h3>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-col">
                      <span className="text-4xl font-black text-foreground">
                        {percentage}%
                      </span>
                      <span className="text-sm text-muted-foreground">Final Score</span>
                    </div>
                    
                    <div className="flex items-center justify-center w-16 h-16 rounded-full bg-secondary">
                      {isGood ? (
                        <Trophy className="w-8 h-8 text-green-500" />
                      ) : isOk ? (
                        <CheckCircle className="w-8 h-8 text-yellow-500" />
                      ) : (
                        <HelpCircle className="w-8 h-8 text-destructive" />
                      )}
                    </div>
                  </div>

                  <Progress 
                    value={percentage} 
                    className="h-2 mb-6" 
                    indicatorClassName={isGood ? 'bg-green-500' : isOk ? 'bg-yellow-500' : 'bg-destructive'}
                  />

                  <div className="mt-auto grid grid-cols-2 gap-4 border-t border-border/40 pt-4 text-sm">
                    <div className="flex items-center text-muted-foreground font-medium">
                      <CheckCircle className="w-4 h-4 mr-2 text-primary" />
                      {result.correctAnswers} / {result.totalQuestions} Correct
                    </div>
                    <div className="flex items-center text-muted-foreground font-medium justify-end">
                      <Calendar className="w-4 h-4 mr-2" />
                      {format(new Date(result.createdAt), 'MMM d, yyyy')}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
