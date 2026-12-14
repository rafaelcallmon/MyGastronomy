import { useState } from 'react'
import styles from './createRolePopup.module.css'
import ToastMessage from "../toastMessage/toastMessage.jsx"
import { Dialog, TextField } from '@mui/material'

export default function CreateRolePopup ({ open, onClose, type, role }) {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const ESTADO_INICIAL = type === 'edit' ? {
        key: '',
        name: '',
        description: ''
    } : {
        key: role?.key,
        name: role?.name,
        description: role?.description
    }
    const [formData, setFormData] = useState(ESTADO_INICIAL)

    const handleFormatDataChange = (e) => {
        e.preventDefault()

        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    return (
        <>
            <Dialog open={open} onClose={onClose}>
                <div className={styles.popupContainer}>
                    <div className={styles.popupHeader}><b>Please, add your plate's information</b></div>

                    <div className={styles.popupContent}>
                        <form>
                            <div className={styles.fieldContainer}>
                                <TextField className={styles.textField} label="Name" name="name" required type="text"></TextField>
                                <TextField className={styles.textField} label="Key" name="key" required type="text"></TextField>
                            </div>
                            <TextField className={styles.textField} label="Description" name="description" required type="text" multiline rows={3}></TextField>

                            <button type='submit'>Create Role</button>
                        </form>
                    </div>
                </div>
            </Dialog>
        </>
    )
}