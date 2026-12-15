import { Mongo } from "../database/mongo.js"
import { ObjectId } from "mongodb"

const collectionName = 'roles'

export default class RolesDataAccess {
    async createRole(roleData) {
        if (!roleData.name || !roleData.key || !roleData.description || !Array.isArray(roleData.permissions) || roleData.permissions.length < 1) {
            throw new Error("Insuficient data, please inform: key, name, description and the list of permissions")
        }

        const uniquePermissions = [...new Set(roleData.permissions)]

        for (const p of uniquePermissions) {
            const permission = await Mongo.db
            .collection('permissions')
            .findOne({ key: p })

            if (!permission) {
                throw new Error(`Permission with key ${p} not found`)
            }
        }

        const roleExists = await Mongo.db
        .collection(collectionName)
        .findOne({key: roleData.key})

        if (roleExists) {
            throw new Error(`A role with the key: ${roleData.key} already exists`)
        }

        const now = new Date()

        const result = await Mongo.db
        .collection(collectionName)
        .insertOne({
            key: roleData.key.trim().toLowerCase(),
            name: roleData.name.trim(),
            description: roleData.description.trim(),
            isAdmin: false,
            isSystem: false,
            permissions: uniquePermissions,
            createdAt: now,
            updatedAt: now
        })

        return result
    }

    async getAllRoles() {
        const result = await Mongo.db
        .collection(collectionName)
        .find({})
        .toArray()

        return result
    }

    async updateRole(roleKey, roleData) {
        const allowedFields = ["name", "description", "key", "permissions"];

        const filteredData = Object.fromEntries(
            Object.entries(roleData).filter(([key]) =>
                allowedFields.includes(key)
            )
        );



        if (Object.keys(filteredData).length === 0) {
            throw new Error("No valid fields provided for update");
        }

        const roleExists = await Mongo.db
        .collection(collectionName)
        .findOne({key: roleKey})

        if (!roleExists) {
            throw new Error(`Role not found with key ${roleKey}.`)
        }

        if (roleExists.isSystem) {
            throw new Error(`Default system roles cannot be edited`)
        }

        if (Array.isArray(filteredData.permissions)) {
            const uniquePermissions = [...new Set(filteredData.permissions)]

            for (const p of uniquePermissions) {
                const permission = await Mongo.db
                .collection('permissions')
                .findOne({ key: p })

                if (!permission) {
                    throw new Error(`Permission with key ${p} not found`)
                }
            }
        }

        if (filteredData.permissions.length === 0) {
            throw new Error(`A role cannot have 0 permissions`)
        }

        const finalData = {
            ...filteredData,
            updatedAt: new Date()
        }

        const result = await Mongo.db
        .collection(collectionName)
        .findOneAndUpdate(
            { key: roleKey },
            { $set: finalData }
        )

        return result
    }

    async deleteRole(roleKey) {
        const role = await Mongo.db
        .collection(collectionName)
        .findOne({key: roleKey})

        if (!role) {
            throw new Error(`Role not foun with key ${roleKey}.`)
        }

        if (role.isSystem) {
            throw new Error(`Default system roles cannot be deleted`)
        }

        const users = await Mongo.db
        .collection('users')
        .find({roleKey: role.key})
        .toArray()

        if (users.length !== 0) {
            throw new Error(`You cannot delete a role with users attached to it.`)
        }

        const result = await Mongo.db
        .collection(collectionName)
        .findOneAndDelete({ key: roleKey })

        return result
    }
    async getPermissions() {
        const result = await Mongo.db
        .collection('permissions')
        .find({})
        .toArray()

        return result
    }
}