"use client"
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function RouteBodyClass(){
    const pathname = usePathname();

    useEffect(()=>{
        const routeClass = pathname == '/' ? 'homepage' : pathname.split('/').filter(Boolean).join("-")
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") + '-page';

        const isDepartmentPage = pathname === "/academics/departments" ||
            pathname.startsWith("/academics/departments/");
        const classes = routeClass
            ? [routeClass, ...(isDepartmentPage ? ["department-page"] : [])]
            : isDepartmentPage
                ? ["department-page"]
                : [];

        classes.forEach((className) => document.body.classList.add(className));

        return () => classes.forEach((className) => document.body.classList.remove(className));
    }, [pathname])

    return null;
}