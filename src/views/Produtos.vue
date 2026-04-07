<template>
  <div class="produtos-page">
    <div class="container">

      <!-- Header -->
      <div class="page-header fade-up">
        <div>
          <h1 class="page-title">Produtos</h1>
          <p class="page-subtitle">{{ totalExibindo }} produto{{ totalExibindo !== 1 ? 's' : '' }} encontrado{{ totalExibindo !== 1 ? 's' : '' }}</p>
        </div>
        <router-link to="/produtos/novo" class="btn-add">
          <span>+</span> Novo Produto
        </router-link>
      </div>

      <!-- Search & Filters -->
      <div class="toolbar fade-up" style="animation-delay:0.05s">
        <div class="search-wrap">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.5"/>
            <path d="M11 11l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <input
            v-model="termoBusca"
            type="text"
            placeholder="Buscar por nome ou categoria..."
            class="search-input"
            @input="onBusca"
          />
          <button v-if="termoBusca" class="clear-btn" @click="limparBusca">✕</button>
        </div>

        <div class="filter-cats">
          <button
            v-for="cat in ['Todos', ...CATEGORIAS]"
            :key="cat"
            class="cat-chip"
            :class="{ active: categoriaFiltro === cat }"
            @click="filtrarCategoria(cat)"
          >{{ cat }}</button>
        </div>
      </div>

      <!-- Estado de carregamento -->
      <div v-if="loading" class="state-empty fade-in">
        <div class="spinner"></div>
        <p>Carregando produtos...</p>
      </div>

      <!-- Estado de erro -->
      <div v-else-if="erro" class="state-empty fade-in">
        <span class="state-icon">⚠️</span>
        <p>{{ erro }}</p>
        <button class="btn-retry" @click="carregarProdutos">Tentar novamente</button>
      </div>

      <!-- Lista vazia -->
      <div v-else-if="produtosFiltrados.length === 0" class="state-empty fade-in">
        <span class="state-icon">📦</span>
        <p>Nenhum produto encontrado.</p>
        <router-link to="/produtos/novo" class="btn-retry">Adicionar produto</router-link>
      </div>

      <!-- Grid de produtos -->
      <div v-else class="produtos-grid">
        <div
          v-for="(produto, i) in produtosFiltrados"
          :key="produto.id"
          class="produto-card fade-up"
          :style="`animation-delay:${0.05 + i * 0.04}s`"
        >
          <div class="card-header">
            <span class="cat-badge">{{ produto.categoria }}</span>
            <span class="produto-id">#{{ produto.id }}</span>
          </div>

          <h2 class="produto-nome">{{ produto.nome }}</h2>
          <p class="produto-desc">{{ produto.descricao || 'Sem descrição.' }}</p>

          <div class="produto-meta">
            <div class="meta-item">
              <span class="meta-label">Preço</span>
              <span class="meta-val price">{{ formatCurrency(produto.preco) }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Estoque</span>
              <span class="meta-val" :class="{ 'low-stock': produto.quantidade <= 5 }">
                {{ produto.quantidade }} un.
              </span>
            </div>
          </div>

          <div class="card-actions">
            <router-link :to="`/produtos/${produto.id}/editar`" class="btn-edit">
              ✏️ Editar
            </router-link>
            <button class="btn-delete" @click="confirmarDelete(produto)">
              🗑️ Deletar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de confirmação -->
    <transition name="modal">
      <div v-if="modalDelete" class="modal-overlay" @click.self="modalDelete = null">
        <div class="modal">
          <div class="modal-icon">⚠️</div>
          <h3>Confirmar exclusão</h3>
          <p>Deseja realmente excluir <strong>{{ modalDelete?.nome }}</strong>? Esta ação não pode ser desfeita.</p>
          <div class="modal-actions">
            <button class="btn-cancel" @click="modalDelete = null">Cancelar</button>
            <button class="btn-confirm-delete" @click="deletar" :disabled="deletando">
              {{ deletando ? 'Deletando...' : 'Sim, deletar' }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="toast" :class="toast.tipo">
        {{ toast.msg }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { produtosService, CATEGORIAS } from '../services/produtosService.js'

const produtos = ref([])
const loading = ref(true)
const erro = ref(null)
const termoBusca = ref('')
const categoriaFiltro = ref('Todos')
const modalDelete = ref(null)
const deletando = ref(false)
const toast = ref(null)
let buscaTimer = null

const produtosFiltrados = computed(() => {
  let lista = produtos.value
  if (categoriaFiltro.value !== 'Todos') {
    lista = lista.filter(p => p.categoria === categoriaFiltro.value)
  }
  return lista
})

const totalExibindo = computed(() => produtosFiltrados.value.length)

function formatCurrency(val) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)
}

async function carregarProdutos() {
  loading.value = true
  erro.value = null
  try {
    produtos.value = await produtosService.listar()
  } catch (e) {
    erro.value = 'Não foi possível carregar os produtos. Verifique se o backend está rodando.'
  } finally {
    loading.value = false
  }
}

function onBusca() {
  clearTimeout(buscaTimer)
  categoriaFiltro.value = 'Todos'
  buscaTimer = setTimeout(async () => {
    if (!termoBusca.value.trim()) {
      await carregarProdutos()
      return
    }
    try {
      produtos.value = await produtosService.buscar(termoBusca.value)
    } catch {
      produtos.value = []
    }
  }, 400)
}

function limparBusca() {
  termoBusca.value = ''
  carregarProdutos()
}

function filtrarCategoria(cat) {
  categoriaFiltro.value = cat
  termoBusca.value = ''
}

function confirmarDelete(produto) {
  modalDelete.value = produto
}

async function deletar() {
  deletando.value = true
  try {
    await produtosService.deletar(modalDelete.value.id)
    produtos.value = produtos.value.filter(p => p.id !== modalDelete.value.id)
    showToast('Produto excluído com sucesso!', 'success')
  } catch {
    showToast('Erro ao excluir produto.', 'error')
  } finally {
    deletando.value = false
    modalDelete.value = null
  }
}

function showToast(msg, tipo) {
  toast.value = { msg, tipo }
  setTimeout(() => { toast.value = null }, 3000)
}

onMounted(carregarProdutos)
</script>

<style scoped>
.produtos-page { padding: 3rem 0 5rem; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }

/* Header */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}
.page-title { font-size: 2.5rem; letter-spacing: -0.04em; }
.page-subtitle { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem; }

