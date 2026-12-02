const express = require("express");
const mongoose = require("mongoose");
const { conectar } = require("./db");

const app = express();
app.use(express.json());

const clienteSchema = new mongoose.Schema(
    {
        nome: { type: String, required: true },
        sobrenome: { type: String, required: true },
        telefone: { type: String },
        email: { type: String, required: true, unique: true }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true }
    }
);

const Cliente = mongoose.model("Cliente", clienteSchema);

app.get("/clientes", async (req, res) => {
    try {
        const clientes = await Cliente.find().sort({ _id: 1 });
        res.json(clientes);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao buscar clientes"
        });
    }
});

app.get("/clientes/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({
            erro: "Cliente não encontrado"
        });
    }

    try {
        const cliente = await Cliente.findById(req.params.id);

        if (!cliente) {
            return res.status(404).json({
                erro: "Cliente não encontrado"
            });
        }

        res.json(cliente);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao buscar cliente"
        });
    }
});

app.post("/clientes", async (req, res) => {
    const { nome, sobrenome, telefone, email } = req.body;

    if (!nome || !sobrenome || !email) {
        return res.status(400).json({
            erro: "Nome, sobrenome e email são obrigatórios"
        });
    }

    try {
        const cliente = await Cliente.create({
            nome,
            sobrenome,
            telefone,
            email
        });

        res.status(201).json(cliente);
    } catch (erro) {
        if (erro.code === 11000) {
            return res.status(409).json({
                erro: "Já existe um cliente com esse email"
            });
        }

        res.status(500).json({
            erro: "Erro ao criar cliente"
        });
    }
});

conectar()
    .then(() => {
        app.listen(3003, () => {
            console.log("Clientes rodando na porta 3003");
        });
    })
    .catch((erro) => {
        console.error("Falha ao conectar no MongoDB:", erro.message);
        process.exit(1);
    });
