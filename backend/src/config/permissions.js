"Arquivo responsável por definir quais permissões existem no sistema. O seed utilizará essas informações para cadastrar ou atualizar os documento da coleção permissions"


const permissions = [
    // Usuários
    {
        key: 'users.view',
        description: 'Visualizar usuários',
        group: 'Usuários'
    },
    {
        key: 'users.view_details',
        description: 'Visualizar detalhes de usuários',
        group: 'Usuários'
    },
    {
        key: 'users.create',
        description: 'Cadastrar usuários',
        group: 'Usuários'
    },
    {
        key: 'users.update',
        description: 'Editar usuários',
        group: 'Usuários'
    },
    {
        key: 'users.delete',
        description: 'Excluir usuários',
        group: 'Usuários'
    },

    // Pratos
    {
        key: 'plates.view',
        description: 'Visualizar pratos',
        group: 'Pratos'
    },
    {
        key: 'plates.create',
        description: 'Cadastrar pratos',
        group: 'Pratos'
    },
    {
        key: 'plates.update',
        description: 'Editar pratos',
        group: 'Pratos'
    },
    {
        key: 'plates.delete',
        description: 'Excluir pratos',
        group: 'Pratos'
    },

    // Pedidos
    {
        key: 'orders.view_all',
        description: 'Visualizar todos os pedidos',
        group: 'Pedidos'
    },
    {
        key: 'orders.update',
        description: 'Atualizar pedidos',
        group: 'Pedidos'
    },
    {
        key: 'orders.cancel_own',
        description: 'Cancelar próprios pedidos',
        group: 'Pedidos'
    },

    // Cargos
    {
        key: 'roles.view',
        description: 'Visualizar cargos',
        group: 'Cargos'
    },
    {
        key: 'roles.create',
        description: 'Criar cargos',
        group: 'Cargos'
    },
    {
        key: 'roles.update',
        description: 'Editar cargos',
        group: 'Cargos'
    },
    {
        key: 'roles.delete',
        description: 'Excluir cargos',
        group: 'Cargos'
    },
    {
        key: 'roles.manage_permissions',
        description: 'Gerenciar permissões dos cargos',
        group: 'Cargos'
    }
]

export default permissions
