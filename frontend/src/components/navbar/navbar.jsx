import styles from './navbar.module.css'
import { LuShoppingCart, LuUser, LuMenu } from "react-icons/lu";
import { Drawer } from '@mui/material'
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/authContext';

export default function Navbar() {
    const [openMenu, setOpenMenu] = useState(false)
    const { user, isAdmin } = useAuth()

    const handleOpenMenu = () => {
        setOpenMenu(!openMenu)
    }    

    return (
        <nav className={styles.navbarContainer}>
            <div className={styles.navbarItems}>
                <Link to={'/'}>
                    <img src="/imgs/logo.png" alt="" className={styles.logo}/>
                </Link>
                <div className={styles.navbarLinksContainer}>
                    <Link to={'/'} className={styles.navbarLink}>Home</Link>
                    <Link to={'/plates'} className={styles.navbarLink}>Plates</Link>
                    {user?.role.key !== "cliente" && user != null ? (
                        <Link to={'/admin'} className={styles.navbarLink}>Admin</Link>
                    ) : (
                        null
                    )}
                    <Link to={'/cart'}>
                        <LuShoppingCart className={styles.navbarLink}/>
                    </Link>
                    <Link to={'/profile'}>
                        <LuUser className={styles.navbarLink}/>
                    </Link>
                </div>
            </div>

            <div className={styles.mobileNavbarItems}>
                <Link to={'/'}>
                    <img src="/imgs/logo.png" alt="" className={styles.logo}/>
                </Link>
                <div className={styles.mobileNavbarBtns}>
                    <Link to={'/cart'}>
                        <LuShoppingCart className={styles.navbarLink}/>
                    </Link>
                    <LuMenu className={styles.navbarLink} onClick={handleOpenMenu}/>
                </div>
            </div>

            <Drawer
                anchor='right'
                open={openMenu}
                onClose={handleOpenMenu}
                >

                <div className={styles.drawer}>
                    <Link to={'/'} className={styles.navbarLink} onClick={handleOpenMenu}>Home</Link>
                    <Link to={'/plates'} className={styles.navbarLink} onClick={handleOpenMenu}>Plates</Link>
                    {isAdmin ? (
                        <Link to={'/admin'} className={styles.navbarLink}>Admin</Link>
                    ) : (
                        null
                    )}
                    <Link to={'/profile'} className={styles.navbarLink} onClick={handleOpenMenu}>Profile</Link>
                </div>

            </Drawer>

        </nav>
    )
}