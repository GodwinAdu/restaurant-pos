import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import POSClient from "./_components/POSClient";

interface POSPageProps {
    params: Promise<{
        storeId: string;
        branchId: string;
    }>;
}

export default async function POSPage({ params }: POSPageProps) {
    try {
        const { storeId, branchId } = await params;
        const user = await currentUser();
        
        if (!user) {
            redirect("/sign-in");
        }

        return <POSClient params={{ storeId, branchId }} user={user} />;
    } catch (error) {
        console.error("POS error:", error);
        redirect("/sign-in");
    }
}