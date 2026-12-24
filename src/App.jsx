import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Clock3, Heart, Leaf, MapPin, MessageCircle, Phone, ShoppingBag, Utensils, Truck, LogIn, LogOut, LayoutDashboard, Package, Image, Settings, ClipboardList, Plus, Pencil, Trash2, Upload, X, RefreshCw, QrCode } from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { DEFAULT_SETTINGS, DEFAULT_PRODUCTS } from './config';


const money = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const indiaDate = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(new Date());

const wa = (settings, message) => `https://wa.me/${settings.whatsapp || '917507963476'}?text=${encodeURIComponent(message)}`;

function App() {
  const isAdmin = window.location.pathname.startsWith('/admin') || window.location.hash.startsWith('#/admin');
  return isAdmin ? <AdminApp /> : <CustomerApp />;
}

function CustomerApp() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [dailyMenu, setDailyMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({ name:'', phone:'', meal:'Lunch', fulfillment:'Delivery', address:'', notes:'', payment:'UPI', mini_choice:'Subji + 3 chapatis', utr:'' });
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [orderOpen, setOrderOpen] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    (async () => {
      const [{ data: s }, { data: p }, { data: m }] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('products').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('daily_menus').select('*').eq('menu_date', indiaDate()).eq('is_published', true)
      ]);
      if (s) setSettings({ ...DEFAULT_SETTINGS, ...s });
      if (p?.length) setProducts(p);
      if (m) setDailyMenu(m);
    })();
  }, []);

  const activeProducts = products.filter(p => p.is_active && (p.price > 0 || p.category === 'Tiffin'));
  const addToCart = product => {
    setCart(old => {
      const found = old.find(x => x.id === product.id || (!x.id && x.name === product.name));
      if (found) return old.map(x => (x.id === product.id || (!x.id && x.name === product.name)) ? { ...x, quantity: x.quantity + 1 } : x);
      return [...old, { id: product.id || null, name: product.name, price: Number(product.price), quantity: 1, category: product.category }];
    });
    setOrderOpen(true);
  };
  const total = cart.reduce((n, x) => n + x.price * x.quantity, 0);
  const updateQty = (name, qty) => setCart(old => old.map(x => x.name === name ? { ...x, quantity: Math.max(1, qty) } : x));
  const placeOrder = async e => {
    e.preventDefault();
    setMessage('');
    if (!cart.length) return setMessage('Please add at least one item.');
    if (!form.name.trim() || !/^[0-9]{10}$/.test(form.phone)) return setMessage('Enter your name and a valid 10-digit mobile number.');
    if (form.fulfillment === 'Delivery' && !form.address.trim()) return setMessage('Please enter your delivery address.');
    if (form.payment === 'UPI' && !settings.upi_id && !settings.upi_qr_url) return setMessage('UPI details are not configured yet. Please choose Cash or contact the shop.');
    setBusy(true);
    const payload = {
      customer_name: form.name.trim(), customer_phone: form.phone, meal_type: form.meal,
      fulfillment_type: form.fulfillment, delivery_address: form.fulfillment === 'Delivery' ? form.address : null,
      notes: `${form.notes || ''}${form.mini_choice ? ` | Mini tiffin choice: ${form.mini_choice}` : ''}`.trim(),
      payment_method: form.payment, payment_status: form.payment === 'UPI' ? 'pending_verification' : 'cash_due',
      payment_reference: form.utr || null, total_amount: total, order_status: 'new'
    };
    if (!isSupabaseConfigured) {
      setBusy(false); return setMessage('Online ordering is not connected yet. Please use WhatsApp ordering while the database is being configured.');
    }
    const { data: inserted, error } = await supabase.rpc('place_customer_order', {
      order_data: payload,
      items_data: cart.map(x => ({ product_id: x.id, quantity: x.quantity }))
    });
    setBusy(false);
    if (error) return setMessage(error.message);
    setOrder({ ...inserted, total_amount: total });
    setCart([]); setOrderOpen(false);
  };

  const menuText = dailyMenu.length ? dailyMenu.map(m => `${m.meal_type}: ${m.menu_text}`).join('\n') : 'Please ask us for today’s menu.';
  return <div className="site-shell">
    <div className="top-strip"><span>Freshly prepared, with a homely touch</span><span><Clock3 size={14}/> Lunch & dinner tiffin available</span></div>
    <header className="header"><a className="brand" href="#home"><span className="brand-mark">{settings.logo_url ? <img className="brand-logo" src={settings.logo_url} alt="Business logo"/> : <Utensils/>}</span><span><strong>{settings.business_name}</strong><small>HOMEMADE MAHARASHTRIAN FOOD</small></span></a><nav><a href="#menu">Menu</a><a href="#daily-menu">Today's Menu</a><a href="#snacks">Snacks & Sweets</a><a href="#gallery">Gallery</a><a href="#contact">Contact</a><a className="nav-order" href="#menu">Order food <ArrowUpRight size={15}/></a></nav></header>
    <main>
      <section className="hero" id="home"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> HOMEMADE MAHARASHTRIAN FOOD</div><h1>{settings.tagline.split(',')[0]},<br/><em>{settings.tagline.split(',').slice(1).join(',').trim() || 'रोजच्या जेवणात!'}</em></h1><p className="hero-sub">{settings.subtitle}</p><p className="hero-text">{settings.about_text}</p><div className="hero-actions"><a className="btn btn-primary" href={wa(settings, `Hello ${settings.business_name}, I would like to order lunch. Please share today's menu and pricing.`)} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp order</a><a className="btn btn-outline" href="#menu">View menu <ArrowUpRight size={16}/></a></div><div className="hero-note"><Leaf size={17}/> Made fresh. Served with care.</div></div><div className="hero-visual"><div className="hero-photo-wrap"><img src={settings.hero_image_url || '/images/yogeshwari-shop-signboard.webp'} alt="Yogeshwari Poli Bhaji Kendra"/></div><div className="floating-card"><Heart size={20}/><span><strong>Made with care</strong><small>Homestyle goodness</small></span></div></div></section>
      <section className="service-bar"><div><Utensils/><span><strong>Lunch & Dinner</strong><small>Two tiffin services daily</small></span></div><div><Truck/><span><strong>Delivery & Pickup</strong><small>Choose what works for you</small></span></div><div><Leaf/><span><strong>Homemade Taste</strong><small>Freshly prepared meals</small></span></div></section>
      <section className="section menu-section" id="menu"><div className="section-heading centered"><div className="eyebrow">OUR MENU</div><h2>Everyday meals,<br/><em>made with love.</em></h2><p>Choose your favourites and add them to your order.</p></div><div className="menu-grid">{activeProducts.map(p=><article className="menu-card" key={p.id || p.name}><div className="menu-card-top">{p.image_url ? <img className="product-thumb" src={p.image_url} alt={p.name}/> : <span className="menu-icon"><Utensils/></span>}<span className="price">{p.price ? money(p.price) : 'Ask price'}</span></div><h3>{p.name}</h3><p>{p.description}</p><button className="btn btn-primary full" onClick={()=>p.price ? addToCart(p) : setMessage(`Please enquire for ${p.name} pricing on WhatsApp.`)}>Add to order <Plus size={16}/></button></article>)}</div></section>
      <section className="daily-section section" id="daily-menu"><div className="section-heading centered"><div className="eyebrow">FRESH EVERY DAY</div><h2>Today's <em>menu.</em></h2><p>Daily lunch and dinner menu, updated by the kitchen.</p></div>{dailyMenu.length ? <div className="daily-grid">{dailyMenu.map(m=><article className="daily-card" key={m.id}><span>{m.meal_type}</span><p>{m.menu_text}</p></article>)}</div> : <p className="empty-note">Today's menu will be updated here. Please contact us for today's availability.</p>}</section>
      <section className="section snacks-section" id="snacks"><div className="section-heading centered"><div className="eyebrow">HOMEMADE SNACKS & SWEETS</div><h2>Something sweet,<br/><em>something savoury.</em></h2><p>Made on request. Ask us about availability and pricing.</p></div><div className="snack-list">{['Rava Ladoos','Besan Ladoos','Mix Ladoos','Dry Fruit Ladoos','Poha Chivda','Shankarpale','Other items as per your requirements'].map(n=><span key={n}><Leaf size={15}/>{n}</span>)}</div><a className="btn btn-primary" href={wa(settings,`Hello ${settings.business_name}, please share the available homemade snacks and sweets with pricing.`)} target="_blank" rel="noreferrer">Enquire on WhatsApp <ArrowUpRight size={16}/></a></section>
      <section className="section gallery-section" id="gallery"><div className="section-heading centered"><div className="eyebrow">OUR SHOP & FOOD</div><h2>A little glimpse of <em>home.</em></h2></div><div className="gallery-grid">{[settings.gallery_image_1_url,settings.gallery_image_2_url,settings.gallery_image_3_url].filter(Boolean).map((src,i)=><img key={src+i} src={src} alt={`Yogeshwari food and shop gallery ${i+1}`}/>)}</div></section>
      <section className="timing-section"><div><div className="eyebrow light">DAILY TIFFIN SERVICE</div><h2>Your meal,<br/><em>right on time.</em></h2></div><div className="time-cards"><div className="time-card"><span>☀</span><div><small>LUNCH</small><strong>{settings.lunch_time}</strong></div></div><div className="time-card"><span>☾</span><div><small>DINNER</small><strong>{settings.dinner_time}</strong></div></div></div></section>
      <section className="section contact-section" id="contact"><div><div className="eyebrow">GET IN TOUCH</div><h2>Ready for a <em>homemade meal?</em></h2><p>Home delivery and customer pickup available.</p><a className="btn btn-primary" href={wa(settings,`Hello ${settings.business_name}, I would like to enquire about today's menu and place an order.`)} target="_blank" rel="noreferrer"><MessageCircle/> Chat on WhatsApp</a></div><div className="contact-info"><p><Phone/> <a href={`tel:${settings.phone}`}>{settings.phone}</a></p><p><MapPin/> {settings.address}</p><a href={settings.map_url} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14}/></a><p className="small-note">Admin? <a href="/admin">Open admin dashboard</a></p></div></section>
    </main>
    <footer className="footer"><strong>{settings.business_name}</strong><span>Homemade goodness, served every day.</span><a href="/admin">Admin login</a></footer>
    <a className="floating-whatsapp" href={wa(settings,`Hello ${settings.business_name}, I would like to place an order.`)} target="_blank" rel="noreferrer"><MessageCircle/> WhatsApp</a>
    {message && <div className="toast" onClick={()=>setMessage('')}>{message} <X size={15}/></div>}
    {order && <div className="modal-backdrop"><div className="modal"><button className="modal-close" onClick={()=>setOrder(null)}><X/></button><div className="success-icon"><Check/></div><h2>Order received!</h2><p>Your order number is <strong>{order.order_number}</strong>.</p><p>Order total: <strong>{money(order.total_amount)}</strong>. For UPI, complete payment using the option below, then share the UTR/reference number on WhatsApp. Your payment remains pending until verified by the shop.</p>{settings.upi_id && <a className="btn btn-primary full" href={`upi://pay?pa=${encodeURIComponent(settings.upi_id)}&pn=${encodeURIComponent(settings.upi_name||settings.business_name)}&am=${encodeURIComponent(order.total_amount)}&cu=INR&tn=${encodeURIComponent('Order '+order.order_number)}`}>Pay by UPI app <ArrowUpRight size={16}/></a>}{settings.upi_qr_url && <img className="success-qr" src={settings.upi_qr_url} alt="UPI QR code"/>}<a className="btn btn-outline full" href={wa(settings,`Hello ${settings.business_name}, I placed order ${order.order_number} for ${money(order.total_amount)}. My UPI UTR/reference number is: [enter UTR]. Please confirm my order.`)} target="_blank" rel="noreferrer">Share payment / order details on WhatsApp</a><button className="btn btn-outline full" onClick={()=>setOrder(null)}>Close</button></div></div>}
    {orderOpen && <div className="modal-backdrop"><form className="modal order-modal" onSubmit={placeOrder}><button type="button" className="modal-close" onClick={()=>setOrderOpen(false)}><X/></button><h2>Your order</h2><div className="cart-lines">{cart.map(x=><div className="cart-line" key={x.name}><span>{x.name}<small>{money(x.price)} each</small></span><div><button type="button" onClick={()=>updateQty(x.name,x.quantity-1)}>-</button> {x.quantity} <button type="button" onClick={()=>updateQty(x.name,x.quantity+1)}>+</button></div><strong>{money(x.price*x.quantity)}</strong></div>)}</div><div className="total-line"><strong>Total</strong><strong>{money(total)}</strong></div><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Mobile number<input required maxLength="10" inputMode="numeric" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value.replace(/\\D/g,'')})}/></label><div className="form-row"><label>Meal<select value={form.meal} onChange={e=>setForm({...form,meal:e.target.value})}><option>Lunch</option><option>Dinner</option></select></label><label>Receive by<select value={form.fulfillment} onChange={e=>setForm({...form,fulfillment:e.target.value})}><option>Delivery</option><option>Pickup</option></select></label></div>{form.fulfillment==='Delivery' && <label>Delivery address<textarea required value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label>}<label>Payment method<select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})}><option>UPI</option><option>Cash</option></select></label>{form.payment==='UPI' && <div className="upi-box"><QrCode/><div><strong>UPI payment</strong><p>{settings.upi_id || 'UPI ID will be displayed after admin setup.'}</p>{settings.upi_qr_url && <img src={settings.upi_qr_url} alt="UPI QR code"/>}<small>Submit your order first. You can add UTR/reference details when contacting the shop. Payment is confirmed manually by the admin.</small></div></div>}<label>Notes (optional)<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>{message && <p className="form-error">{message}</p>}<button className="btn btn-primary full" disabled={busy}>{busy?'Placing order...':`Place order · ${money(total)}`}</button></form></div>}
  </div>;
}

