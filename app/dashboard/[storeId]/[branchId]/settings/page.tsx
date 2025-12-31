import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import SettingsClient from "./_components/SettingsClient";

interface SettingsPageProps {
    params: Promise<{
        storeId: string;
        branchId: string;
    }>;
}

export default async function SettingsPage({ params }: SettingsPageProps) {
    try {
        const { storeId, branchId } = await params;
        const user = await currentUser();
        
        if (!user) {
            redirect("/sign-in");
        }

        return <SettingsClient params={{ storeId, branchId }} user={user} />;
    } catch (error) {
        console.error("Settings error:", error);
        redirect("/sign-in");
    }
}