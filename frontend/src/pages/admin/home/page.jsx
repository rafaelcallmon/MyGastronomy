import styles from "./page.module.css"
import { BiFoodMenu } from "react-icons/bi";
import { FaBowlFood } from "react-icons/fa6";
import { LuUser } from "react-icons/lu";
import { Link } from "react-router-dom";
import { GoShieldLock } from "react-icons/go";

export default function AdminHomePage() {

    return (
        <>
            <div className={styles.pageContainer}>
                <h1>Admin Panel</h1>

                <div className={styles.linksContainer}>
                    <Link to={"/admin/plates"}><button className={styles.linkBtn}><FaBowlFood/>Plates Panel</button></Link>
                    <Link to={"/admin/orders"}><button className={styles.linkBtn}><BiFoodMenu/>Orders Panel</button></Link>
                    <Link to={"/admin/users"}><button className={styles.linkBtn}><LuUser/>Users Panel</button></Link>
                    <Link to={"/admin/roles"}><button className={styles.linkBtn}><GoShieldLock/>Roles Panel</button></Link>
                </div>
            </div>
        </>
    )
}