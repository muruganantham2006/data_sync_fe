import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import ProductImage from '../components/ProductImage.jsx';
import { money } from '../utils/format';

export default function PlaceOrder() {
  const { version, notify, reload } = useApp();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const [coupon, setCoupon] = useState('');
  const [method, setMethod] = useState('CARD');
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    let off = false;
    Promise.all([api.rows('customers'), api.rows('products')]).then(([c, p]) => {
      if (off) return;
      const active = p.filter((x) => x.active);
      setCustomers(c);
      setProducts(active);
      setCustomerId((cur) => cur || c[0]?.id || '');
      setItems((cur) => cur.map((i) => ({ ...i, product_id: i.product_id || active[0]?.id || '' })));
    }).catch((e) => notify(e.message, true));
    return () => { off = true; };
  }, [version, notify]);

  const setItem = (index, patch) => setItems((list) => list.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  const submit = async (e) => {
    e.preventDefault();
    try {
      const order = await api.placeOrder({
        customer_id: Number(customerId), coupon_code: coupon, payment_method: method,
        items: items.map((i) => ({ product_id: Number(i.product_id), quantity: Number(i.quantity) })),
      });
      setPlaced(order);
      notify('Order placed');
      await reload();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const nameOf = (id) => products.find((p) => p.id === id)?.name ?? `#${id}`;
  return (
    <>
      <div className="card">
        <h2>New order</h2>
        {(customers.length === 0 || products.length === 0) && (
          <p className="hint">Add at least one customer and one product first (see the Tables menu).</p>
        )}
        <form className="stack" onSubmit={submit}>
          <label>Customer
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.city || ''})</option>)}
            </select>
          </label>
          <div>
            <div className="hint" style={{ marginBottom: 6 }}>Items</div>
            {items.map((it, i) => (
              <div className="item withpic" key={i}>
                <ProductImage url={products.find((p) => String(p.id) === String(it.product_id))?.image_url}
                  name={products.find((p) => String(p.id) === String(it.product_id))?.name || ''} size={40} />
                <select value={it.product_id} onChange={(e) => setItem(i, { product_id: e.target.value })}>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name} - {money(p.price)} ({p.stock} in stock)</option>)}
                </select>
                <input type="number" min="1" value={it.quantity} onChange={(e) => setItem(i, { quantity: e.target.value })} />
                <button type="button" className="ghost" disabled={items.length < 2}
                  onClick={() => setItems((l) => l.filter((_, k) => k !== i))}>Remove</button>
              </div>
            ))}
            <button type="button" className="ghost"
              onClick={() => setItems((l) => [...l, { product_id: products[0]?.id || '', quantity: 1 }])}>Add another item</button>
          </div>
          <div className="two">
            <label>Coupon code (optional)
              <input value={coupon} placeholder="WELCOME10 or FESTIVE20" onChange={(e) => setCoupon(e.target.value)} />
            </label>
            <label>Payment method
              <select value={method} onChange={(e) => setMethod(e.target.value)}>
                <option>CARD</option><option>UPI</option><option>COD</option>
              </select>
            </label>
          </div>
          <div><button type="submit" disabled={!customerId || items.some((i) => !i.product_id)}>Place order</button></div>
        </form>
        <p className="hint">Saves the order, its items, the payment and the stock movements together, and reduces product stock.</p>
      </div>

      {placed && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="result">Order #{placed.id} placed. Total {money(placed.total_amount)}, payment {placed.payments[0].method} ({placed.payments[0].status}).</div>
          <table>
            <thead><tr><th>Product</th><th className="num">Qty</th><th className="num">Unit price</th><th className="num">Line total</th></tr></thead>
            <tbody>
              {placed.items.map((i) => (
                <tr key={i.id}><td><ProductImage url={products.find((p) => p.id === i.product_id)?.image_url} name={nameOf(i.product_id)} size={28} /> {nameOf(i.product_id)}</td><td className="num">{i.quantity}</td>
                  <td className="num">{money(i.unit_price)}</td><td className="num">{money(i.line_total)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
