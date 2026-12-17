import { Mongo } from "../database/mongo.js"
import { ObjectId } from "mongodb"
import crypto from 'crypto'

const collectionName = 'users'

export default class UsersDataAccess {
    async getUsers() {
        const result = await Mongo.db
        .collection(collectionName)
        .aggregate([
            {
                $lookup: {
                    from: 'roles',
                    localField: 'roleKey',
                    foreignField: 'key',
                    as: 'role'
                }
            }, {
                $unwind: {
                    path: '$role',
                    preserveNullAndEmptyArrays: true
                }
            }
        ])
        .toArray()

        return result
    }

    async getUserById(userId) {
        const result = await Mongo.db
            .collection(collectionName)
            .aggregate([
                {
                    $match: {
                        _id: new ObjectId(userId)
                    }
                },
                {
                    $lookup: {
                        from: 'roles',
                        localField: 'roleKey',
                        foreignField: 'key',
                        as: 'role'
                    }
                },
                {
                    $unwind: {
                        path: '$role',
                        preserveNullAndEmptyArrays: true
                    }
                }
            ])
            .next()

        return result
    }

    async getUserInfo(userId) {
        const result = await Mongo.db
        .collection(collectionName)
        .aggregate([
            {
                $match: {
                    _id: new ObjectId(userId)
                }
            },
            {
                $lookup: {
                    from: 'roles',
                    localField: 'roleKey',
                    foreignField: 'key',
                    as: 'role'
                }
            },
            {
                $unwind: {
                    path: '$role',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: "orders",
                    let: {userId: "$_id"},
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: ["$userId", "$$userId"]
                                }
                            }
                        },
                        {
                            $group: {
                                _id: null,
                                total: { $sum: 1 },
                                completed: {
                                    $sum: {
                                        $cond: [
                                            {$eq: ["$pickUpStatus", "Completed"]},
                                            1,
                                            0
                                        ]
                                    }
                                },
                                pending: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$pickUpStatus", "Pending"] },
                                            1,
                                            0
                                        ]
                                    }
                                },
                                canceled: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$pickUpStatus", "Canceled"] },
                                            1,
                                            0
                                        ]
                                    }
                                }
                            }
                        }
                    ],
                    as: "ordersStats"
                }
            },
            {
                $unwind: {
                    path: "$ordersStats",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    ordersStats: {
                        $ifNull: [
                            "$ordersStats",
                            {
                                total: 0,
                                completed: 0,
                                pending: 0,
                                canceled: 0
                            }
                        ]
                    }
                }
            },
            {
                $project: {
                    password: 0,
                    salt: 0
                }
            }
        ])
        .toArray()

        return result
    }

    async deleteUser(userId, user) {
        const userFound = await Mongo.db
        .collection(collectionName)
        .findOne({_id: new ObjectId(userId)})

        if (!userFound) {
            throw new Error("User not found")
        }

        if (userId !== user._id && !user.role.permissions.some((p) => p.key === 'users.delete')) {
            throw new Error("You cannot delete other users")
        }

        const result = await Mongo.db
        .collection(collectionName)
        .findOneAndDelete({ _id: new ObjectId(userId) })

        return result
    }

    async updateUser(userId, userData, user) {
        const userFound = await Mongo.db
        .collection(collectionName)
        .findOne({_id: new ObjectId(userId)})

        if (!userFound) {
            throw new Error("User not found")
        }

        if (userId !== user._id && !user.role.permissions.some((p) => p.key === 'users.update')) {
            throw new Error("You cannot change other users data")
        }

        if (userData.password) {
                const salt = crypto.randomBytes(16)
                crypto.pbkdf2(userData.password, salt, 310000, 16, 'sha256', async (error, hashedPassword) => {
                    if (error) {
                        throw new Error('Error during hashing password')
                    }

                    userData = { ...userData, password: hashedPassword, salt }
            
                    const result = await Mongo.db
                    .collection(collectionName)
                    .findOneAndUpdate(
                        { _id: new ObjectId(userId) },
                        { $set: userData }
                    )

                    return result
            })
        } else {
            const result = await Mongo.db
            .collection(collectionName)
            .findOneAndUpdate(
                { _id: new ObjectId(userId) },
                { $set: userData }
            )

            return result
        }
    }

}