import type { ColDef } from "ag-grid-community";
import type { User } from "../types/user.types";

export const columnDefs: ColDef<User>[] = [
    {
        headerName: "ID",
        field: "id",
        width: 90,
    },
    {
        headerName: "First Name",
        field: "firstName",
        width: 150,
    },
    {
        headerName: "Last Name",
        field: "lastName",
        width: 150,
    },
    {
        headerName: "Age",
        field: "age",
        width: 90,
    },
    {
        headerName: "Gender",
        field: "gender",
        width: 115,
    },
    {
        headerName: "Email",
        field: "email",
        width: 200,
    }
]

export const defaultColDef: ColDef<User> = {
    sortable: true,
    filter: true,
    resizable: true,
}