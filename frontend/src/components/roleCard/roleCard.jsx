import styles from './roleCard.module.css'
import { GoShieldLock } from "react-icons/go";
import { FaPen } from "react-icons/fa";
import { LuUser, LuTrash } from "react-icons/lu";
import { useAuth } from '../../contexts/authContext';

export default function RoleCard({ role, onEdit, onDelete }) {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const { hasPermission } = useAuth()

    return (
        <>
            <div className={styles.cardContainer}>
                <div className={styles.header}>
                    <div className={styles.cardTitle}><LuUser/>{role.name}</div>
                    {role.key === 'admin' || role.key === 'cliente' ? <GoShieldLock/> : null}
                </div>

                <div className={styles.cardContent}>
                    <div>{role.description}</div>
                </div>

                <div className={styles.bottomContent}>
                    <div className={styles.infoDiv}>
                        <div>Permissions: {role.permissions.length}</div>
                    </div>
                    <div className={styles.btnsDiv}>
                        {role.key !== 'admin' && role.key !== 'cliente' ? (
                            <>
                                {hasPermission('roles.update') && <button className={styles.editBtn} onClick={onEdit}><FaPen/></button>}
                                {hasPermission('roles.delete') && <button className={styles.deleteBtn} onClick={onDelete}><LuTrash/></button>}
                            </>
                        ) : null}
                    </div>
                </div>
            </div>
        </>
    )
}