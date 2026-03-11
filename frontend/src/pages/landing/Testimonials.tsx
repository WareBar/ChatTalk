import TestimonialCard from "@/components/TestimonialCard";

const Testimonials = () => {
  const testimonials = [
    { name: "Sarah Chen", review: "GreenChat changed how our team communicates. The rooms feature is incredible for organizing projects.", rating: 5, avatar: "SC" },
    { name: "Marco Rivera", review: "Love the clean design and how smooth everything feels. Best chat app I've used.", rating: 5, avatar: "MR" },
    { name: "Aisha Patel", review: "The privacy features give me peace of mind. I feel safe chatting here.", rating: 4, avatar: "AP" },
    { name: "James Wilson", review: "Discovering new communities has never been easier. Made great connections!", rating: 5, avatar: "JW" },
  ];

  // duplicate for seamless loop
  const loopTestimonials = [...testimonials, ...testimonials];

  return (
    <section className="relative z-10 py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">Loved by Users</h2>
          <p className="text-muted-foreground">See what our community has to say.</p>
        </div>

        {/* viewport */}
            <div className="relative overflow-hidden horizontal-mask py-5 group">
                <div className="flex gap-5 animate-scroll-horizontal w-max group-hover:paused">
                    {loopTestimonials.map((t, i) => (
                    <TestimonialCard key={i} {...t} />
                    ))}
                </div>
            </div>
      </div>
    </section>
  );
};

export default Testimonials;    