<template>
  <div class="form-page">
    <div class="container">

      <!-- Breadcrumb -->
      <nav class="breadcrumb fade-up">
        <router-link to="/produtos" class="bc-link">← Voltar aos Produtos</router-link>
      </nav>

      <!-- Header -->
      <div class="page-header fade-up" style="animation-delay:0.05s">
        <h1 class="page-title">{{ isEditing ? 'Editar Produto' : 'Novo Produto' }}</h1>
        <p class="page-subtitle">{{ isEditing ? `Editando produto #${route.params.id}` : 'Preencha os campos abaixo para cadastrar' }}</p>
      </div>

      <!-- Loading (modo edição) -->
      <div v-if="loadingProduto" class="state-loading fade-in">
        <div class="spinner"></div>
        <p>Carregando produto...</p>
      </div>

      <!-- Formulário -->
      <form v-else class="form-card fade-up" style="animation-delay:0.1s" @submit.prevent="salvar">

        <!-- Nome -->
        <div class="field" :class="{ error: erros.nome }">
          <label class="field-label">Nome do Produto *</label>
          <input
            v-model="form.nome"
            type="text"
            class="field-input"
            placeholder="Ex: Notebook Dell Inspiron 15"
            @blur="validarCampo('nome')"
          />
          <span v-if="erros.nome" class="field-error">{{ erros.nome }}</span>
        </div>

        <!-- Descrição -->
        <div class="field">
          <label class="field-label">Descrição</label>
          <textarea
            v-model="form.descricao"
            class="field-input field-textarea"
            placeholder="Descreva o produto (opcional)..."
            rows="3"
          ></textarea>
        </div>

        <!-- Linha: Preço + Quantidade -->
        <div class="field-row">
          <div class="field" :class="{ error: erros.preco }">
            <label class="field-label">Preço (R$) *</label>
            <div class="input-prefix-wrap">
              <span class="input-prefix">R$</span>
              <input
                v-model="form.preco"
                type="number"
                step="0.01"
                min="0.01"
                class="field-input with-prefix"
                placeholder="0,00"
                @blur="validarCampo('preco')"
              />
            </div>
            <span v-if="erros.preco" class="field-error">{{ erros.preco }}</span>
          </div>

          <div class="field" :class="{ error: erros.quantidade }">
            <label class="field-label">Quantidade em Estoque *</label>
            <input
              v-model="form.quantidade"
              type="number"
              min="0"
              class="field-input"
              placeholder="0"
              @blur="validarCampo('quantidade')"
            />
            <span v-if="erros.quantidade" class="field-error">{{ erros.quantidade }}</span>
          </div>
        </div>

        <!-- Categoria -->
        <div class="field" :class="{ error: erros.categoria }">
          <label class="field-label">Categoria *</label>
          <div class="select-wrap">
            <select
              v-model="form.categoria"
              class="field-input field-select"
              @blur="validarCampo('categoria')"
            >
              <option value="" disabled>Selecione uma categoria...</option>
              <option v-for="cat in CATEGORIAS" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <span class="select-arrow">▾</span>
          </div>
          <span v-if="erros.categoria" class="field-error">{{ erros.categoria }}</span>
        </div>

        <!-- Preview -->
        <div v-if="form.nome" class="preview-card">
          <span class="preview-label">Pré-visualização</span>
          <div class="preview-inner">
            <div class="preview-top">
              <span class="cat-badge">{{ form.categoria || 'Categoria' }}</span>
            </div>
            <div class="preview-nome">{{ form.nome }}</div>
            <div class="preview-desc">{{ form.descricao || 'Sem descrição.' }}</div>
            <div class="preview-meta">
              <span class="preview-price">{{ form.preco ? formatCurrency(form.preco) : 'R$ 0,00' }}</span>
              <span class="preview-qty">{{ form.quantidade || 0 }} un.</span>
            </div>
          </div>
        </div>

        <!-- Erro global -->
        <div v-if="erroGlobal" class="alert-error fade-in">
          ⚠️ {{ erroGlobal }}
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <router-link to="/produtos" class="btn-cancel">Cancelar</router-link>
          <button type="submit" class="btn-save" :disabled="salvando">
            <span v-if="salvando" class="btn-spinner"></span>
            {{ salvando ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Cadastrar Produto' }}
          </button>
        </div>
      </form>
    </div>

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
import { useRoute, useRouter } from 'vue-router'
import { produtosService, CATEGORIAS } from '../services/produtosService.js'

const route = useRoute()
const router = useRouter()

const isEditing = computed(() => !!route.params.id)

const form = ref({ nome: '', descricao: '', preco: '', quantidade: '', categoria: '' })
const erros = ref({})
const erroGlobal = ref(null)
const salvando = ref(false)
const loadingProduto = ref(false)
const toast = ref(null)

function formatCurrency(val) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)
}

function validarCampo(campo) {
  const f = form.value
  if (campo === 'nome') {
    erros.value.nome = !f.nome.trim() ? 'Nome é obrigatório.' : null
  }
  if (campo === 'preco') {
    erros.value.preco = (!f.preco || Number(f.preco) <= 0) ? 'Preço deve ser maior que zero.' : null
  }
  if (campo === 'quantidade') {
    erros.value.quantidade = (f.quantidade === '' || Number(f.quantidade) < 0) ? 'Quantidade não pode ser negativa.' : null
  }
  if (campo === 'categoria') {
    erros.value.categoria = !f.categoria ? 'Categoria é obrigatória.' : null
  }
}

