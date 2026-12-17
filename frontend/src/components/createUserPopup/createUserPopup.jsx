import { useEffect, useState } from 'react'
import styles from './createUserPopup.module.css'
import rolesServices from '../../services/roles'
import { Dialog, MenuItem, TextField } from '@mui/material'
import usersServices from '../../services/users'
import Loading from "../../pages/loading/page.jsx"
import ToastMessage from '../toastMessage/toastMessage'

export default function CreateUserPopup({ open, onClose }) {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const { getRoles, rolesList, refetchRoles, rolesLoading } = rolesServices(authData?.token)
    const { createUser } = usersServices(authData?.token)
    const [toast, setToast] = useState({
        visible: false,
        message: "",
        type: 'success'
    })
    const ESTADO_INICIAL = {
        fullname: '',
        email:'',
        password: '',
        roleKey: 'cliente',
        confirmPassword: ''
    }
    const [ formData, setFormData ] = useState(ESTADO_INICIAL)

    useEffect(() => {
        const fetchRoles = async () => {
            if (refetchRoles) {
                getRoles()
            }
        }

        fetchRoles()
    }, [refetchRoles])

    const handleFormatDataChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const hideToast = () => {
            setToast((prev) => ({
                ...prev,
                visible: false,
            }))
    }

    const handleClose = (e) => {
        setFormData(ESTADO_INICIAL)

        onClose(e)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            if (formData.password !== formData.confirmPassword) {
                throw new Error("Passwords do not match")
            }

            const dadosLimpos = {
                fullname: formData.fullname,
                email: formData.email,
                password: formData.password,
                roleKey: formData.roleKey
            }

            console.log(dadosLimpos);
            

            const result = await createUser(dadosLimpos)

            console.log(result);
            

            if (result.success) {
                setToast({
                    visible: true,
                    message: `User ${dadosLimpos.email} registered succesfully`,
                    type: "success"
                })
            
                handleClose(e)
            } else {
                throw new Error(result.body.text)
            }
        } catch (error) {
            setToast({
                visible: true,
                message: error.message || "Ocorreu um erro",
                type: "error"
            })
        }
    }

    return (
        <>
            <Dialog open={open} onClose={handleClose} maxWidth={false} sx={{ 
                    "& .MuiDialog-paper": {
                    width:"600px",
                    maxWidth: "90vw",
                    maxHeight: "90vh",
                    overflowY: "auto",
                    boxSizing: "border-box"
                }
                }}>
                <div className={styles.popupContainer}>
                    <div className={styles.popupHeader}>
                        <b>Please add the user's information</b>
                    </div>

                    <div className={styles.popupContent}>
                        <form  onSubmit={handleSubmit}>
                            <div className={styles.fieldContainer}>
                                <TextField onChange={handleFormatDataChange} className={styles.textField} required value={formData.fullname} name='fullname' label='Fullname' type='text'></TextField>
                                <TextField onChange={handleFormatDataChange} className={styles.textField} required value={formData.email} name='email' label='Email' type='text'></TextField>
                            </div>
                            <div className={styles.fieldContainer}>
                                <TextField onChange={handleFormatDataChange} className={styles.textField} required value={formData.password} name='password' label='Password' type='text'></TextField>
                                <TextField onChange={handleFormatDataChange} className={styles.textField} required value={formData.confirmPassword} name='confirmPassword' label='Confirm Password' type='text'></TextField>
                            </div>
                            <TextField select label="Role" required name="roleKey" value={formData.roleKey} onChange={handleFormatDataChange}>
                                    {rolesList.map((role) => {
                                        return (<MenuItem value={role.key} key={role.key}>{ role.name }</MenuItem>)
                                    }
                                    )}
                            </TextField>
                            <button type='submit'>Create User</button>
                        </form>
                    </div>
                </div>
            </Dialog>

            <ToastMessage visible={toast.visible} message={toast.message} onHide={hideToast} type={toast.type}/>
        </>
    )
}