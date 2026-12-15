import express from 'express'
import RolesController from '../controllers/roles.js'
import authMiddleware from '../middlewares/auth.js'
import permissionsMiddleware from '../middlewares/permissions.js'

const rolesRouter = express.Router()

const rolesControllers = new RolesController()

// Criar cargo
rolesRouter.post('/create', authMiddleware, permissionsMiddleware('roles.create'), async (req, res) => {
    const { success, statusCode, body } = await rolesControllers.createRole(req.body)

    res.status(statusCode).send({success, statusCode, body})
})

// Listar todos os cargos
rolesRouter.get('/', authMiddleware, permissionsMiddleware('roles.view'), async (req, res) => {
    const { success, statusCode, body } = await rolesControllers.getAllRoles()

    res.status(statusCode).send({success, statusCode, body})
})

// Atualizar cargo
rolesRouter.put('/edit/:roleKey', authMiddleware, permissionsMiddleware('roles.update'), async (req, res) => {
    const { success, statusCode, body } = await rolesControllers.updateRole(req.params.roleKey, req.body)

    res.status(statusCode).send({success, statusCode, body})
})

// Excluir cargo
rolesRouter.delete('/delete/:roleKey', authMiddleware, permissionsMiddleware('roles.delete'), async (req, res) => {
    const { success, statusCode, body } = await rolesControllers.deleteRole(req.params.roleKey)

    res.status(statusCode).send({success, statusCode, body})
})

// Listar permissões
rolesRouter.get('/permissions', authMiddleware, permissionsMiddleware('roles.manage_permissions'), async (req, res) => {
    const { success, statusCode, body } = await rolesControllers.getAllPermissions()

    res.status(statusCode).send({success, statusCode, body})
})

export default rolesRouter