const express = require("express");
const mongoose = require("mongoose");
const { conectar } = require("./db");

const app = express();
app.use(express.json());

const produtoSchema = new mongoose.Schema(
    {
        nome: { type: String, required: true },
        preco: { type: Number, required: true }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true }
    }
);

const Produto = mongoose.model("Produto", produtoSchema);

app.get("/produtos", async (req, res) => {
    try {
        const produtos = await Produto.find().sort({ _id: 1 });
        res.json(produtos);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao buscar produtos"
        });
    }
});

app.get("/produtos/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({
            erro: "Produto não encontrado"
        });
    }

    try {
        const produto = await Produto.findById(req.params.id);

        if (!produto) {
            return res.status(404).json({
                erro: "Produto não encontrado"
            });
        }

        res.json(produto);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao buscar produto"
        });
    }
});

app.post("/produtos", async (req, res) => {
    const { nome, preco } = req.body;

    if (!nome || preco === undefined || preco <= 0) {
        return res.status(400).json({
            erro: "Nome e preço válido são obrigatórios"
        });
    }

    try {
        const produto = await Produto.create({
            nome,
            preco
        });

        res.status(201).json(produto);
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao criar produto"
        });
    }
});

conectar()
    .then(() => {
        app.listen(3001, () => {
            console.log("Produtos rodando na porta 3001");
        });
    })
    .catch((erro) => {
        console.error("Falha ao conectar no MongoDB:", erro.message);
        process.exit(1);
    });
