<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-bg">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="grid-overlay"></div>
      </div>

      <div class="hero-inner fade-up">
        <span class="hero-badge">Sistema de Gestão</span>
        <h1 class="hero-title">
          Controle total<br />
          <span class="accent">dos seus produtos</span>
        </h1>
        <p class="hero-subtitle">
          Cadastre, organize e gerencie seu catálogo completo em um único lugar.
          Rápido, simples e eficiente.
        </p>
        <div class="hero-actions">
          <router-link to="/produtos" class="btn-primary">
            Ver Produtos
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </router-link>
          <router-link to="/produtos/novo" class="btn-secondary">Novo Produto</router-link>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="stats-section">
      <div class="container">
        <div class="stats-grid">
          <div class="stat-card fade-up" style="animation-delay:0.1s">
            <div class="stat-icon">📦</div>
            <div class="stat-info">
              <span class="stat-label">Total de Produtos</span>
              <span class="stat-value">{{ stats.total }}</span>
            </div>
          </div>
          <div class="stat-card fade-up" style="animation-delay:0.15s">
            <div class="stat-icon">🏷️</div>
            <div class="stat-info">
              <span class="stat-label">Categorias</span>
              <span class="stat-value">{{ stats.categorias }}</span>
            </div>
          </div>
          <div class="stat-card fade-up" style="animation-delay:0.2s">
            <div class="stat-icon">💰</div>
            <div class="stat-info">
              <span class="stat-label">Valor Total em Estoque</span>
              <span class="stat-value">{{ formatCurrency(stats.valorTotal) }}</span>
            </div>
          </div>
          <div class="stat-card fade-up" style="animation-delay:0.25s">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
              <span class="stat-label">Itens em Estoque</span>
              <span class="stat-value">{{ stats.totalEstoque }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="features-section">
      <div class="container">
        <h2 class="section-title fade-up">O que você pode fazer</h2>
        <div class="features-grid">
          <div v-for="(f, i) in features" :key="i" class="feature-card fade-up" :style="`animation-delay:${0.1 + i*0.08}s`">
            <div class="feature-icon">{{ f.icon }}</div>
            <h3>{{ f.title }}</h3>
            <p>{{ f.desc }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { produtosService } from '../services/produtosService.js'

const stats = ref({ total: 0, categorias: 0, valorTotal: 0, totalEstoque: 0 })

const features = [
  { icon: '➕', title: 'Cadastrar Produtos', desc: 'Adicione novos produtos com nome, descrição, preço, quantidade e categoria.' },
  { icon: '✏️', title: 'Editar Informações', desc: 'Atualize qualquer dado do produto a qualquer momento com facilidade.' },
  { icon: '🔍', title: 'Buscar e Filtrar', desc: 'Encontre produtos por nome ou categoria instantaneamente.' },
  { icon: '🗑️', title: 'Remover Produtos', desc: 'Exclua produtos do catálogo com confirmação de segurança.' },
]

function formatCurrency(val) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0)
}

onMounted(async () => {
  try {
    const produtos = await produtosService.listar()
    const cats = new Set(produtos.map(p => p.categoria))
    stats.value = {
      total: produtos.length,
      categorias: cats.size,
      valorTotal: produtos.reduce((s, p) => s + (p.preco * p.quantidade), 0),
      totalEstoque: produtos.reduce((s, p) => s + p.quantidade, 0),
    }
  } catch (e) {
    // Backend offline - stats ficam zeradas
  }
})
</script>

<style scoped>
.home { min-height: 100vh; }

/* Hero */
.hero {
  position: relative;
  min-height: 70vh;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
}
.orb-1 {
  width: 500px; height: 500px;
  background: var(--accent);
  top: -100px; right: -100px;
}
.orb-2 {
  width: 350px; height: 350px;
  background: #6c63ff;
  bottom: -80px; left: 10%;
}
.grid-overlay {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 60px 60px;
  mask-image: radial-gradient(ellipse at center, transparent 30%, black 100%);
}

.hero-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 6rem 2rem;
  position: relative;
  z-index: 1;
}

.hero-badge {
  display: inline-block;
  padding: 0.3rem 0.9rem;
  border: 1px solid var(--accent);
  border-radius: 100px;
  color: var(--accent);
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 1.5rem;
}

.hero-title {
  font-size: clamp(2.8rem, 7vw, 5.5rem);
  letter-spacing: -0.04em;
  line-height: 1.0;
  margin-bottom: 1.5rem;
  color: var(--text);
}

.accent { color: var(--accent); }

.hero-subtitle {
  font-size: 1.15rem;
  color: var(--text-muted);
  max-width: 500px;
  margin-bottom: 2.5rem;
  line-height: 1.7;
}

.hero-actions { display: flex; gap: 1rem; flex-wrap: wrap; }

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--accent);
  color: #0a0a0f;
  font-weight: 600;
  font-size: 0.95rem;
  border-radius: var(--radius-sm);
  transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
}
.btn-primary:hover {
  background: var(--accent-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-accent);
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  padding: 0.75rem 1.5rem;
  border: 1px solid var(--border-hover);
  color: var(--text);
  font-weight: 400;
  font-size: 0.95rem;
  border-radius: var(--radius-sm);
  transition: border-color 0.2s, background 0.2s;
}
.btn-secondary:hover { border-color: var(--accent); background: var(--accent-dim); }

/* Stats */
.stats-section { padding: 3rem 0; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.stat-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: border-color 0.2s, transform 0.2s;
}
.stat-card:hover { border-color: var(--border-hover); transform: translateY(-2px); }

.stat-icon { font-size: 2rem; line-height: 1; }
.stat-info { display: flex; flex-direction: column; gap: 0.25rem; }
.stat-label { font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
.stat-value { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--text); }

/* Features */
.features-section { padding: 4rem 0 6rem; }
.section-title {
  font-size: 2rem;
  margin-bottom: 2rem;
  letter-spacing: -0.03em;
}
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}
.feature-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 2rem 1.5rem;
  transition: border-color 0.2s, transform 0.2s;
}
.feature-card:hover { border-color: var(--accent); transform: translateY(-3px); }
.feature-icon { font-size: 2rem; margin-bottom: 1rem; }
.feature-card h3 { font-size: 1rem; font-family: var(--font-display); margin-bottom: 0.5rem; }
.feature-card p { font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; }
</style>
