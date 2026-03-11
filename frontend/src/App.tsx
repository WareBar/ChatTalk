import { router } from "@/routes";
import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "@/components/ui/sonner"
import { GoogleOAuthProvider } from '@react-oauth/google';
import { usePresence } from "./hooks/usePresence";

function App() {


  return (
    <AuthProvider>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
          <PresenceManager/>
          <RouterProvider router={router}/>
        </GoogleOAuthProvider>
      <Toaster/>
    </AuthProvider>
  )
}

// for tracking the logged-in user internet status, offline or online
function PresenceManager() {
  usePresence()
  return null
}

export default App
