import OrdersDataAccess from "../dataAccess/orders.js"
import {ok, serverError} from "../helpers/httpResponse.js"

export default class OrdersControllers {
    constructor() {
        this.dataAccess = new OrdersDataAccess()
    }

    async getOrders() {
        try {
            const orders = await this.dataAccess.getOrders()

            return ok(orders)
        } catch (error) {
            return serverError(error)
        }
    }

    async getOrdersByUserId(userId, user) {
        try {
            const orders = await this.dataAccess.getOrdersByUserId(userId, user)

            return ok(orders)
        } catch (error) {
            return serverError(error)
        }
    }

    async addOrder(ordersData, user) {
        try {
            const result = await this.dataAccess.addOrder(ordersData, user) 

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async deleteOrder(ordersId, user) {
        try {
            const result = await this.dataAccess.deleteOrder(ordersId, user)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async updateOrder(ordersId, ordersData) {
        try {
            const result = await this.dataAccess.updateOrder(ordersId, ordersData)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async cancelOrder(orderId, user) {
        try {
            const result = await this.dataAccess.cancelOrder(orderId, user)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

    async completeOrder(orderId, user) {
        try {
            const result = await this.dataAccess.completeOrder(orderId, user)

            return ok(result)
        } catch (error) {
            return serverError(error)
        }
    }

}