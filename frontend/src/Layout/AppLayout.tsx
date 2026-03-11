import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer";
import { Outlet } from "react-router-dom"
import FloatingBlobs from "@/components/FloatingBlobs";
const AppLayout = () => {
    return (
        <main>
            <FloatingBlobs/>
            <Navbar/>
            <div className="">
                <Outlet/>
            </div>
            <Footer/>
        </main>
    )
}

export default AppLayout;