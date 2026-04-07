# Gestão de Produtos — Frontend Vue.js

SPA desenvolvida em Vue 3 + Vue Router + Vite para gerenciamento de produtos.

## 🖥️ Telas

| Tela | Rota | Descrição |
|------|------|-----------|
| **Home** | `/` | Dashboard com estatísticas e visão geral |
| **Produtos** | `/produtos` | Listagem, busca, filtro por categoria e exclusão |
| **Formulário** | `/produtos/novo` e `/produtos/:id/editar` | Cadastro e edição de produto |

## ✅ Requisitos atendidos

- ✅ SPA com Vue.js 3
- ✅ CRUD completo (Create, Read, Update, Delete) chamando a API REST
- ✅ 3 telas com navegação entre elas via Vue Router
- ✅ Persistência no banco via backend

## 🚀 Como rodar

### Pré-requisitos
- Node.js 18+
- Backend rodando em `http://localhost:8080`

### Instalação e execução

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev
```

Acesse: **http://localhost:5173**

### Build para produção

```bash
npm run build
npm run preview
```

## 📁 Estrutura do projeto

```
src/
├── assets/
│   └── main.css          # Design system global (CSS variables)
├── router/
│   └── index.js          # Vue Router com 3 rotas
├── services/
│   └── produtosService.js # Chamadas à API REST
└── views/
    ├── Home.vue           # Tela 1 — Dashboard
    ├── Produtos.vue       # Tela 2 — Listagem + busca + delete
    └── ProdutoForm.vue    # Tela 3 — Criar / Editar produto
```

## 🔗 Endpoints utilizados

| Método | Endpoint | Uso |
|--------|----------|-----|
| GET | `/api/produtos` | Listar todos |
| GET | `/api/produtos/:id` | Buscar para edição |
| GET | `/api/produtos/buscar?termo=` | Busca por texto |
| POST | `/api/produtos` | Criar novo |
| PUT | `/api/produtos/:id` | Atualizar |
| DELETE | `/api/produtos/:id` | Deletar |
