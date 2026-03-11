import { UserPlus, Search, Send } from "lucide-react";

const Guide = () => {
    const steps = [
    { icon: UserPlus, title: "Create Account", description: "Sign up in seconds with your email or social accounts." },
    { icon: Search, title: "Discover Rooms", description: "Browse trending rooms or search by your interests." },
    { icon: Send, title: "Start Chatting", description: "Join conversations and connect with your community." },
    ];


    return (
        <section className="relative z-10 py-20 px-4">
        <div className="container mx-auto">
            <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">How It Works</h2>
            <p className="text-muted-foreground">Get started in three simple steps.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {steps.map((s, i) => (
                <div key={s.title} className="text-center space-y-4 opacity-0 animate-fade-in" style={{ animationDelay: `${i * 120}ms` }}>
                <div className="w-16 h-16 rounded-2xl btn-gradient flex items-center justify-center mx-auto text-primary-foreground text-xl font-bold">
                    {i + 1}
                </div>
                <h3 className="font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.description}</p>
                </div>
            ))}
            </div>
        </div>
        </section>
    )
}

export default Guide;