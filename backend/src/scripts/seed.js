"Arquivo reposnável por pegar as permissões definidas no arquivo permissions.js e cadastrá-las no mongo db. Ele deve ser reexecutável e não duplicar registros"

/*
Esse arquivo deve:
Importar a conexão com o MongoDB e o catálogo de permissões.
Criar um índice único para o campo key da coleção permissions.
Percorrer o catálogo e cadastrar ou atualizar cada permissão.
Encerrar a execução e fechar a conexão com o banco.
*/

import { config } from 'dotenv'
import { Mongo } from '../database/mongo.js'
import permissions from '../config/permissions.js'

config()

async function seed() {
    try {
        const connectionResult = await Mongo.connect({
            mongoConnectionString: process.env.MONGO_CS,
            mongoDbName: process.env.MONGO_DB_NAME
        })

        if (!Mongo.db) {
            throw new Error(
                connectionResult.error?.message ?? "Não foi possível conectar ao MongoDB"
            )
        }

        console.log('Conexão com MongoDB estabelecida!');

        const permissionsCollection = Mongo.db.collection('permissions')

        await permissionsCollection.createIndex(
            {key: 1},
            {unique: true}
        )

        // Inserindo permissões no mongo
        for (const permission of permissions) {
            const now = new Date()

            await permissionsCollection.updateOne(
                {key: permission.key},
                {
                    $set: {
                        description: permission.description,
                        group: permission.group,
                        updatedAt: now
                    },
                    $setOnInsert: {
                        createdAt: now
                    }
                },
                { upsert: true }
            )
        }
    } catch (error) {
        console.error('Erro ao executar seed: ', error)
        process.exitCode = 1
    } finally {
        if (Mongo.client) {
            await Mongo.client.close()
        }
    }
}

seed()