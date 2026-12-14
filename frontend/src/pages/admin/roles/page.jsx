import rolesServices from "../../../services/roles";
import { useEffect, useState } from "react"
import styles from "./page.module.css"
import Loading from "../../loading/page.jsx"
import RoleCard from "../../../components/roleCard/roleCard.jsx"
import { LuPlus } from "react-icons/lu";
import CreateRolePopup from "../../../components/createRolePopup/createRolePopup.jsx";

export default function RolesAdminPage () {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const { getRoles, createRole, refetchRoles, rolesList, rolesLoading } = rolesServices(authData?.token)
    const [ createRolePopupOpen, setCreateRolePopupOpen ] = useState(false)

    useEffect(() => {
        if (refetchRoles) {
            getRoles()
        }
    }, [refetchRoles])

    if (rolesLoading) {
        return <Loading></Loading>
    }

    console.log(rolesList);

    const handleCreateRoleOpen = (e) => {
        e.preventDefault()

        setCreateRolePopupOpen(!createRolePopupOpen)
        getRoles()
    }
    

    return (
        <>
            <div className={styles.pageContainer}>
                <h1>Admin Roles Panel</h1>

                <div className={styles.searchBar}>
                    <input type="text" className={styles.searchInput} placeholder="Search a role by name"/>
                    <button className={styles.addBtn} onClick={handleCreateRoleOpen}><LuPlus/>Create Role</button>
                </div>

                <div className={styles.cardGridContainer}>
                    {rolesList.map((role) => {
                        return <RoleCard role={role} key={role.id}/>
                    })}
                </div>
            </div>

            <CreateRolePopup open={createRolePopupOpen} onClose={handleCreateRoleOpen}/>
        </>
    )
}