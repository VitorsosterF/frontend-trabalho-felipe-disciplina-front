import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Produtos from '../views/Produtos.vue'
import ProdutoForm from '../views/ProdutoForm.vue'

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/produtos', name: 'produtos', component: Produtos },
  { path: '/produtos/novo', name: 'produto-novo', component: ProdutoForm },
  { path: '/produtos/:id/editar', name: 'produto-editar', component: ProdutoForm },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
