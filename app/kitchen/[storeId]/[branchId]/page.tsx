import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import KitchenClient from "./_components/KitchenClient";
import ProtectedRoute from "@/components/ProtectedRoute";
import { PERMISSIONS } from "@/lib/permissions";

interface KitchenPageProps {
    params: Promise<{
        storeId: string;
        branchId: string;
    }>;
}

export default async function KitchenPage({ params }: KitchenPageProps) {
    try {
        const { storeId, branchId } = await params;
        const user = await currentUser();
        
        if (!user) {
            redirect("/sign-in");
        }

        return (
            <ProtectedRoute user={user} requiredPermissions={[PERMISSIONS.VIEW_KITCHEN]}>
                <KitchenClient params={{ storeId, branchId }} user={user} />
            </ProtectedRoute>
        );
    } catch (error) {
        console.error("Kitchen error:", error);
        redirect("/sign-in");
    }
}