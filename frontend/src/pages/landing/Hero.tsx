import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import appIcon from "@/assets/icon-2.svg"


const Hero = () => {
    return (
    <section className="relative z-10 pt-32 pb-20 px-4">
      <div className="container mx-auto text-center max-w-3xl">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-6 opacity-0 animate-fade-in">
          <img
          className="w-3.5 h-3.5"
          src={appIcon} alt="" /> Now in public beta
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-foreground leading-tight mb-6 opacity-0 animate-fade-in" style={{ animationDelay: "100ms" }}>
          Chat, Connect &{" "}
          <span className="text-primary">Grow Together</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8 opacity-0 animate-fade-in" style={{ animationDelay: "200ms" }}>
          A fresh, modern messaging platform where communities thrive. Discover rooms, meet people, and enjoy conversations in a beautifully designed space.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center opacity-0 animate-fade-in" style={{ animationDelay: "300ms" }}>
          <Link to="/chat">
            <Button size="lg" className="btn-gradient rounded-xl border-0 text-base px-8 h-12">
              Start Chatting <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Link to="/signup">
            <Button size="lg" variant="outline" className="rounded-xl text-base px-8 h-12">
              Create Account
            </Button>
          </Link>
        </div>
      </div>

      {/* Chat preview illustration */}
      <div className="container mx-auto max-w-2xl mt-16 opacity-0 animate-fade-in" style={{ animationDelay: "400ms" }}>
        <div className="glass-card-strong p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-border/40">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary">T</div>
            <div>
              <p className="text-sm font-semibold text-foreground">Team Design</p>
              <p className="text-xs text-muted-foreground">3 members online</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-secondary shrink-0 flex items-center justify-center text-xs font-semibold text-secondary-foreground">A</div>
              <div className="chat-bubble-received max-w-[70%]">
                <p className="text-sm">Hey everyone! Check out the new landing page design 🎨</p>
              </div>
            </div>
            <div className="flex gap-2.5 justify-end">
              <div className="chat-bubble-sent max-w-[70%]">
                <p className="text-sm">Looks amazing! Love the green color scheme 💚</p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-secondary shrink-0 flex items-center justify-center text-xs font-semibold text-secondary-foreground">M</div>
              <div className="chat-bubble-received max-w-[70%]">
                <p className="text-sm">The glassmorphism effect is beautiful ✨</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    )
}

export default Hero;