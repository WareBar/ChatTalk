import { Star } from "lucide-react";

interface TestimonialCardProps {
  name: string;
  review: string;
  rating: number;
  avatar: string;
}

const TestimonialCard = ({ name, review, rating, avatar }: TestimonialCardProps) => (
  <div className="glass-card p-6 space-y-4 min-w-[300px] max-w-[350px] flex-shrink-0">
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < rating ? "fill-primary text-primary" : "text-border"}`}
        />
      ))}
    </div>
    <p className="text-sm text-muted-foreground leading-relaxed">"{review}"</p>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold text-sm">
        {avatar}
      </div>
      <span className="text-sm font-medium text-foreground">{name}</span>
    </div>
  </div>
);

export default TestimonialCard;
