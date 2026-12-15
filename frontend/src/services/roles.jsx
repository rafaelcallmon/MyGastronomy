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
        return fetch(`${url}/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(roleData)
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

    const getPermissions = async () => {
       return fetch(`${url}/permissions`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        .then((response) => response.json())
        .then((result) => {
            if (result.success) {
                return result.body
            } else {
                console.log(result)
            }
        })
        .catch((error) => {
            console.log(error);
        })
    }

    const updateRole = async (key, roleData) => {
        return fetch(`${url}/edit/${key}`, {
            method:'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(roleData)
        })
        .then((response) => response.json())
        .then((result) => {
           return result
        })
        .catch((error) => {
            console.log(error);
        })
    }

    const deleteRole = async (key) => {
        return fetch(`${url}/delete/${key}`, {
            method:'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        .then((response) => response.json())
        .then((result) => {
           return result
        })
        .catch((error) => {
            console.log(error);
        })
    }

    return { getRoles, createRole, getPermissions, updateRole, deleteRole, rolesLoading, rolesList, refetchRoles }

}