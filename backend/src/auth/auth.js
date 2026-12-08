import express from 'express'
import passport from 'passport'
import LocalStrategy from 'passport-local'
import crypto from 'crypto'
import { Mongo } from '../database/mongo.js'
import jwt from 'jsonwebtoken'
import {ObjectId} from 'mongodb'

const collectionName = 'users'

passport.use(new LocalStrategy({usernameField: 'email'}, async(email, password, callback) => {
    const user = await Mongo.db
    .collection(collectionName)
    .findOne({email: email})

    if(!user) {
        return callback(null, false)
    }

    const saltBuffer = user.salt.buffer

    crypto.pbkdf2(password, saltBuffer, 310000, 16, 'sha256', (error, hashedPassword) => {
        if (error) {
            return callback(null, false)
        }

        const userPasswordBuffer = Buffer.from(user.password.buffer)

        // Se elas não forem iguais
        if(!crypto.timingSafeEqual(userPasswordBuffer, hashedPassword)) {
            return callback(null, false)
        }

        // Separando password e salt por segurança
        const { password, salt, ...rest } = user

        return callback(null, rest)
    })
}))

const authRouter = express.Router()

authRouter.post('/signup', async (req, res) => {
    const checkUser = await Mongo.db
    .collection(collectionName)
    .findOne({ email: req.body.email })

    if (checkUser) {
        return res.status(500).send({
            success: false,
            statusCode: 500,
            body: {
                text: 'User already exists!'
            }
        })
    }

    const role = await Mongo.db
        .collection('roles')
        .findOne({ key: 'cliente' })

    if (!role) {
        return res.status(500).send({
            success: false,
            statusCode: 500,
            body: {
                text: 'Default user role not found!'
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
        .collection(collectionName)
        .insertOne({
            fullname: req.body.fullname,
            email: req.body.email,
            password: hashedPassword,
            salt: salt,
            roleKey: "cliente"
        })

        if (result.insertedId) {
            const user = await Mongo.db
            .collection(collectionName)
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

authRouter.post('/login', async (req, res) => {

    passport.authenticate('local', async (error, user) => {
        if (error) {
            return res.status(500).send({
                success: false,
                statusCode: 500,
                body: {
                    text: 'Error during authentication',
                    error
                }
            });
        }

        if (!user) {
            return res.status(400).send({
                success: false,
                statusCode: 400,
                body: {
                    text: 'Credentials are not correct'
                }
            })
        }

        const token = jwt.sign(
                { _id: user._id.toString(), roleKey: user.roleKey },
                process.env.JWT_SECRET
            )

        const role = await Mongo.db
        .collection('roles')
        .findOne({ key: user.roleKey })

        if (!role) {
            return res.status(500).send({
                success: false,
                statusCode: 500,
                body: {
                    text: 'User role not found!'
                }
            })
        }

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

        return res.status(200).send({
                success: true,
                statusCode: 200,
                body: {
                    text: 'User logged in correctly',
                    user: publicUser,
                    token
                }
            })


    })(req, res)
})

authRouter.get('/authenticate', async (req, res) => {
    const authHeader = req.headers.authorization

    if (!authHeader) {
        return res.status(401).send({
            success: false,
            message: 'Token not provided'
        })
    }

    const token = authHeader.split(' ')[1]

    try {
        const tokenData = jwt.verify(token, process.env.JWT_SECRET)

        const user = await Mongo.db
            .collection(collectionName)
            .findOne({
                _id: new ObjectId(tokenData._id)
            })

        if (!user) {
            return res.status(401).send({
                success: false,
                message: 'User not found'
            })
        }

        const role = await Mongo.db
        .collection('roles')
        .findOne({ key: user.roleKey })

        if (!role) {
            return res.status(403).send({
                success: false,
                message: 'User role not found'
            })
        }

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
    
        req.user = publicUser
    
        return res.status(200).send({
                success: true,
                statusCode: 200,
                body: publicUser
            })
    } catch (error) {
        res.status(401).send({
                success: false,
                message: 'Invalid token'
            })
        }
})

export default authRouter