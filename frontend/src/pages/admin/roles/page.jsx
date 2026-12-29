import rolesServices from "../../../services/roles";
import { useEffect, useState } from "react"
import styles from "./page.module.css"
import Loading from "../../loading/page.jsx"
import RoleCard from "../../../components/roleCard/roleCard.jsx"
import { LuPlus } from "react-icons/lu";
import CreateRolePopup from "../../../components/createRolePopup/createRolePopup.jsx";
import ConfirmDeleteRolePopup from "../../../components/confirmDeleteRolePopup/confirmDeleteRolePopup.jsx";
import ToastMessage from "../../../components/toastMessage/toastMessage.jsx";
import { useAuth } from "../../../contexts/authContext.jsx";
import { Navigate } from "react-router-dom";

export default function RolesAdminPage () {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const { getRoles, createRole, deleteRole, refetchRoles, rolesList, rolesLoading } = rolesServices(authData?.token)
    const [ createRolePopupOpen, setCreateRolePopupOpen ] = useState(false)
    const [ valueToSearch, setValueToSearch] = useState('')
    const [ roleToEdit, setRoleToEdit ] = useState(null)
    const [ roleToDelete, setRoleToDelete ] = useState(null)
    const { hasPermission } = useAuth()
    const [toast, setToast] = useState({
            visible: false,
            message: "",
            type: 'success'
    })

    if (!hasPermission('roles.view')) {
        return <Navigate to="/" replace/>
    }

    useEffect(() => {
        if (refetchRoles) {
            getRoles()
        }
    }, [refetchRoles])

    if (rolesLoading) {
        return <Loading></Loading>
    }

    const hideToast = () => {
            setToast((prev) => ({
                ...prev,
                visible: false,
            }))
    }

    console.log(rolesList);

    const handleCreateRoleOpen = (e) => {
        e.preventDefault()

        setCreateRolePopupOpen(!createRolePopupOpen)
        getRoles()
    }

    const handleEditClose = (e) => {
        e.preventDefault()

        setRoleToEdit(null)
        getRoles()
    }

    const handleConfirmDelete = async (role) => {
        try {
            const result = await deleteRole(role.key)

            console.log(result);
            

            if (result.success) {
                setToast({
                    visible: true,
                    type: 'success',
                    message: `Cargo ${role.name} excluído com sucesso`
                })

                setRoleToDelete(null)
                getRoles()
            } else {
                throw new Error(result.body)
            }
        } catch (error) {
            setToast({
                visible: true,
                message: error.message || `Erro ao deletar cargo`,
                type: "error"
            }) 
        }
    }

    const handleDeleteClose = (e) => {
        e.preventDefault()

        setRoleToDelete(null)
        getRoles()
    }

    const filteredRoles = rolesList.filter((role) => {
        const checkSearch = role.name.toLowerCase().includes(valueToSearch.toLowerCase().trim())

        return checkSearch
    })
    

    return (
        <>
            <div className={styles.pageContainer}>
                <h1>Admin Roles Panel</h1>

                <div className={styles.searchBar}>
                    <input type="text" className={styles.searchInput} value={valueToSearch} onChange={(e) => setValueToSearch(e.target.value)} placeholder="Search a role by name"/>
                    {hasPermission('roles.create') && <button className={styles.addBtn} onClick={handleCreateRoleOpen}><LuPlus/>Create Role</button>}
                </div>

                <div className={styles.cardGridContainer}>
                    {filteredRoles.map((role) => {
                        return <RoleCard role={role} key={role.id} onEdit={() => setRoleToEdit(role)} onDelete={() => setRoleToDelete(role)}/>
                    })}
                </div>
            </div>

            <CreateRolePopup open={createRolePopupOpen} onClose={handleCreateRoleOpen} role={null} />
            <CreateRolePopup open={!!roleToEdit} onClose={handleEditClose} role={roleToEdit}/>
            {roleToDelete && <ConfirmDeleteRolePopup roleToDelete={roleToDelete} onClose={handleDeleteClose} onConfirm={handleConfirmDelete}/>}

            <ToastMessage type={toast.type} message={toast.message} visible={toast.visible} onHide={hideToast}/>
        </>
    )
}