function AdminApp() {
  const [session, setSession] = useState(null);
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const [tab,setTab]=useState('overview'); const [settings,setSettings]=useState(DEFAULT_SETTINGS);
  const [products,setProducts]=useState([]); const [menus,setMenus]=useState([]); const [orders,setOrders]=useState([]);
  const [notice,setNotice]=useState(''); const [busy,setBusy]=useState(false);
  const [editing,setEditing]=useState(null);
  const [productForm,setProductForm]=useState({name:'',category:'Tiffin',description:'',price:0,image_url:'',is_active:true,sort_order:10});
  const [menuForm,setMenuForm]=useState({meal_type:'Lunch',menu_date:indiaDate(),menu_text:'',is_published:true});
  useEffect(()=>{ if(!supabase)return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s)); return ()=>subscription.unsubscribe(); },[]);
  useEffect(()=>{if(session) loadAll();},[session]);
  const loadAll=async()=>{
    const [{data:s},{data:p},{data:m},{data:o}] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id',1).maybeSingle(),
      supabase.from('products').select('*').order('sort_order'),
      supabase.from('daily_menus').select('*').order('menu_date',{ascending:false}),
      supabase.from('orders').select('*, order_items(*)').order('created_at',{ascending:false}).limit(100)
    ]);
    if(s)setSettings({...DEFAULT_SETTINGS,...s}); if(p)setProducts(p); if(m)setMenus(m); if(o)setOrders(o);
  };
  const login=async e=>{e.preventDefault();setBusy(true);const {error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);setNotice(error?.message||'');};
  const saveSettings=async e=>{e.preventDefault();const {error}=await supabase.from('site_settings').upsert({id:1,...settings});setNotice(error?.message||'Website settings saved.');};
  const uploadImage=async (file,key)=>{
    if(!file)return; const ext=file.name.split('.').pop();const path=`${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const {error}=await supabase.storage.from('site-assets').upload(path,file,{upsert:false});
    if(error)return setNotice(error.message);
    const {data}=supabase.storage.from('site-assets').getPublicUrl(path);
    setSettings(old=>({...old,[key]:data.publicUrl}));setNotice('Image uploaded. Save website settings to publish.');
  };
  const uploadProductImage=async file=>{
    if(!file)return; const ext=file.name.split('.').pop(); const path=`products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const {error}=await supabase.storage.from('site-assets').upload(path,file,{upsert:false});
    if(error)return setNotice(error.message);
    const {data}=supabase.storage.from('site-assets').getPublicUrl(path);
    setProductForm(old=>({...old,image_url:data.publicUrl}));setNotice('Product image uploaded. Save the product to publish.');
  };
  const saveProduct=async e=>{e.preventDefault();const payload={...productForm,price:Number(productForm.price)};const result=editing?await supabase.from('products').update(payload).eq('id',editing):await supabase.from('products').insert(payload);setNotice(result.error?.message||'Product saved.');setEditing(null);setProductForm({name:'',category:'Tiffin',description:'',price:0,image_url:'',is_active:true,sort_order:10});loadAll();};
  const editProduct=p=>{setEditing(p.id);setProductForm({name:p.name,category:p.category,description:p.description||'',price:p.price,image_url:p.image_url||'',is_active:p.is_active,sort_order:p.sort_order||10});setTab('products');};
  const saveMenu=async e=>{e.preventDefault();const result=await supabase.from('daily_menus').upsert(menuForm,{onConflict:'menu_date,meal_type'});setNotice(result.error?.message||'Daily menu saved.');loadAll();};
  const updateOrder=async(id,patch)=>{const {error}=await supabase.from('orders').update(patch).eq('id',id);setNotice(error?.message||'Order updated.');loadAll();};
  const removeProduct=async id=>{if(!confirm('Delete this product?'))return;const {error}=await supabase.from('products').delete().eq('id',id);setNotice(error?.message||'Product deleted.');loadAll();};
  if(!isSupabaseConfigured)return <div className="admin-login"><div className="admin-login-card"><h1>Connect your database</h1><p>Add your Supabase project URL and anon key to the <code>.env</code> file, then restart the development server.</p><a href="/">Back to website</a></div></div>;
  if(!session)return <div className="admin-login"><form className="admin-login-card" onSubmit={login}><span className="brand-mark"><LogIn/></span><h1>Admin login</h1><p>Yogeshwari Poli Bhaji Kendra</p><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{notice&&<p className="form-error">{notice}</p>}<button className="btn btn-primary full" disabled={busy}>{busy?'Signing in...':'Sign in'}</button><a href="/">Back to customer website</a></form></div>;
  const nav=[['overview','Overview',LayoutDashboard],['orders','Orders',ClipboardList],['products','Products & prices',Package],['menus',"Today's menus",Utensils],['settings','Website & UPI settings',Settings]];
  return <div className="admin-layout"><aside className="admin-sidebar"><a className="brand" href="/"><span className="brand-mark"><Utensils/></span><span><strong>Yogeshwari</strong><small>ADMIN PANEL</small></span></a><div className="admin-nav">{nav.map(([id,label,Icon])=><button className={tab===id?'active':''} key={id} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}</div><button className="logout" onClick={()=>supabase.auth.signOut()}><LogOut size={17}/> Sign out</button></aside><main className="admin-main"><header className="admin-top"><div><small>ADMINISTRATION</small><h1>{nav.find(x=>x[0]===tab)?.[1]}</h1></div><button className="btn btn-outline" onClick={loadAll}><RefreshCw size={15}/> Refresh</button></header>{notice&&<div className="admin-notice" onClick={()=>setNotice('')}>{notice} <X size={14}/></div>}
    {tab==='overview'&&<><div className="stats-grid"><Stat label="Total orders loaded" value={orders.length}/><Stat label="New / pending" value={orders.filter(o=>['new','confirmed','preparing'].includes(o.order_status)).length}/><Stat label="Paid orders" value={orders.filter(o=>o.payment_status==='paid').length}/><Stat label="Order value" value={money(orders.reduce((n,o)=>n+Number(o.total_amount),0))}/></div><div className="admin-panel"><h2>Recent orders</h2><OrderTable orders={orders.slice(0,8)} updateOrder={updateOrder}/></div></>}
    {tab==='orders'&&<div className="admin-panel"><h2>Customer orders</h2><OrderTable orders={orders} updateOrder={updateOrder}/></div>}
    {tab==='products'&&<div className="admin-columns"><form className="admin-panel" onSubmit={saveProduct}><h2>{editing?'Edit product':'Add product'}</h2><label>Product name<input required value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})}/></label><label>Category<select value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})}><option>Tiffin</option><option>Sweets</option><option>Snacks</option><option>Other</option></select></label><label>Description<textarea value={productForm.description} onChange={e=>setProductForm({...productForm,description:e.target.value})}/></label><label>Product image URL<input value={productForm.image_url||''} onChange={e=>setProductForm({...productForm,image_url:e.target.value})}/></label><label className="upload-button"><Upload size={15}/> Upload product image<input type="file" accept="image/*" onChange={e=>uploadProductImage(e.target.files?.[0])}/></label><label>Price (₹)<input type="number" min="0" required value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})}/></label><label>Sort order<input type="number" value={productForm.sort_order} onChange={e=>setProductForm({...productForm,sort_order:e.target.value})}/></label><label className="check-label"><input type="checkbox" checked={productForm.is_active} onChange={e=>setProductForm({...productForm,is_active:e.target.checked})}/> Available on website</label><button className="btn btn-primary full">Save product</button>{editing&&<button type="button" className="btn btn-outline full" onClick={()=>{setEditing(null);setProductForm({name:'',category:'Tiffin',description:'',price:0,image_url:'',is_active:true,sort_order:10});}}>Cancel edit</button>}</form><div className="admin-panel"><h2>Products</h2>{products.map(p=><div className="product-row" key={p.id}><span><strong>{p.name}</strong><small>{p.category} · {p.is_active?'Active':'Hidden'}</small></span><b>{p.price?money(p.price):'Ask price'}</b><button onClick={()=>editProduct(p)}><Pencil size={15}/></button><button onClick={()=>removeProduct(p.id)}><Trash2 size={15}/></button></div>)}</div></div>}
    {tab==='menus'&&<div className="admin-columns"><form className="admin-panel" onSubmit={saveMenu}><h2>Publish daily menu</h2><label>Date<input type="date" required value={menuForm.menu_date} onChange={e=>setMenuForm({...menuForm,menu_date:e.target.value})}/></label><label>Meal<select value={menuForm.meal_type} onChange={e=>setMenuForm({...menuForm,meal_type:e.target.value})}><option>Lunch</option><option>Dinner</option></select></label><label>Menu details<textarea required rows="7" placeholder="Dal, rice, seasonal bhaji, chapati..." value={menuForm.menu_text} onChange={e=>setMenuForm({...menuForm,menu_text:e.target.value})}/></label><label className="check-label"><input type="checkbox" checked={menuForm.is_published} onChange={e=>setMenuForm({...menuForm,is_published:e.target.checked})}/> Publish on customer website</label><button className="btn btn-primary full">Save menu</button></form><div className="admin-panel"><h2>Saved menus</h2>{menus.map(m=><div className="menu-row" key={m.id}><strong>{m.menu_date} · {m.meal_type}</strong><p>{m.menu_text}</p><small>{m.is_published?'Published':'Draft'}</small></div>)}</div></div>}
    {tab==='settings'&&<form className="admin-panel settings-form" onSubmit={saveSettings}><h2>Business & website details</h2><div className="form-grid">{[['business_name','Business name'],['tagline','Main heading'],['subtitle','Subtitle'],['phone','Phone number'],['whatsapp','WhatsApp number (country code + number)'],['lunch_time','Lunch timing'],['dinner_time','Dinner timing'],['upi_id','UPI ID'],['upi_name','UPI account display name'],['map_url','Google Maps URL']].map(([k,label])=><label key={k}>{label}<input value={settings[k]||''} onChange={e=>setSettings({...settings,[k]:e.target.value})}/></label>)}</div><label>Business address<textarea value={settings.address||''} onChange={e=>setSettings({...settings,address:e.target.value})}/></label><label>About us text<textarea value={settings.about_text||''} onChange={e=>setSettings({...settings,about_text:e.target.value})}/></label><h2>Logo & images</h2><div className="form-grid">{[['logo_url','Logo image'],['hero_image_url','Hero / shop image'],['gallery_image_1_url','Gallery image 1'],['gallery_image_2_url','Gallery image 2'],['gallery_image_3_url','Gallery image 3'],['upi_qr_url','UPI QR code image']].map(([key,label])=><div className="upload-field" key={key}><label>{label}<input value={settings[key]||''} onChange={e=>setSettings({...settings,[key]:e.target.value})}/></label><label className="upload-button"><Upload size={15}/> Upload image<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0],key)}/></label>{settings[key]&&<img src={settings[key]} alt={label}/>}</div>)}</div><div className="form-grid"><label className="check-label"><input type="checkbox" checked={!!settings.delivery_enabled} onChange={e=>setSettings({...settings,delivery_enabled:e.target.checked})}/> Home delivery enabled</label><label className="check-label"><input type="checkbox" checked={!!settings.pickup_enabled} onChange={e=>setSettings({...settings,pickup_enabled:e.target.checked})}/> Customer pickup enabled</label></div><p className="small-note">UPI QR image and UPI ID are customer-visible. Confirm these details carefully before saving. UPI payments are manually verified in this version.</p><button className="btn btn-primary">Save all settings</button></form>}
    </main></div>;
}
function Stat({label,value}){return <div className="stat-card"><small>{label}</small><strong>{value}</strong></div>}
function OrderTable({orders,updateOrder}){if(!orders.length)return <p>No orders yet.</p>;return <div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Order status</th><th>Actions</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><strong>{o.order_number}</strong><small>{new Date(o.created_at).toLocaleString('en-IN')}</small></td><td>{o.customer_name}<small>{o.customer_phone}</small></td><td>{(o.order_items||[]).map(i=>`${i.product_name} ×${i.quantity}`).join(', ')}</td><td>{money(o.total_amount)}</td><td><select value={o.payment_status} onChange={e=>updateOrder(o.id,{payment_status:e.target.value})}><option value="pending_verification">Pending verify</option><option value="paid">Paid</option><option value="cash_due">Cash due</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select>{o.payment_reference&&<small>UTR: {o.payment_reference}</small>}</td><td><select value={o.order_status} onChange={e=>updateOrder(o.id,{order_status:e.target.value})}>{['new','confirmed','preparing','ready_for_pickup','out_for_delivery','delivered','cancelled'].map(s=><option key={s} value={s}>{s.replaceAll('_',' ')}</option>)}</select></td><td><button className="whatsapp-small" onClick={()=>window.open(`https://wa.me/91${o.customer_phone}?text=${encodeURIComponent(`Hello ${o.customer_name}, update for order ${o.order_number}: ${o.order_status.replaceAll('_',' ')}.`)}`,'_blank')}>WhatsApp</button></td></tr>)}</tbody></table></div>}

export default App;