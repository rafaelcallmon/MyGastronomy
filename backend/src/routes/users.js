import express from 'express'
import UsersControllers from '../controllers/users.js'
import authMiddleware from '../middlewares/auth.js'
import adminMiddleware from '../middlewares/admin.js'
import permissionsMiddleware from '../middlewares/permissions.js'
import crypto from 'crypto'
import { Mongo } from '../database/mongo.js'
import jwt from 'jsonwebtoken'
import {ObjectId} from 'mongodb'
import { log } from 'console'

const usersRouter = express.Router()

const usersControllers = new UsersControllers()

// Criar usuário
usersRouter.post('/create', authMiddleware, permissionsMiddleware('users.create'), async (req, res) => {
    const checkUser = await Mongo.db
    .collection('users')
    .findOne({ email: req.body.email })

    if (checkUser) {
        return res.status(500).send({
            success: false,
            statusCode: 500,
            body: {
                text: 'A user with this email already exists!'
            }
        })
    }

    console.log(req.body.roleKey);
    

    const role = await Mongo.db
        .collection('roles')
        .findOne({ key: req.body.roleKey })

    if (!role) {
        return res.status(500).send({
            success: false,
            statusCode: 500,
            body: {
                text: 'Role not found'
            }
        })
    }

    const salt = crypto.randomBytes(16)
    crypto.pbkdf2(req.body.password, salt, 310000, 16, 'sha256', async (error, hashedPassword) => {
        if (error) {
            return res.status(500).send({
                success: false,
                statusCode: 500,
                body: {
                    text: 'Error on crypto password!',
                    error
            }
        })
        }

        const result = await Mongo.db
        .collection('users')
        .insertOne({
            fullname: req.body.fullname,
            email: req.body.email,
            password: hashedPassword,
            salt: salt,
            roleKey: req.body.roleKey
        })

        if (result.insertedId) {
            const user = await Mongo.db
            .collection('users')
            .findOne({ _id: new ObjectId(result.insertedId) })

            const token = jwt.sign(
                { _id: user._id.toString(), roleKey: user.roleKey },
                process.env.JWT_SECRET
            )

            const role = await Mongo.db
            .collection('roles')
            .findOne({ key: user.roleKey })

            const publicUser = {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                role: {
                    key: role.key,
                    name: role.name,
                    isAdmin: role.isAdmin,
                    permissions: role.permissions
                }
            }

            return res.send({
                success: true,
                statusCode: 200,
                body: {
                    text: 'User registered successfully!',
                    token: token,
                    user: publicUser,
                    logged: true
                }
            })
        }
    })
})

// Pega todos os usuários
usersRouter.get('/', authMiddleware, permissionsMiddleware('users.view'), async (req, res) => {
    const { success, statusCode, body } = await usersControllers.getUsers()

    res.status(statusCode).send({ success, statusCode, body })
})

// Pega dados de um usuário específico
usersRouter.get('/:id', authMiddleware, permissionsMiddleware('users.view'), async (req, res) => {
    const { success, statusCode, body } = await usersControllers.getUserById(req.params.id)

    res.status(statusCode).send({ success, statusCode, body })
})

// Pega dados e informações de pedidos de um usuário específico
usersRouter.get('/info/:id', authMiddleware, permissionsMiddleware('users.view_details'), async (req, res) => {
    const { success, statusCode, body } = await usersControllers.getUserInfo(req.params.id)

    res.status(statusCode).send({ success, statusCode, body })
})

// Deletar usuário
usersRouter.delete('/delete/:id', authMiddleware, async (req, res) => {
    const { success, statusCode, body } = await usersControllers.deleteUser(req.params.id, req.user)

    res.status(statusCode).send({ success, statusCode, body })
})

// Atualizar usuário
usersRouter.put('/edit/:id', authMiddleware, async (req, res) => {
    const { success, statusCode, body } = await usersControllers.updateUser(req.params.id, req.body, req.user)

    res.status(statusCode).send({ success, statusCode, body })
})

export default usersRouter