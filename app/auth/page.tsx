'use client'
import { useUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";

export default function authpage(){
    const { isSignedIn } = useUser()
    const auth = process.env.AUTHURL ?? '/auth'
    const dash = process.env.DASH ?? '/dashboard'
    if (!isSignedIn){
        redirect(auth+'/sign-in')
    }
    if (isSignedIn){
        redirect(dash)
    }
}