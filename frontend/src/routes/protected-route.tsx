import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { toast } from "sonner"
import { LoadingTwo } from "@/components/Loading"

const ProtectedRoute = () => {
    const {isAuthenticated, isLoading, user} = useAuth();
    const location = useLocation()


    if (isLoading){
        return <LoadingTwo/>
    }


  if (!user){
    toast.error("Access Denied, Please login to your account first")
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  if (isAuthenticated === false){
    toast.error("Access Denied, Please login to your account first")
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute


