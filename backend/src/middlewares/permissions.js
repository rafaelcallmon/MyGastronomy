export default function permissionsMiddleware(permission) {
    return (req, res, next) => {
        const user = req.user
        

        if (!user.role.permissions.some((p) => p === permission)) {
            return res.status(403).send({
                success: false,
                message: `Forbidden. You do not have the necessary permission: ${permission}`
            })
        }

        next()
    }
}