function validarTudo() {
  ['nome', 'preco', 'quantidade', 'categoria'].forEach(validarCampo)
  return !Object.values(erros.value).some(Boolean)
}

async function salvar() {
  if (!validarTudo()) return
  salvando.value = true
  erroGlobal.value = null

  const payload = {
    nome: form.value.nome.trim(),
    descricao: form.value.descricao.trim(),
    preco: Number(form.value.preco),
    quantidade: Number(form.value.quantidade),
    categoria: form.value.categoria,
  }

  try {
    if (isEditing.value) {
      await produtosService.atualizar(route.params.id, payload)
      showToast('Produto atualizado com sucesso!', 'success')
    } else {
      await produtosService.criar(payload)
      showToast('Produto cadastrado com sucesso!', 'success')
    }
    setTimeout(() => router.push('/produtos'), 1200)
  } catch (e) {
    erroGlobal.value = e.message || 'Erro ao salvar produto. Tente novamente.'
  } finally {
    salvando.value = false
  }
}

function showToast(msg, tipo) {
  toast.value = { msg, tipo }
  setTimeout(() => { toast.value = null }, 3000)
}

onMounted(async () => {
  if (!isEditing.value) return
  loadingProduto.value = true
  try {
    const p = await produtosService.buscarPorId(route.params.id)
    form.value = {
      nome: p.nome,
      descricao: p.descricao || '',
      preco: p.preco,
      quantidade: p.quantidade,
      categoria: p.categoria,
    }
  } catch {
    erroGlobal.value = 'Produto não encontrado.'
  } finally {
    loadingProduto.value = false
  }
})
</script>

<style scoped>
.form-page { padding: 2.5rem 0 5rem; }
.container { max-width: 720px; margin: 0 auto; padding: 0 2rem; }

.breadcrumb { margin-bottom: 1.5rem; }
.bc-link { font-size: 0.88rem; color: var(--text-muted); transition: color 0.2s; }
.bc-link:hover { color: var(--accent); }

.page-title { font-size: 2.2rem; letter-spacing: -0.04em; }
.page-subtitle { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem; margin-bottom: 2rem; }

/* Form */
.form-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.field { display: flex; flex-direction: column; gap: 0.4rem; }

.field-label {
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.field-input {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  padding: 0.7rem 0.9rem;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s;
  width: 100%;
}
.field-input::placeholder { color: var(--text-dim); }
.field-input:focus { border-color: var(--accent); }

.field.error .field-input { border-color: var(--danger); }

.field-error { font-size: 0.78rem; color: var(--danger); }

.field-textarea { resize: vertical; min-height: 80px; }

.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

.input-prefix-wrap { position: relative; }
.input-prefix {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  font-size: 0.9rem;
  pointer-events: none;
}
.field-input.with-prefix { padding-left: 2.5rem; }

.select-wrap { position: relative; }
.field-select { appearance: none; cursor: pointer; }
.field-select option { background: var(--bg-card2); }
.select-arrow {
  position: absolute;
  right: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
  font-size: 0.9rem;
}

/* Preview */
.preview-card {
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  padding: 1.25rem;
  background: var(--accent-dim);
}

.preview-label {
  display: block;
  font-size: 0.72rem;
  color: var(--accent);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 0.75rem;
  font-weight: 500;
}

.preview-inner { display: flex; flex-direction: column; gap: 0.4rem; }
.preview-top { display: flex; align-items: center; }
.cat-badge {
  padding: 0.2rem 0.7rem;
  border-radius: 100px;
  background: var(--accent-dim);
  color: var(--accent);
  font-size: 0.72rem;
  font-weight: 500;
}
.preview-nome { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; }
.preview-desc { font-size: 0.85rem; color: var(--text-muted); }
.preview-meta { display: flex; gap: 1.5rem; margin-top: 0.25rem; }
.preview-price { font-family: var(--font-display); font-weight: 700; color: var(--accent); }
.preview-qty { font-size: 0.88rem; color: var(--text-muted); }

/* Alert */
.alert-error {
  padding: 0.8rem 1rem;
  border-radius: var(--radius-sm);
  background: var(--danger-dim);
  border: 1px solid var(--danger);
  color: var(--danger);
  font-size: 0.88rem;
}

/* Actions */
.form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 0.5rem; }

.btn-cancel {
  padding: 0.65rem 1.4rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-hover);
  background: transparent;
  color: var(--text-muted);
  font-size: 0.9rem;
  transition: border-color 0.2s, color 0.2s;
  display: inline-flex;
  align-items: center;
}
.btn-cancel:hover { border-color: var(--text); color: var(--text); }

.btn-save {
  padding: 0.65rem 1.8rem;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--accent);
  color: #0a0a0f;
  font-size: 0.9rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: background 0.2s, transform 0.15s;
}
.btn-save:hover:not(:disabled) { background: var(--accent-hover); transform: translateY(-1px); }
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(0,0,0,0.3);
  border-top-color: #0a0a0f;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
}

/* Loading state */
.state-loading {
  text-align: center;
  padding: 4rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: var(--text-muted);
}
.spinner {
  width: 36px; height: 36px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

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

.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from { opacity: 0; transform: translateY(10px); }
.toast-leave-to { opacity: 0; transform: translateY(10px); }

@media (max-width: 480px) {
  .field-row { grid-template-columns: 1fr; }
  .form-actions { flex-direction: column-reverse; }
  .btn-save, .btn-cancel { width: 100%; justify-content: center; }
}
</style>
