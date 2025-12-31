import { redirect } from "next/navigation";
import { currentUser } from "@/lib/helpers/current-user";
import BranchSetupModal from "./_components/BranchSetupModal";

interface SetupPageProps {
    params:Promise <{
        storeId: string;
    }>;
}

export default async function SetupPage({ params }: SetupPageProps) {
    const {storeId} = await params;
    const user = await currentUser();
    console.log(user, "user in setup page");
    
    if (!user) {
        redirect("/sign-in");
    }

    // Check if user already has branches
    if (user.accessLocation && user.accessLocation.length > 0) {
        redirect(`/dashboard/${storeId}/${user.accessLocation[0]}`);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
            <BranchSetupModal storeId={storeId} />
        </div>
    );
}