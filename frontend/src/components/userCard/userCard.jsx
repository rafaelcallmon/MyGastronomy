import { Link } from "react-router-dom";
import styles from "./userCard.module.css"
import { LuUser, LuSearch } from "react-icons/lu";
import { useAuth } from "../../contexts/authContext";

export default function ({user}) {
    const { hasPermission } = useAuth()

    return (
        <div className={styles.cardContainer}>
            <div><LuUser/></div>
            <div>Name: {user.fullname}</div>
            <div>Email: {user.email}</div>
            <div>Role: {user.role.name}</div>
            
            {hasPermission('users.view_details') && <div className={styles.btnDiv}>
                <Link to={`/admin/users/view/${user._id}`}>
                    <button className={styles.btn}><LuSearch/>View details</button>
                </Link>
            </div>}
        </div>
    )
}