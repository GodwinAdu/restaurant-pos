"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getBranches } from "@/lib/actions/branch.actions";
import { Building2 } from "lucide-react";

interface BranchSwitcherProps {
    storeId: string;
    currentBranchId: string;
}

export default function BranchSwitcher({ storeId, currentBranchId }: BranchSwitcherProps) {
    const [branches, setBranches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const branchData = await getBranches(storeId);
                setBranches(branchData);
            } catch (error) {
                console.error("Error fetching branches:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchBranches();
    }, [storeId]);

    const handleBranchChange = (branchId: string) => {
        router.push(`/dashboard/${storeId}/${branchId}`);
        router.refresh();
    };

    const currentBranch = branches.find(branch => branch._id === currentBranchId);

    if (loading) {
        return (
            <div className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg animate-pulse">
                <Building2 className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-400">Loading...</span>
            </div>
        );
    }

    return (
        <Select value={currentBranchId} onValueChange={handleBranchChange}>
            <SelectTrigger className="w-48">
                <div className="flex items-center space-x-2">
                    <Building2 className="w-4 h-4" />
                    <SelectValue placeholder="Select branch">
                        {currentBranch?.name || "Select branch"}
                    </SelectValue>
                </div>
            </SelectTrigger>
            <SelectContent>
                {branches.map((branch) => (
                    <SelectItem key={branch._id} value={branch._id}>
                        <div className="flex items-center space-x-2">
                            <Building2 className="w-4 h-4" />
                            <span>{branch.name}</span>
                        </div>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}