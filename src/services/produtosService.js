const BASE_URL = 'http://localhost:8080/api/produtos'

export const produtosService = {
  async listar() {
    const res = await fetch(BASE_URL)
    if (!res.ok) throw new Error('Erro ao buscar produtos')
    return res.json()
  },

  async buscarPorId(id) {
    const res = await fetch(`${BASE_URL}/${id}`)
    if (!res.ok) throw new Error('Produto não encontrado')
    return res.json()
  },

  async buscar(termo) {
    const res = await fetch(`${BASE_URL}/buscar?termo=${encodeURIComponent(termo)}`)
    if (!res.ok) throw new Error('Erro na busca')
    return res.json()
  },

  async criar(produto) {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(produto),
    })
    if (!res.ok) throw new Error('Erro ao criar produto')
    return res.json()
  },

  async atualizar(id, produto) {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(produto),
    })
    if (!res.ok) throw new Error('Erro ao atualizar produto')
    return res.json()
  },

  async deletar(id) {
    const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Erro ao deletar produto')
  },
}

export const CATEGORIAS = [
  'Eletrônicos', 'Periféricos', 'Móveis', 'Roupas',
  'Alimentos', 'Livros', 'Esportes', 'Ferramentas', 'Outros',
]
