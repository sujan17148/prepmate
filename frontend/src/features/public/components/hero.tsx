import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {ArrowRight, CheckCircle, Play, Sparkles} from "lucide-react"

export default function HeroSection(){
return <div className="min-h-screen flex items-center text-center justify-center flex-col gap-5">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
          <Sparkles className="w-4 h-4" />
          AI-Powered Interview Prep
        </div>
        <h1
          className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1]"
        >
          Ace Every Interview with
          <span className="text-primary block">Voice AI</span>
        </h1>
        <p className="text-lg text-muted-foreground text-balance max-w-3xl">
          Upload your CV, practice with our AI interviewer in real-time voice
          sessions, and get actionable feedback to land your dream job.
        </p>
        <div className="flex gap-5">
          {["CV Analysis", "Voice Practice", "Instant Feedback"].map((item) => (
            <div key={item} className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>{item}</span>
            </div>
          ))}
        </div>
        <div
          className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start "
        >
          <Button size="lg" asChild>
            <Link to="/register">
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>
          <Button variant="outline" size="lg">
            <Play className="w-4 h-4" />
            Watch Demo
          </Button>
        </div>
      </div>
}