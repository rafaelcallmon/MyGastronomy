import { Dialog } from "@mui/material"
import styles from "./confirmOrderStatusPopup.module.css"

export default function ConfirmOrderStatusPopup ({onClose, order, type , onConfirm}) {
    const handleConfirm = (e) => {
        e.preventDefault()

        onConfirm()
    }

    return (
        <Dialog open={true} onClose={onClose}>
            <div className={styles.popupContainer}>
                {type === 'Complete' ? (
                    <div className={styles.popupContent}>
                        <h2>Selected order with pickup time of: {order.pickupTime}</h2>
                        <div><b>Set order status to complete?</b></div>
                        <button className={styles.confirmCompleteBtn} onClick={handleConfirm}>Confirm</button>
                    </div>
                ) : (
                    <div className={styles.popupContent}>
                        <h2>Selected order with pickup time of {order.pickupTime}</h2>
                        <div><b>Confirm the cancelation of the order?</b></div>
                        <button className={styles.confirmDeleteBtn} onClick={handleConfirm}>Cancel</button>
                    </div>
                )}
            </div>
        </Dialog>
    )
}