.btn-add {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 1.2rem;
  background: var(--accent);
  color: #0a0a0f;
  font-weight: 600;
  font-size: 0.9rem;
  border-radius: var(--radius-sm);
  transition: background 0.2s, transform 0.15s;
  white-space: nowrap;
}
.btn-add:hover { background: var(--accent-hover); transform: translateY(-1px); }

/* Toolbar */
.toolbar { margin-bottom: 2rem; display: flex; flex-direction: column; gap: 1rem; }

.search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 1rem;
  color: var(--text-muted);
  pointer-events: none;
}
.search-input {
  width: 100%;
  max-width: 480px;
  padding: 0.7rem 1rem 0.7rem 2.6rem;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  font-size: 0.9rem;
  transition: border-color 0.2s;
  outline: none;
}
.search-input::placeholder { color: var(--text-dim); }
.search-input:focus { border-color: var(--accent); }

.clear-btn {
  position: absolute;
  right: calc(100% - 480px + 0.75rem);
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 0.8rem;
  padding: 0.25rem;
  cursor: pointer;
}

.filter-cats {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.cat-chip {
  padding: 0.3rem 0.85rem;
  border-radius: 100px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-muted);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
}
.cat-chip:hover { border-color: var(--border-hover); color: var(--text); }
.cat-chip.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #0a0a0f;
  font-weight: 600;
}

/* Grid */
.produtos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

/* Card */
.produto-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}
.produto-card:hover {
  border-color: var(--border-hover);
  transform: translateY(-3px);
  box-shadow: var(--shadow);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cat-badge {
  padding: 0.2rem 0.7rem;
  border-radius: 100px;
  background: var(--accent-dim);
  color: var(--accent);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.04em;
}

.produto-id { font-size: 0.75rem; color: var(--text-dim); }

.produto-nome {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.produto-desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.produto-meta {
  display: flex;
  gap: 1.5rem;
  padding: 0.75rem 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.meta-item { display: flex; flex-direction: column; gap: 0.15rem; }
.meta-label { font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.06em; }
.meta-val { font-family: var(--font-display); font-size: 1.1rem; font-weight: 600; }
.meta-val.price { color: var(--accent); }
.meta-val.low-stock { color: var(--warning); }

.card-actions { display: flex; gap: 0.5rem; }

.btn-edit, .btn-delete {
  flex: 1;
  padding: 0.55rem;
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 500;
  border: none;
  transition: all 0.2s;
}

.btn-edit {
  background: var(--bg-card2);
  border: 1px solid var(--border);
  color: var(--text);
  text-align: center;
}
.btn-edit:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-dim); }

.btn-delete {
  background: var(--danger-dim);
  border: 1px solid transparent;
  color: var(--danger);
}
.btn-delete:hover { background: var(--danger); color: white; }

/* States */
.state-empty {
  text-align: center;
  padding: 6rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
.state-icon { font-size: 3rem; }
.state-empty p { color: var(--text-muted); }

.btn-retry {
  padding: 0.6rem 1.4rem;
  background: var(--bg-card);
  border: 1px solid var(--border-hover);
  color: var(--text);
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  cursor: pointer;
  transition: border-color 0.2s;
  display: inline-block;
}
.btn-retry:hover { border-color: var(--accent); }

.spinner {
  width: 36px; height: 36px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 1rem;
  backdrop-filter: blur(4px);
}

.modal {
  background: var(--bg-card);
  border: 1px solid var(--border-hover);
  border-radius: var(--radius);
  padding: 2rem;
  max-width: 400px;
  width: 100%;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-icon { font-size: 2.5rem; }
.modal h3 { font-size: 1.2rem; }
.modal p { font-size: 0.9rem; color: var(--text-muted); line-height: 1.6; }
.modal p strong { color: var(--text); }

.modal-actions { display: flex; gap: 0.75rem; margin-top: 0.5rem; }

.btn-cancel, .btn-confirm-delete {
  flex: 1;
  padding: 0.65rem;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: var(--bg-card2);
  border: 1px solid var(--border);
  color: var(--text);
}
.btn-cancel:hover { border-color: var(--border-hover); }

.btn-confirm-delete {
  background: var(--danger);
  color: white;
}
.btn-confirm-delete:hover { opacity: 0.85; }
.btn-confirm-delete:disabled { opacity: 0.5; cursor: not-allowed; }

/* Toast */
.toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 0.8rem 1.4rem;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
  font-weight: 500;
  z-index: 300;
  box-shadow: var(--shadow);
}
.toast.success { background: var(--success); color: #0a0a0f; }
.toast.error { background: var(--danger); color: white; }

/* Transitions */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }

.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from { opacity: 0; transform: translateY(10px); }
.toast-leave-to { opacity: 0; transform: translateY(10px); }
</style>
