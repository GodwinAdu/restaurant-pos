import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import StoreSettingsClient from "./_components/StoreSettingsClient";

interface StoreSettingsPageProps {
    params: Promise<{
        storeId: string;
    }>;
}

export default async function StoreSettingsPage({ params }: StoreSettingsPageProps) {
    try {
        const { storeId } = await params;
        const user = await currentUser();
        
        if (!user) {
            redirect("/sign-in");
        }

        return <StoreSettingsClient params={{ storeId }} user={user} />;
    } catch (error) {
        console.error("Store settings error:", error);
        redirect("/sign-in");
    }
}