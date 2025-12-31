import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import ReportsClient from "./_components/ReportsClient";
import ProtectedRoute from "@/components/ProtectedRoute";
import { PERMISSIONS } from "@/lib/permissions";

interface ReportsPageProps {
    params: Promise<{
        storeId: string;
        branchId: string;
    }>;
}

export default async function ReportsPage({ params }: ReportsPageProps) {
    try {
        const { storeId, branchId } = await params;
        const user = await currentUser();
        
        if (!user) {
            redirect("/sign-in");
        }

        return (
            <ProtectedRoute user={user} requiredPermissions={[PERMISSIONS.VIEW_REPORTS]}>
                <ReportsClient params={{ storeId, branchId }} user={user} />
            </ProtectedRoute>
        );
    } catch (error) {
        console.error("Reports error:", error);
        redirect("/sign-in");
    }
}