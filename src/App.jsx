import React, { useState } from 'react';
import { ArrowUpRight, Check, Clock3, MapPin, Menu, Phone, ShoppingBag, Utensils, X, Leaf, Heart, Truck, MessageCircle } from 'lucide-react';
import { BUSINESS, MENU } from './config';


function whatsappLink(meal, choice = '') {
  const message = `Hello ${BUSINESS.name}, I would like to order a ${meal} tiffin${choice ? ` (${choice})` : ''}. Please confirm today's menu and availability.`;
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
}

function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mealTime, setMealTime] = useState('Lunch');
  const [miniChoice, setMiniChoice] = useState('Seasonal subji with 3 chapatis');
  const orderLink = (meal = mealTime, choice = '') => whatsappLink(meal, choice);

  const closeMenu = () => setMobileOpen(false);
  return (
    <div className="site-shell">
      <div className="top-strip"><span>Freshly prepared, with a homely touch</span><span className="top-right"><Clock3 size={14}/> Lunch & dinner tiffin available</span></div>
      <header className="header">
        <a className="brand" href="#home" onClick={closeMenu}>
          <span className="brand-mark"><Utensils size={23}/></span>
          <span><strong>Yogeshwari</strong><small>POLI BHAJI KENDRA</small></span>
        </a>
        <button className="mobile-toggle" aria-label="Toggle navigation" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
        <nav className={mobileOpen ? 'nav nav-open' : 'nav'}>
          {['Home','About','Menu','Snacks & Sweets','Why Us','Gallery','Contact'].map(item => <a key={item} href={`#${item.toLowerCase().replace(' ','-').replace('&-','')}`} onClick={closeMenu}>{item}</a>)}
          <a className="nav-order" href={orderLink('Lunch')} target="_blank" rel="noreferrer" onClick={closeMenu}>Order now <ArrowUpRight size={16}/></a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line"/> HOMEMADE MAHARASHTRIAN FOOD</div>
            <h1>घरगुती चवीचा आनंद,<br/><em>रोजच्या जेवणात!</em></h1>
            <p className="hero-sub">Fresh, hygienic & delicious homemade food.</p>
            <p className="hero-text">Bring the comfort of a home-cooked meal to your everyday routine. Freshly prepared tiffins for lunch and dinner in Thakurli.</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href={orderLink('Lunch')} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Order Lunch</a>
              <a className="btn btn-outline" href={orderLink('Dinner')} target="_blank" rel="noreferrer">Order Dinner <ArrowUpRight size={17}/></a>
            </div>
            <div className="hero-note"><span className="note-icon"><Leaf size={17}/></span><span>Made fresh. Served with care.</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-photo-wrap"><img src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=85" alt="Traditional Indian thali with a variety of homemade dishes"/></div>
            <div className="floating-card"><span className="floating-icon"><Heart size={18}/></span><span><strong>Made with care</strong><small>Homestyle goodness</small></span></div>
            <div className="hero-stamp"><span>FRESH</span><strong>&</strong><span>HOMEMADE</span></div>
          </div>
          <div className="hero-decor decor-one"></div><div className="hero-decor decor-two"></div>
        </section>

        <section className="service-bar">
          <div><span className="service-icon"><Utensils size={20}/></span><span><strong>Lunch & Dinner</strong><small>Two tiffin services daily</small></span></div>
          <div><span className="service-icon"><Truck size={20}/></span><span><strong>Delivery & Pickup</strong><small>Choose what works for you</small></span></div>
          <div><span className="service-icon"><Leaf size={20}/></span><span><strong>Homemade Taste</strong><small>Freshly prepared meals</small></span></div>
        </section>

        <section className="section about-section" id="about">
          <div className="about-image"><img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85" alt="Freshly prepared wholesome food"/><div className="image-caption"><span>♥</span> A little homemade happiness</div></div>
          <div className="about-copy">
            <div className="eyebrow"><span className="eyebrow-line"/> OUR STORY</div>
            <h2>Good food feels<br/><em>like home.</em></h2>
            <p>At Yogeshwari Poli Bhaji Kendra, we believe everyday meals should be comforting, wholesome and full of flavour. We bring you the familiar taste of homemade Maharashtrian food, prepared fresh for your lunch and dinner.</p>
            <p>Whether you are at work or at home, enjoy a simple, satisfying meal without the everyday cooking rush.</p>
            <a className="text-link" href="#menu">Explore our tiffin menu <ArrowUpRight size={17}/></a>
          </div>
        </section>

        <section className="menu-section section" id="menu">
          <div className="section-heading centered">
            <div className="eyebrow"><span className="eyebrow-line"/> OUR TIFFIN SERVICES <span className="eyebrow-line"/></div>
            <h2>Everyday meals,<br/><em>made with love.</em></h2>
            <p>Choose the tiffin that suits your appetite. Available for lunch and dinner.</p>
          </div>
          <div className="menu-grid">
            {MENU.map((item, i) => <article className={`menu-card ${item.featured ? 'featured' : ''}`} key={item.name}>
              {item.featured && <div className="popular-tag">COMPLETE MEAL</div>}
              <div className="menu-card-top"><div className="menu-icon"><Utensils size={23}/></div><div className="price"><small>₹</small>{item.price}<span>/ tiffin</span></div></div>
              <h3>{item.name}</h3><p>{item.description}</p>
              <div className="menu-divider"/>
              <div className="includes-label">{item.items ? 'WHAT’S INCLUDED' : 'CHOOSE ONE OPTION'}</div>
              <ul>{(item.items || item.choices).map(food => <li key={food}><span className="check"><Check size={13}/></span>{food}</li>)}</ul>
              {!item.featured && <label className="mini-choice">Choose your mini tiffin<select value={miniChoice} onChange={e => setMiniChoice(e.target.value)}><option>Seasonal subji with 3 chapatis</option><option>Dal with rice</option></select></label>}
              <a className={`btn ${item.featured ? 'btn-primary' : 'btn-card'}`} href={orderLink('Lunch', item.featured ? item.name : `Mini Tiffin - ${miniChoice}`)} target="_blank" rel="noreferrer">Order {item.name} <ArrowUpRight size={16}/></a>
            </article>)}
          </div>
          <p className="menu-footnote">Prices are per tiffin. Please message us to confirm today's menu and availability.</p>
        </section>

        <section className="snacks-section section" id="snacks-sweets">
          <div className="section-heading centered">
            <div className="eyebrow"><span className="eyebrow-line"/> HOMEMADE SNACKS & SWEETS <span className="eyebrow-line"/></div>
            <h2>Something sweet,<br/><em>something savoury.</em></h2>
            <p>Homemade treats and traditional snacks, prepared on request.</p>
          </div>
          <div className="snacks-grid">
            {[
              ['Rava Ladoos','Sweet, traditional and comforting.'],
              ['Besan Ladoos','Classic homemade besan ladoos.'],
              ['Mix Ladoos','A delicious assortment of ladoos.'],
              ['Dry Fruit Ladoos','A rich ladoo variety with dry fruits.'],
              ['Poha Chivda','A crunchy, savoury snack.'],
              ['Shankarpale','A much-loved traditional teatime treat.']
            ].map(([name, description]) => <article className="snack-card" key={name}>
              <span className="snack-dot"><Leaf size={17}/></span>
              <div><h3>{name}</h3><p>{description}</p></div>
            </article>)}
          </div>
          <div className="snacks-note">
            <p><strong>Looking for something else?</strong> Other homemade items can also be prepared as per your requirements.</p>
            <a className="btn btn-primary" href={`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(`Hello ${BUSINESS.name}, I would like to enquire about homemade snacks and sweets. Please share the available options and pricing.`)}`} target="_blank" rel="noreferrer">Enquire on WhatsApp <ArrowUpRight size={16}/></a>
          </div>
        </section>

        <section className="timing-section">
          <div className="timing-inner">
            <div><div className="eyebrow light"><span className="eyebrow-line"/> DAILY TIFFIN SERVICE</div><h2>Your meal,<br/><em>right on time.</em></h2><p>Freshly prepared meals for your everyday routine.</p></div>
            <div className="time-cards">
              <div className="time-card"><span className="time-icon">☀</span><div><small>LUNCH DELIVERY</small><strong>{BUSINESS.lunchTime}</strong><span>Order your afternoon meal</span></div><a href={orderLink('Lunch')} target="_blank" rel="noreferrer" aria-label="Order lunch"><ArrowUpRight/></a></div>
              <div className="time-card"><span className="time-icon">☾</span><div><small>DINNER DELIVERY</small><strong>{BUSINESS.dinnerTime}</strong><span>End your day with a homely meal</span></div><a href={orderLink('Dinner')} target="_blank" rel="noreferrer" aria-label="Order dinner"><ArrowUpRight/></a></div>
            </div>
          </div>
        </section>

        <section className="section why-section" id="why-us">
          <div className="section-heading centered"><div className="eyebrow"><span className="eyebrow-line"/> THE YOGESHWARI PROMISE</div><h2>Simple food. <em>Made better.</em></h2><p>Little things that make every meal feel special.</p></div>
          <div className="benefits">
            <div className="benefit"><span><Leaf/></span><h3>Freshly Prepared</h3><p>Meals prepared fresh for your daily tiffin.</p></div>
            <div className="benefit"><span><Heart/></span><h3>Homemade Taste</h3><p>Comforting flavours inspired by Maharashtrian home cooking.</p></div>
            <div className="benefit"><span><Check/></span><h3>Hygiene & Care</h3><p>Thoughtful preparation with cleanliness and care.</p></div>
            <div className="benefit"><span><ShoppingBag/></span><h3>Easy & Convenient</h3><p>Choose home delivery or collect your tiffin.</p></div>
          </div>
        </section>

        <section className="gallery-section section" id="gallery">
          <div className="section-heading"><div className="eyebrow"><span className="eyebrow-line"/> A TASTE OF HOME</div><h2>Made to bring<br/><em>you back for more.</em></h2></div>
          <div className="gallery-grid">
            <img className="gallery-signboard" src="/images/yogeshwari-shop-signboard.webp" alt="Yogeshwari Poli Bhaji Kendra shop signboard"/>
            <img className="gallery-large" src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=85" alt="Indian thali meal"/>
            <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85" alt="Fresh vegetarian meal"/>
            <img src="https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=85" alt="Indian curry and flatbread"/>
          </div>
          <p className="gallery-note">Our shop, our food, and a little homemade happiness.</p>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-inner">
            <div className="contact-copy"><div className="eyebrow light"><span className="eyebrow-line"/> GET IN TOUCH</div><h2>Ready for a<br/><em>homemade meal?</em></h2><p>Message or call us to place your tiffin order. We’ll be happy to help!</p>
              <a className="btn btn-light" href={orderLink('Lunch')} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Order on WhatsApp</a>
            </div>
            <div className="contact-details">
              <div className="contact-item"><span><Phone/></span><div><small>CALL / WHATSAPP</small><a href={`tel:${BUSINESS.phoneDisplay}`}>{BUSINESS.phoneDisplay}</a></div></div>
              <div className="contact-item"><span><MapPin/></span><div><small>VISIT / PICK UP</small><p>{BUSINESS.address}</p><a className="map-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS.address)}`} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14}/></a></div></div>
              <div className="contact-item"><span><Truck/></span><div><small>DELIVERY OPTIONS</small><p>Home delivery or customer pickup</p></div></div>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer"><a className="brand footer-brand" href="#home"><span className="brand-mark"><Utensils size={21}/></span><span><strong>Yogeshwari</strong><small>POLI BHAJI KENDRA</small></span></a><p>Homemade goodness, served every day.</p><span>© {new Date().getFullYear()} Yogeshwari Poli Bhaji Kendra</span></footer>
      <a className="floating-whatsapp" href={orderLink(mealTime)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={23}/><span>Order on WhatsApp</span></a>
    </div>
  );
}

export default App;