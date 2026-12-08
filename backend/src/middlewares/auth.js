import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'
import { Mongo } from '../database/mongo.js'

export default async function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).send({
            success: false,
            message: 'Token not provided'
        })
    }

    const token = authHeader.split(' ')[1]

    let tokenData

    try {
        tokenData = jwt.verify(token, process.env.JWT_SECRET)
    } catch (error) {
        return res.status(401).send({
            success: false,
            message: 'Invalid token'
        })
    }

    // Verificando se o identificador do usuário é válido
    if (
        typeof tokenData._id !== 'string' ||
        !/^[a-fA-F0-9]{24}$/.test(tokenData._id)
    ) {
        return res.status(401).send({
            success: false,
            message: 'Invalid user identifier'
        })
    }

    // Buscando o usuário no banco
    const user = await Mongo.db
        .collection('users')
        .findOne(
            { _id: new ObjectId(tokenData._id) },
            { projection: { password: 0, salt: 0 } }
        )

    if (!user) {
        return res.status(401).send({
            success: false,
            message: 'User not found'
        })
    }

    // Buscando o cargo associado ao usuário
    const role = await Mongo.db
        .collection('roles')
        .findOne({ key: user.roleKey })

    if (!role) {
        return res.status(403).send({
            success: false,
            message: 'User role not found'
        })
    }

    // Disponibilizando os dados do usuário para as próximas etapas
    req.user = {
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: {
            key: role.key,
            name: role.name,
            isAdmin: role.isAdmin,
            permissions: role.permissions ?? []
        }
    }

    next()
}