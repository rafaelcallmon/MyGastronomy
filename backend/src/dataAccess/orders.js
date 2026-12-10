import { Mongo } from "../database/mongo.js"
import { ObjectId } from "mongodb"

const collectionName = 'orders'

function validateDateFormat(value) {
    const regex = /^(?:[01]\d|2[0-3]):[0-5]\d - (0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;

    if (!regex.test(value)) return false;

    const [day, month, year] = value
        .split(" - ")[1]
        .split("/")
        .map(Number);

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
}

export default class OrdersDataAccess {
    async getOrders() {
        const result = await Mongo.db
        .collection(collectionName)
        .aggregate([
            {
                $lookup: {
                    from: 'orderItems',
                    localField: '_id',
                    foreignField: 'orderId',
                    as: 'orderItems'
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'userDetails' 
                }
            },
            {
                $project: {
                    'userDetails.password': 0,
                    'userDetails.salt': 0
                }
            }
        ])
        .toArray()

        return result
    }

    async getOrdersByUserId(userId, user) {
        const userFound = await Mongo.db
        .collection('users')
        .findOne({_id: new ObjectId(userId)})

        console.log(user);
        

        if (!userFound) {
            throw new Error("User not found")
        }

        if (userFound._id.toString() !== user._id.toString() && !user.role.permissions.some(p => p.key === 'orders.view_all')) {
            throw new Error(`You cannot get other users' orders.`)
        }

        const result = await Mongo.db
        .collection(collectionName)
        .aggregate([
            {
                $match: { userId: new ObjectId(userId) }
            },
            {
                $lookup: {
                    from: 'orderItems',
                    localField: '_id',
                    foreignField: 'orderId',
                    as: 'orderItems'
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'userDetails' 
                }
            },
            {
                $project: {
                    'userDetails.password': 0,
                    'userDetails.salt': 0
                }
            }
        ])
        .toArray()

        return result
    }

    async addOrder(orderData, user) {
        console.log(orderData);
        
        const { items, ...orderDataRest } = orderData
        

        if (!validateDateFormat(orderDataRest.pickupTime)) {
            throw new Error(`Invalid pickup time input: ${orderDataRest.pickupTime}. Please use this format: 00:00 - DD/MM/YYYY with a valid date and hour`)
        }

        const userFound = await Mongo.db
        .collection('users')
        .findOne({_id: new ObjectId(orderDataRest.userId)})

        if (!userFound) {
            throw new Error("User not found")
        }

        if (userFound._id.toString() !== user._id.toString()) {
            throw new Error(`You make an order for other user`)
        }

        await Promise.all(
            items.map(async (item) => {
                const plate = await Mongo.db
                    .collection('plates')
                    .findOne({_id: new ObjectId(item.plateId)})

                if (!plate) {
                    throw new Error(`Plate with id: ${item.plateId} cannot be found`)
                }

                item.name = plate.name
                item.price = plate.price
                item.description = plate.description
                item.ingredients = plate.ingredients
                item.category = plate.category
                item.imgUrl = plate.imgUrl
                item.subtotal = plate.price * item.quantity
            })
        )

        let total = 0

        items.forEach(item => {
            total = total + item.subtotal
        });

        orderDataRest.createdAt = new Date()
        orderDataRest.pickUpStatus = 'Pending'
        orderDataRest.userId = new ObjectId(orderDataRest.userId)
        orderDataRest.total = total

        const newOrder = await Mongo.db
        .collection(collectionName)
        .insertOne(orderDataRest)

        if (!newOrder.insertedId) {
            throw new Error("Order cannot be inserted")
        }

        items.map((item => {
            item.orderId = new ObjectId(newOrder.insertedId)
        }))

        const result = await Mongo.db
        .collection('orderItems')
        .insertMany(items)

        return result
    } 

    async deleteOrder(orderId, user) {
        const order = await Mongo.db
        .collection(collectionName)
        .findOne({ _id: new ObjectId(orderId) })

        if (!order) {
            throw new Error("Order not found")
        }


        const userFound = await Mongo.db
        .collection('users')
        .findOne({_id: new ObjectId(order.userId)})

        if (!userFound) {
            throw new Error("User not found")
        }

        if (userFound._id.toString() !== user._id.toString() && !user.role.isAdmin) {
            throw new Error(`You cannot delete other users orders`)
        }

        const itemsToDelete = await Mongo.db
        .collection('orderItems')
        .deleteMany({orderId: new ObjectId(orderId)})

        const orderToDelete = await Mongo.db
        .collection(collectionName)
        .findOneAndDelete({ _id: new ObjectId(orderId) })

        const result = {
            itemsToDelete,
            orderToDelete
        }

        return result
    }

    async updateOrder(orderId, orderData) {
        const result = await Mongo.db
            .collection(collectionName)
            .findOneAndUpdate(
                { _id: new ObjectId(orderId) },
                { $set: orderData }
            )

            return result
    }

    async cancelOrder(orderId, user) {
        const order = await Mongo.db
            .collection(collectionName)
            .findOne({_id: new ObjectId(orderId)})

        if (!order) {
            throw new Error("Order not found")
        }

        if (order.userId.toString() !== user._id.toString() && !user.role.permissions.some(p => p.key === 'orders.update')) {
            throw new Error("You can't change the status of this order")
        }

        if (order.pickUpStatus !== 'Pending') {
            throw new Error(`This order cannot be canceled. Pickup status: ${order.pickUpStatus}`)
        }

        const result = await Mongo.db
            .collection(collectionName)
            .findOneAndUpdate(
                {_id: new ObjectId(orderId)},
                {$set: {pickUpStatus: 'Canceled'}}
            )

        return result
    }

    async completeOrder(orderId, user) {
        const order = await Mongo.db
        .collection(collectionName)
        .findOne({_id: new ObjectId(orderId)})

        if (!order) {
            throw new Error("Order not found!")
        }

        if (order.userId.toString() !== user._id.toString() && !user.role.permissions.some(p => p.key === 'orders.update')) {
            throw new Error("You can't change the status of this order")
        }

        if (order.pickUpStatus !== "Pending") {
            throw new Error(`This order cannot be completed. Pickup status: ${order.pickUpStatus}`)
        }

        const result = await Mongo.db
            .collection(collectionName)
            .findOneAndUpdate(
                {_id: new ObjectId(orderId)},
                {$set: {pickUpStatus: 'Completed'}}
            )

        return result
    }
}