export function seedData(){
  if (localStorage.getItem('ae_seeded')) return
  localStorage.setItem('ae_seeded','1')
  const products = [
    { id:'P-001', name:'Meja VIP', price:250000, stock:10 },
    { id:'P-002', name:'Kursi Lipat', price:20000, stock:200 },
    { id:'P-003', name:'Panggung Portable', price:1500000, stock:2 }
  ]
  const users = [
    { id:'U-001', name:'Admin', email:'admin@example.com', role:'admin', password:'admin123' }
  ]
  const orders = [
    { id:'ORD-001', customer:'PT. Merah Putih', items:[{ productId:'P-001', name:'Meja VIP', qty:2, price:250000 }], total:500000, date:'2025-10-20', status:'Pending' }
  ]
  localStorage.setItem('ae_products', JSON.stringify(products))
  localStorage.setItem('ae_users', JSON.stringify(users))
  localStorage.setItem('ae_orders', JSON.stringify(orders))
}

export function getProducts(){ return JSON.parse(localStorage.getItem('ae_products')||'[]') }
export function saveProducts(data){ localStorage.setItem('ae_products', JSON.stringify(data)) }

export function getUsers(){ return JSON.parse(localStorage.getItem('ae_users')||'[]') }
export function saveUsers(data){ localStorage.setItem('ae_users', JSON.stringify(data)) }

export function getOrders(){ return JSON.parse(localStorage.getItem('ae_orders')||'[]') }
export function saveOrders(data){ localStorage.setItem('ae_orders', JSON.stringify(data)) }
