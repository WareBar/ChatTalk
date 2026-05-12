import Navbar from "@/components/Navbar";
import { OfflineBanner } from "@/components/common/offline-banner";
import Footer from "@/components/Footer";
import { Outlet } from "react-router-dom"
import FloatingBlobs from "@/components/FloatingBlobs";
const AppLayout = () => {
    return (
        <main>
            <FloatingBlobs/>
            <Navbar/>
            {/* sticky banner that sits just below the fixed navbar */}
            <div className="fixed top-16 left-0 right-0 z-40">
                <OfflineBanner/>
            </div>
            
            {/* push content down so it's not hidden behind navbar + banner */}
            <div className="pt-16">
                <Outlet/>
            </div>
            <Footer/>
        </main>
    )
}

export default AppLayout;