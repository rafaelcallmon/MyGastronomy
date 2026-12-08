import UsersDataAccess from "../dataAccess/users.js"
import {ok, serverError} from "../helpers/httpResponse.js"

export default class UsersControllers {
    constructor() {
        this.dataAccess = new UsersDataAccess()
    }

    async getUsers() {
        try {
            const users = await this.dataAccess.getUsers()

            return ok(users)
        } catch (error) {
            return serverError(error)
        }
    }

    async getUserById(userId) {
        try {
            const user = await this.dataAccess.getUserById(userId)

            return ok(user)
        } catch (error) {
            return serverError(error)
        }
    }

    async getUserInfo(userId) {
        try {
            const userInfo = await this.dataAccess.getUserInfo(userId)

            return ok(userInfo)
        } catch (error) {
            return serverError(error)
        }
    }

    async deleteUser(userId, user) {
        try {
            const result = await this.dataAccess.deleteUser(userId, user)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async updateUser(userId, userData, user) {
        try {
            const result = await this.dataAccess.updateUser(userId, userData, user)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

}