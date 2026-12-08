
export default function adminMiddleware (req, res, next) {
    const user = req.user

    if (!user.role.isAdmin) {
        return res.status(403).send({
            success: false,
            message: 'Forbidden'
        })
    }

    next()
}