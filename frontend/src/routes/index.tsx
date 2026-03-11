import { createBrowserRouter, createRoutesFromElements, Route } from "react-router-dom";
import LoginPage from "@/pages/auth/login";
import SignupPage from "@/pages/auth/register";
import Profile from "@/pages/Profile";
import LandingPage from "@/pages/landing/LandingPage";
import Discover from "@/pages/Discover";
import Chat from "@/pages/Chat";
import UserVerification from "@/pages/auth/user-verification";
import ForgotPassword from "@/pages/auth/forgot-password";
import AppLayout from "@/layout/AppLayout";
import ProtectedRoute from "./protected-route";

import NotFound from "@/components/errors/NotFound";

export const router = createBrowserRouter(
    createRoutesFromElements(
        <>
            <Route element={<AppLayout/>}>
                <Route index element={<LandingPage/>}/>
                <Route path="/discover" element={<Discover/>}/>
                <Route element={<ProtectedRoute/>}>
                    <Route path="/chat" element={<Chat/>}/>
                    <Route path="/profile" element={<Profile/>}/>
                </Route>
                <Route path="/login" element={<LoginPage/>}/>
                <Route path="/signup" element={<SignupPage/>}/>
                <Route path="/verification" element={<UserVerification/>}/>
                <Route path="/forgot-password" element={<ForgotPassword/>}/>
                <Route path="*" element={<NotFound/>}/>
            </Route>
        </>
    ))
