import { useState } from "react"

export default function rolesServices(token) {
    const [rolesLoading, setRolesLoading] = useState(true)
    const [refetchRoles, setRefetchRoles] = useState(true)
    const [rolesList, setRolesList] = useState(null)

    const url = "http://localhost:3000/roles"

    const getRoles = async () => {
        fetch(`${url}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        .then((response) => response.json())
        .then((result) => {
            if (result.success) {
                setRolesList(result.body)
            } else {
                console.log(result)
            }
        })
        .catch((error) => {
            console.log(error);
        })
        .finally(() => {
            setRolesLoading(false)
            setRefetchRoles(false)
        })
    }

    const createRole = async (roleData) => {
        fetch(`${url}/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: roleData
        })
        .then((response) => response.json())
        .then((result) => {
            console.log(result);
            return result
        })
        .catch((error) => {
            console.log(error)
            throw error
            
        })
    }

    return { getRoles, createRole, rolesLoading, rolesList, refetchRoles }

}