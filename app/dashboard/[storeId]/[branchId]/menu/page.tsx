import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import MenuClient from "./_components/MenuClient";
import ProtectedRoute from "@/components/ProtectedRoute";
import { PERMISSIONS } from "@/lib/permissions";

interface MenuPageProps {
    params: Promise<{
        storeId: string;
        branchId: string;
    }>;
}

export default async function MenuPage({ params }: MenuPageProps) {
    try {
        const { storeId, branchId } = await params;
        const user = await currentUser();
        
        if (!user) {
            redirect("/sign-in");
        }

        return (
            <ProtectedRoute user={user} requiredPermissions={[PERMISSIONS.VIEW_MENU]}>
                <MenuClient params={{ storeId, branchId }} user={user} />
            </ProtectedRoute>
        );
    } catch (error) {
        console.error("Menu error:", error);
        redirect("/sign-in");
    }
}