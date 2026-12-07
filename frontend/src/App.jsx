import { useEffect, useState } from 'react'

const QUERY = `{
  products(search: "", pageSize: 20) {
    total_count
    items {
      name
      sku
      small_image { url }
      price_range { minimum_price { final_price { value currency } } }
    }
  }
}`

export default function App() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const load = () =>
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: QUERY })
    })
      .then(r => r.json())
      .then(d => { setItems(d.data?.products?.items || []); setError('') })
      .catch(e => setError(String(e)))

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  const shown = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div style={{ fontFamily: 'Arial', maxWidth: 1000, margin: '0 auto', padding: 20 }}>
      <h1>My Store</h1>
      <p>React frontend + Magento backend (GraphQL)</p>
      <input
        placeholder="Search products..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ padding: 8, width: '100%', marginBottom: 16, boxSizing: 'border-box' }}
      />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {shown.length === 0 && !error && <p>No products found.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
        {shown.map(p => {
          const price = p.price_range.minimum_price.final_price
          return (
            <div key={p.sku} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
              <img src={p.small_image?.url} alt={p.name} style={{ width: '100%' }} />
              <h3>{p.name}</h3>
              <p><b>{price.currency} {price.value}</b></p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
