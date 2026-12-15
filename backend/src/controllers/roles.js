import RolesDataAccess from "../dataAccess/roles.js"
import {ok, serverError} from "../helpers/httpResponse.js"

export default class RolesController {
    constructor() {
        this.dataAccess = new RolesDataAccess()
    }

    async createRole(roleData) {
        try {
            const result = await this.dataAccess.createRole(roleData)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async getAllRoles() {
        try {
            const roles = await this.dataAccess.getAllRoles()

            return ok(roles)
        } catch (error) {
            return serverError(error)
        }
    }

    async updateRole(roleKey, roleData) {
        try {
            const result = await this.dataAccess.updateRole(roleKey, roleData)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async deleteRole(roleKey)  {
        try {
            const result = await this.dataAccess.deleteRole(roleKey)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async getAllPermissions() {
        try {
            const permissions = await this.dataAccess.getPermissions()

            return ok(permissions)
        } catch (error) {
            return serverError(error)
        }
    }
}