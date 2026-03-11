import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MessageCircle, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Dropdown, DropdownItem } from "./Dropdown";
import {User, LogOut} from "lucide-react"
import appIcon from "@/assets/icon-2.svg"


const navLinks = [
  { to: "/", label: "Home" },
  { to: "/discover", label: "Discover" },
  { to: "/chat", label: "Chat" },
  { to: "/profile", label: "Profile" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const {user} = useAuth();
  



  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card rounded-none border-b border-border/40">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
        <div className="flex items-center justify-center w-8 h-8 rounded-md">
          <img
            src={appIcon}
            alt="App icon"
            className="w-5 h-5 object-contain"
          />
        </div>
          <span className="text-foreground">ChatTalk</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === l.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        {
          user?
          <>
            <Dropdown
              trigger={
                user.avatar ? (
                  <img
                    src={user.avatar}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                    {user.first_name[0]}{user.last_name[0]}
                  </div>
                )
              }
            >
              <div className="px-4 py-3 border-b border-border/40">
                <p className="text-sm font-semibold">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>

              <DropdownItem asChild>
                <Link to="/profile">
                  <User className="w-4 h-4 mr-2" /> Profile
                </Link>
              </DropdownItem>

              <DropdownItem>
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </DropdownItem>
            </Dropdown>          
          </>
          :
          <>
            <div className="hidden md:flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost">Log in</Button>
              </Link>
              <Link to="/register">
                <Button className="btn-gradient rounded-xl border-0">Sign up</Button>
              </Link>
            </div>
          </>
        }


        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden glass-card-strong border-t border-border/40 p-4 space-y-2 animate-fade-in">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                pathname === l.to ? "bg-primary/10 text-primary" : "text-muted-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            <Link to="/login" className="flex-1" onClick={() => setOpen(false)}>
              <Button variant="outline" className="w-full rounded-xl">Log in</Button>
            </Link>
            <Link to="/register" className="flex-1" onClick={() => setOpen(false)}>
              <Button className="w-full btn-gradient rounded-xl border-0">Sign up</Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
