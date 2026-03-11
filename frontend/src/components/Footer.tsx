import { MessageCircleCode } from "lucide-react"
import appIcon from "@/assets/icon-2.svg"


const Footer = () => {
  return (
    <footer className="relative z-10 border-t border-border/40 py-5 px-4">
      <div className="container mx-auto flex flex-col md:flex-row items-center gap-4">

        {/* Left */}
        <div className="flex items-center gap-2 font-semibold md:w-1/3 justify-center md:justify-start">
          <div className="flex items-center justify-center w-8 h-8 rounded-md">
            <img
              src={appIcon}
              alt="App icon"
              className="w-5 h-5 object-contain"
            />
          </div>
          <span className="text-foreground">ChatTalk</span>
        </div>

        {/* Center */}
        <div className="flex gap-6 text-sm text-muted-foreground md:w-1/3 justify-center">
          <a href="#" className="hover:text-foreground transition-colors">About</a>
          <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
          <a href="#" className="hover:text-foreground transition-colors">Contact</a>
        </div>

        {/* Right */}
        <div className="text-xs text-muted-foreground md:w-1/3 text-center md:text-right">
          © 2026 ChatTalk. All rights reserved.
        </div>

      </div>
    </footer>
  )
}

export default Footer