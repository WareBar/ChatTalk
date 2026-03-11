import { Link } from "react-router-dom"
import { Button } from "./ui/button"
import { ArrowRight } from "lucide-react"

const Cta = () => {
    return (
    <section className="relative z-10 py-20 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="glass-card-strong p-10 text-center space-y-6">
          <h2 className="text-3xl font-bold text-foreground">Ready to Get Started?</h2>
          <p className="text-muted-foreground max-w-md mx-auto">Join thousands of users already chatting on GreenChat. It's free to start.</p>
          <Link to="/signup">
            <Button size="lg" className="btn-gradient rounded-xl border-0 text-base px-10 h-12">
              Create Free Account <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
    )
}

export default Cta;