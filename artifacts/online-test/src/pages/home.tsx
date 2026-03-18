import { Link } from "wouter";
import { useGetSubjects } from "@workspace/api-client-react";
import { BookOpen, BookText, Loader2, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function Home() {
  const { data: subjects, isLoading } = useGetSubjects();

  return (
    <div className="space-y-12">
      <div className="relative rounded-3xl overflow-hidden bg-primary shadow-xl shadow-primary/20 h-64 sm:h-80 flex items-center">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Hero" 
          className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-transparent" />
        <div className="relative z-10 px-8 sm:px-16 w-full max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white tracking-tight leading-tight"
          >
            Explore Subjects & <br />Master Your Tests
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-lg text-primary-foreground/90 font-medium max-w-xl"
          >
            Choose from our curated topics and test your knowledge interactively.
          </motion.p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <BookText className="w-6 h-6 text-primary" />
            Available Subjects
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary/50" />
          </div>
        ) : subjects?.length === 0 ? (
          <div className="text-center py-20 bg-secondary/50 rounded-3xl border border-dashed border-border">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold">No subjects yet</h3>
            <p className="text-muted-foreground mt-1">Check back later for new content.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects?.map((subject, idx) => (
              <motion.div
                key={subject.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link href={`/subjects/${subject.id}`} className="block h-full">
                  <Card className="h-full p-6 hover:shadow-xl hover:border-primary/50 hover:-translate-y-1 transition-all duration-300 group cursor-pointer border border-border/50 bg-card">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors text-primary">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-foreground">{subject.name}</h3>
                    <p className="text-muted-foreground line-clamp-2 text-sm mb-6 flex-1">
                      {subject.description || "Explore topics and questions in this subject area."}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/40">
                      <span className="text-sm font-medium bg-secondary text-secondary-foreground px-3 py-1 rounded-full">
                        {subject.topicCount} Topics
                      </span>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors group-hover:translate-x-1" />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
