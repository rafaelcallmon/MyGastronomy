import express from 'express'
import PlatesControllers from '../controllers/plates.js'
import authMiddleware from '../middlewares/auth.js'
import adminMiddleware from '../middlewares/admin.js'
import permissionsMiddleware from '../middlewares/permissions.js'

const platesRouter = express.Router()

const platesControllers = new PlatesControllers()

// Todos os pratos
platesRouter.get('/', authMiddleware, permissionsMiddleware('plates.view'), async (req, res) => {
    const { success, statusCode, body } = await platesControllers.getPlates()

    res.status(statusCode).send({ success, statusCode, body })
})

// Só os disponíveis
platesRouter.get('/availables', authMiddleware, async (req, res) => {
    const { success, statusCode, body } = await platesControllers.getAvailablePlates()

    res.status(statusCode).send({ success, statusCode, body })
})

// Criar prato
platesRouter.post('/', authMiddleware, permissionsMiddleware('plates.create'), async (req, res) => {
    const { success, statusCode, body } = await platesControllers.addPlate(req.body)

    res.status(statusCode).send({ success, statusCode, body})
})

// Adicionar vários pratos
platesRouter.post('/multiples', authMiddleware, permissionsMiddleware('plates.create'), async (req, res) => {
    const { success, statusCode, body } = await platesControllers.addMultiplePlates(req.body)

    res.status(statusCode).send({ success, statusCode, body})
})

// Deletar prato
platesRouter.delete('/:id', authMiddleware, permissionsMiddleware('plates.delete'), async (req, res) => {
    const { success, statusCode, body } = await platesControllers.deletePlate(req.params.id)

    res.status(statusCode).send({ success, statusCode, body })
})

// Deletar vários pratos
platesRouter.delete('/delete/delete-many', authMiddleware, permissionsMiddleware('plates.delete'), async (req, res) => {    
    const { success, statusCode, body } = await platesControllers.deleteManyPlates(req.body)

    res.status(statusCode).send({ success, statusCode, body })
})


// Atualizar dados do pratos
platesRouter.put('/:id', authMiddleware, permissionsMiddleware('plates.update'), async (req, res) => {
    const { success, statusCode, body } = await platesControllers.updatePlate(req.params.id, req.body)

    res.status(statusCode).send({ success, statusCode, body })
})

export default platesRouter