import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import { getBranches } from "@/lib/actions/branch.actions";

interface StorePageProps {
    params: Promise<{
        storeId: string;
    }>;
}

export default async function StorePage({ params }: StorePageProps) {
    const { storeId } = await params;
    const user = await currentUser();
    
    if (!user) {
        redirect("/sign-in");
    }

    // Check if user has access to branches
    if (user.accessLocation && user.accessLocation.length > 0) {
        redirect(`/dashboard/${storeId}/${user.accessLocation[0]}`);
    }

    // Check if store has branches
    try {
        const branches = await getBranches(storeId);
        if (branches.length > 0) {
            redirect(`/dashboard/${storeId}/${branches[0]._id}`);
        }
    } catch (error) {
        console.error("Error fetching branches:", error);
    }

    // No branches found, redirect to setup
    redirect(`/setup/${storeId}`);
}