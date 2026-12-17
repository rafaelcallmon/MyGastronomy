import { Link } from "react-router-dom";
import styles from "./userCard.module.css"
import { LuUser, LuSearch } from "react-icons/lu";

export default function ({user}) {

    return (
        <div className={styles.cardContainer}>
            <div><LuUser/></div>
            <div>Name: {user.fullname}</div>
            <div>Email: {user.email}</div>
            <div>Role: {user.role.name}</div>
            
            <div className={styles.btnDiv}>
                <Link to={`/admin/users/view/${user._id}`}>
                    <button className={styles.btn}><LuSearch/>View details</button>
                </Link>
            </div>
        </div>
    )
}