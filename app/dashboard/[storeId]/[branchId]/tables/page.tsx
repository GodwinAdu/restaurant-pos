import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import TablesClient from "./_components/TablesClient";

interface TablesPageProps {
    params: Promise<{
        storeId: string;
        branchId: string;
    }>;
}

export default async function TablesPage({ params }: TablesPageProps) {
    try {
        const { storeId, branchId } = await params;
        const user = await currentUser();
        
        if (!user) {
            redirect("/sign-in");
        }

        return <TablesClient params={{ storeId, branchId }} user={user} />;
    } catch (error) {
        console.error("Tables error:", error);
        redirect("/sign-in");
    }
}