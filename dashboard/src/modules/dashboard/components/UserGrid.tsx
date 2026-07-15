import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { columnDefs, defaultColDef } from "../config/userColumns";
import type { User } from "../types/user.types";
import { AgGridReact } from "ag-grid-react";

ModuleRegistry.registerModules([AllCommunityModule]);

type UserGridProps = {
    readonly users: User[];
};

export function UserGrid({ users }: UserGridProps) {
    return (
        <div className="ag-theme-quartz" style={{ height: 500, width: "100%" }}>
            <AgGridReact<User>
                rowData={users}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                pagination
                paginationPageSize={10}
                paginationPageSizeSelector={[10, 20, 30]}
            />
        </div>
    );
}
