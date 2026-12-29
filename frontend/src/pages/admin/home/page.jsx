import styles from "./page.module.css"
import { BiFoodMenu } from "react-icons/bi";
import { FaBowlFood } from "react-icons/fa6";
import { LuUser } from "react-icons/lu";
import { Link } from "react-router-dom";
import { GoShieldLock } from "react-icons/go";
import { useAuth } from "../../../contexts/authContext.jsx"

export default function AdminHomePage() {

    const { hasPermission } = useAuth()

    return (
        <>
            <div className={styles.pageContainer}>
                <h1>Admin Panel</h1>

                <div className={styles.linksContainer}>
                    {hasPermission('plates.view') && <Link to={"/admin/plates"}><button className={styles.linkBtn}><FaBowlFood/>Plates Panel</button></Link>}
                    {hasPermission('orders.view_all') && <Link to={"/admin/orders"}><button className={styles.linkBtn}><BiFoodMenu/>Orders Panel</button></Link>}
                    {hasPermission('users.view') && <Link to={"/admin/users"}><button className={styles.linkBtn}><LuUser/>Users Panel</button></Link>}
                    {hasPermission('roles.view') && <Link to={"/admin/roles"}><button className={styles.linkBtn}><GoShieldLock/>Roles Panel</button></Link>}
                </div>
            </div>
        </>
    )
}