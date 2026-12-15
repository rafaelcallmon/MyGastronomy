import { useEffect, useState } from 'react'
import styles from './createRolePopup.module.css'
import ToastMessage from "../toastMessage/toastMessage.jsx"
import { Dialog, TextField } from '@mui/material'
import rolesServices from '../../services/roles.jsx'

export default function CreateRolePopup ({ open, onClose, role }) {
    const authData = JSON.parse(localStorage.getItem('auth'))
    const { createRole, updateRole, getPermissions } = rolesServices(authData?.token)
    const [ permissionsList, setPermissionsList ] = useState([])
    const [ selectedPermissions, setSelectedPermissions ] = useState([])
    const [toast, setToast] = useState({
        visible: false,
        message: "",
        type: 'success'
    })
    const ESTADO_INICIAL = !role ? {
        key: '',
        name: '',
        description: ''
    } : {
        key: role?.key,
        name: role?.name,
        description: role?.description
    }
    const [formData, setFormData] = useState(ESTADO_INICIAL)

    useEffect(() => {
        setFormData({
            key: role?.key || '',
            name: role?.name || '',
            description: role?.description || ''
        })

        setSelectedPermissions(role?.permissions || [])
    }, [role])

    useEffect(() => {
        const fetchPermissions = async () => {
            const permissions = await getPermissions()

            const formattedPermissions = permissions.map((p) => ({
                key: p.key,
                description: p.description,
                group: p.group
            }))

            setPermissionsList(formattedPermissions)
        }

        fetchPermissions()
    }, [])

    
    const selectPermission = (key) => {
        if (selectedPermissions.includes(key)) {
            setSelectedPermissions((prev) => prev.filter((p) => p !== key))
        } else {
            setSelectedPermissions([...selectedPermissions, key])
        }
    }

    const handleFormatDataChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleClose = (e) => {
        setFormData(ESTADO_INICIAL)
        setSelectedPermissions(role?.permissions || [])

        onClose(e)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const roleData = {
                name: formData.name,
                key: formData.key,
                description: formData.description,
                permissions: selectedPermissions
            }

            console.log(roleData);

            const result = role ? await updateRole(role?.key, roleData) : await createRole(roleData)

            if (!result.success) {
                throw new Error(result.body)
            }

            setToast({
                visible: true,
                message: role ? `Cargo ${roleData.name} atualizado com sucesso` : `Cargo ${roleData.name} cadastrado com sucesso`,
                type: "success"
            })

            handleClose(e)
            
        } catch (error) {
            setToast({
                visible: true,
                message: error.message || "Ocorreu um erro",
                type: "error"
            })
        }
    }

    const hideToast = () => {
        setToast((prev) => ({
            ...prev,
            visible: false,
        }))
    }

    return (
        <>
            <Dialog open={open} onClose={handleClose}>
                <div className={styles.popupContainer}>
                    <div className={styles.popupHeader}><b>Please, add your plate's information</b></div>

                    <div className={styles.popupContent}>
                        <form onSubmit={handleSubmit}>
                            <div className={styles.fieldContainer}>
                                <TextField onChange={handleFormatDataChange} className={styles.textField} value={formData.name} label="Name" name="name" required type="text"></TextField>
                                <TextField onChange={handleFormatDataChange} className={styles.textField} label="Key" value={formData.key} name="key" required type="text"></TextField>
                            </div>
                            <TextField onChange={handleFormatDataChange} className={styles.textField} label="Description" value={formData.description} name="description" required type="text" multiline rows={3}></TextField>

                            <fieldset className={styles.permissionsField}>
                                <legend>Select this role's permissions:</legend>

                                <div className={styles.permissionsContainer}>
                                    {permissionsList.map((p) => {
                                        const selected = selectedPermissions.includes(p.key)

                                        return (
                                            <label key={p.key} className={styles.permissionBox}>
                                                <div>
                                                    <div className={styles.checkboxDiv}>
                                                        <input type="checkbox" checked={selected} onChange={() => selectPermission(p.key)} />
                                                        <div><b>{p.key}</b></div>
                                                    </div>
                                                    <div>{p.description}</div>
                                                    <div>Group: {p.group}</div>
                                                </div>
                                            </label>
                                        )
                                    })}
                                </div>
                            </fieldset>

                            {role ? (
                                <button type='submit'>Save Changes</button>
                            ) : (
                                <button type='submit'>Create Role</button>
                            )}
                        </form>
                    </div>
                </div>
            </Dialog>

            <ToastMessage visible={toast.visible} onHide={hideToast} message={toast.message} type={toast.type}></ToastMessage>
        </>
    )
}