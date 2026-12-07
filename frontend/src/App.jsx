import { useEffect, useState } from 'react'

const QUERY = `{
  products(search: "", pageSize: 50) {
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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')
  const [cart, setCart] = useState(0)

  const load = () =>
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: QUERY })
    })
      .then(r => r.json())
      .then(d => { setItems(d.data?.products?.items || []); setError('') })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false))

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  const priceOf = p => p.price_range.minimum_price.final_price.value

  let shown = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
  if (sort === 'low') shown = [...shown].sort((a, b) => priceOf(a) - priceOf(b))
  if (sort === 'high') shown = [...shown].sort((a, b) => priceOf(b) - priceOf(a))
  if (sort === 'name') shown = [...shown].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="logo">My<span>Store</span></div>
          <div className="cart">Cart ({cart})</div>
        </div>
      </header>

      <section className="hero">
        <h1>Discover Your Style</h1>
        <p>React frontend powered by Magento GraphQL</p>
        <input
          className="search"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </section>

      <main className="container">
        {error && <div className="err">{error}</div>}
        <div className="bar">
          <span className="count">{shown.length} products</span>
          <select className="sort" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="default">Sort: Default</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        {loading && (
          <div className="grid">
            {[1, 2, 3, 4].map(i => <div key={i} className="skel" />)}
          </div>
        )}

        {!loading && shown.length === 0 && !error && (
          <div className="msg">No products found.</div>
        )}

        <div className="grid">
          {shown.map(p => {
            const price = p.price_range.minimum_price.final_price
            return (
              <div className="card" key={p.sku}>
                <div className="img-wrap">
                  <span className="badge">New</span>
                  <img src={p.small_image?.url} alt={p.name} />
                </div>
                <div className="info">
                  <h3 className="name">{p.name}</h3>
                  <div className="price">${price.value}</div>
                  <button className="btn" onClick={() => setCart(c => c + 1)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </main>

      <footer className="footer">Magento + React + Docker Compose</footer>
    </>
  )
}
