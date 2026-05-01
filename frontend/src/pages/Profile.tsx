import { Link, useLocation } from "react-router-dom";
import { User, Settings, Edit3, LogOut, MapPin, Calendar, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import FloatingBlobs from "@/components/FloatingBlobs";
import { useAuth } from "@/context/AuthContext";

const sidebarLinks = [
  { icon: User, label: "Profile", to: "/profile" },
  { icon: Edit3, label: "Edit Info", to: "#" },
  { icon: Settings, label: "Settings", to: "#" },
  { icon: LogOut, label: "Logout", to: "/" },
];

const interests = ["Design", "Technology", "Music", "Travel", "Photography", "Gaming"];

const rooms = [
  { name: "Team Design", members: 12 },
  { name: "Music Lovers", members: 48 },
  { name: "Dev Talk", members: 156 },
];

const Profile = () => {
  const { pathname } = useLocation();
  const {user} = useAuth();

  return (
    <div className="min-h-screen relative">
      <FloatingBlobs />
      <Navbar />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="grid md:grid-cols-[220px_1fr] gap-6">
            {/* Sidebar */}
            <aside className="glass-card p-4 space-y-1 h-fit">
              {sidebarLinks.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    pathname === l.to ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <l.icon className="w-4 h-4" />
                  {l.label}
                </Link>
              ))}
            </aside>

            {/* Main content */}
            <div className="space-y-6">
              {/* Profile card */}
              <div className="glass-card-strong p-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <div className="w-24 h-24 rounded-2xl bg-secondary flex items-center justify-center text-3xl font-bold text-secondary-foreground flex-shrink-0">
                    <img src={user && user.avatar} alt="" />
                  </div>
                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <h1 className="text-2xl font-bold text-foreground">{user?.first_name} {user?.last_name}</h1>
                    </div>
                    <p className="text-sm text-muted-foreground">@{user?.username}</p>
                    <p className="text-sm text-foreground/80">Design enthusiast & full-stack developer. Love building beautiful things for the web.</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 justify-center sm:justify-start">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> San Francisco</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Joined Mar 2025</span>
                    </div>
                  </div>
                  <Button variant="outline" className="rounded-xl flex-shrink-0">
                    <Edit3 className="w-4 h-4 mr-2" /> Edit Profile
                  </Button>
                </div>
              </div>

              {/* Interests */}
              <div className="glass-card p-6 space-y-4">
                <h2 className="font-semibold text-foreground flex items-center gap-2"><Hash className="w-4 h-4 text-primary" /> Interests</h2>
                <div className="flex flex-wrap gap-2">
                  {interests.map((t) => (
                    <span key={t} className="text-xs font-medium px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground">{t}</span>
                  ))}
                </div>
              </div>

              {/* Joined rooms */}
              <div className="glass-card p-6 space-y-4">
                <h2 className="font-semibold text-foreground">Joined Rooms</h2>
                <div className="space-y-2">
                  {rooms.map((r) => (
                    <div key={r.name} className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                      <span className="text-sm font-medium text-foreground">{r.name}</span>
                      <span className="text-xs text-muted-foreground">{r.members} members</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
