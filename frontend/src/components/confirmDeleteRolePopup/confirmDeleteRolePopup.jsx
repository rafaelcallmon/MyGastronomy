import { Dialog } from "@mui/material"
import styles from './confirmDeleteRolePopup.module.css'

export default function ConfirmDeleteRolePopup ({ roleToDelete, onClose, onConfirm }) {
    const handleConfirm = () => {
        onConfirm(roleToDelete)
    }

    return (
        <>
            <Dialog open={true} onClose={onClose}>
                <div className={styles.popupContainer}>
                    <h2>Deleting role {roleToDelete.name}</h2>
                    <div><b>Confirm the deletion of role: {roleToDelete.name} ? </b></div>
                    <button className={styles.confirmDeleteBtn} onClick={handleConfirm}>Confirm</button>
                </div>
            </Dialog>
        </>
    )
}