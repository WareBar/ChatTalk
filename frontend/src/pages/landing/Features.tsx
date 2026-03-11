import {Zap, Shield, Globe, Lock, UserCircle, MessageCircle} from "lucide-react"
import FeatureCard from "@/components/FeatureCard";
const Features = () => {
    const features = [
    { icon: Zap, title: "Real-time Messaging", description: "Send and receive messages instantly with lightning-fast delivery across all devices." },
    { icon: Shield, title: "Secure Conversations", description: "End-to-end encryption keeps your conversations private and protected." },
    { icon: Globe, title: "Discover New People", description: "Explore communities and connect with people who share your interests." },
    { icon: Lock, title: "Private Chat Rooms", description: "Create invite-only rooms for your team, friends, or community." },
    { icon: UserCircle, title: "Profile Customization", description: "Express yourself with customizable profiles, avatars, and status updates." },
    { icon: MessageCircle, title: "Smart Notifications", description: "Stay informed with intelligent notification management and do-not-disturb." },
    ];

    return (
    <section className="relative z-10 py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">Everything You Need</h2>
          <p className="text-muted-foreground max-w-md mx-auto">Powerful features wrapped in a beautiful, intuitive interface.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {features.map((f, i) => (
            <FeatureCard key={f.title} {...f} delay={i * 80} />
          ))}
        </div>
      </div>
    </section>
    )
}

export default Features