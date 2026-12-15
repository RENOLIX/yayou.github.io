import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import QtyStepper from '../components/QtyStepper';
import { SHIPPING_ZONES, SHOP } from '../config';
import { WILAYAS } from '../data/wilayas';
import { RATES } from '../data/live';
import { firebaseReady } from '../firebase-config';
import { useStore } from '../context/StoreContext';
import usePageTitle from '../lib/usePageTitle';
import { asset, img, orderNumber, price } from '../lib/utils';

const PHONE_RE = /^0[567]\d{8}$/;
const cleanPhone = (v) => v.replace(/[\s.-]/g, '').replace(/^\+?213/, '0');

function validate(f) {
  const e = {};
  if (f.name.trim().length < 3) e.name = 'Indiquez votre nom et prénom.';
  if (!PHONE_RE.test(cleanPhone(f.phone))) e.phone = 'Numéro à 10 chiffres commençant par 05, 06 ou 07.';
  if (!f.wilaya) e.wilaya = 'Choisissez votre wilaya.';
  if (f.commune.trim().length < 2) e.commune = 'Indiquez votre commune.';
  if (f.mode === 'home' && f.address.trim().length < 5) e.address = 'Indiquez l’adresse de livraison (rue, cité, bâtiment…).';
  return e;
}

function Field({ id, label, error, hint, children, optional }) {
  return (
    <div className="field" data-error={!!error}>
      <label htmlFor={id}>{label}{optional && <span> (facultatif)</span>}</label>
      {children}
      {error ? <p className="field-error" id={`${id}-err`}>{error}</p> : hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

function Summary({ items, subtotal, shipping, total, setQty, zone }) {
  return (
    <div className="summary">
      <ul className="summary__lines">
        {items.map((it) => (
          <li key={it.key}>
            <span className="summary__img">
              <img src={img(it.product.photo, 120, 140, it.product.focal ? [...it.product.focal, 1] : undefined)} alt="" />
              <em>{it.qty}</em>
            </span>
            <span className="summary__name">
              {it.product.name}
              {it.option && <small>{it.product.optionName} : {it.option}</small>}
              <QtyStepper value={it.qty} onChange={(v) => setQty(it.key, v)} min={0} size="sm" />
            </span>
            <strong>{price(it.total)}</strong>
          </li>
        ))}
      </ul>
      <dl className="summary__totals">
        <div><dt>Sous-total</dt><dd>{price(subtotal)}</dd></div>
        <div>
          <dt>Livraison {zone && <small>{zone.delay}</small>}</dt>
          <dd>{shipping === null ? <span className="muted">Choisissez la wilaya</span> : shipping === 0 ? 'Offerte' : price(shipping)}</dd>
        </div>
        <div className="summary__total"><dt>Total à payer à la livraison</dt><dd>{price(total)}</dd></div>
      </dl>
    </div>
  );
}

export default function Checkout() {
  usePageTitle('Commande');
  const { items, subtotal, setQty, clear, saveOrder } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', phone: '', wilaya: '', commune: '', address: '', mode: 'home', note: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const wilaya = WILAYAS.find((w) => String(w.code) === f.wilaya);
  // tarifs réglés dans le panel (page Livraison), sinon tarifs par zone de config.js
  const zone = useMemo(() => {
    if (!wilaya) return null;
    const base = SHIPPING_ZONES[wilaya.zone];
    const r = RATES[wilaya.code];
    if (!r) return base;
    return { home: r.domicile ?? base.home, desk: r.bureau ?? null, delay: r.delay || base.delay };
  }, [wilaya]);
  const free = SHOP.freeShippingFrom && subtotal >= SHOP.freeShippingFrom;
  const shipping = zone && zone[f.mode] !== null ? (free ? 0 : zone[f.mode]) : null;
  const total = subtotal + (shipping ?? 0);

  const set = (k) => (e) => {
    const next = { ...f, [k]: e.target.value };
    setF(next);
    if (touched) setErrors(validate(next));
  };

  const sortedWilayas = useMemo(() => WILAYAS, []);

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(f);
    if (zone && zone[f.mode] === null) errs.mode = 'Pas de bureau de livraison dans cette wilaya : choisissez la livraison à domicile.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = document.getElementById(`co-${Object.keys(errs)[0]}`);
      first?.focus();
      return;
    }
    setSending(true);
    const order = {
      id: orderNumber(),
      date: new Date().toISOString(),
      customer: { name: f.name.trim(), phone: cleanPhone(f.phone), wilaya: `${wilaya.code} - ${wilaya.name}`, commune: f.commune.trim(), address: f.address.trim(), note: f.note.trim() },
      delivery: f.mode === 'home' ? 'Domicile' : 'Bureau (stop desk)',
      items: items.map((it) => ({ id: it.id, name: it.product.name, option: it.option ?? '', qty: it.qty, unit: it.unit, total: it.total })),
      subtotal, shipping: shipping ?? 0, total,
      payment: 'Paiement à la livraison',
      status: 'En attente de confirmation',
    };
    let sent = false;
    if (firebaseReady) {
      try {
        const { createOrder } = await import('../cloud.js');
        order.id = await createOrder({
          number: order.id, status: 'nouvelle', stockApplied: false,
          customer: { fullName: order.customer.name, phone: order.customer.phone },
          shipping: {
            wilayaCode: wilaya.code, wilaya: wilaya.name, commune: order.customer.commune,
            mode: f.mode === 'home' ? 'domicile' : 'bureau', address: order.customer.address, fee: order.shipping,
          },
          items: items.map((it) => ({
            productId: it.id, name: it.product.name, option: it.option ?? '',
            optionIndex: Math.max(-1, (it.product.options || []).findIndex((o) => o.label === it.option)),
            qty: it.qty, unitPrice: it.unit, lineTotal: it.total, image: it.product.photo || '',
          })),
          subtotal, total, note: order.customer.note || null, lang: 'fr',
        }, orderNumber);
        sent = true;
      } catch {
        setSending(false);
        setErrors({ send: 'La commande n’a pas pu être envoyée. Vérifiez votre connexion et réessayez.' });
        return;
      }
    }
    if (sent) { /* déjà enregistrée dans Firebase */ } else if (SHOP.orderWebhook) {
      try {
        await fetch(SHOP.orderWebhook, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(order) });
      } catch { /* the order is still kept locally and can be sent on WhatsApp */ }
    } else {
      await new Promise((r) => setTimeout(r, 500));
    }
    saveOrder(order);
    clear();
    navigate(`/commande/confirmee/${order.id}`, { replace: true });
  };

  return (
    <div className="checkout">
      <header className="checkout__top">
        <Link to="/" className="checkout__logo" aria-label="Retour à la boutique Yayou Kids">
          <img src={asset('brand/logo-color.png')} alt="" width="753" height="404" />
        </Link>
        <span className="checkout__secure"><Icon name="cash" size={20} /> Paiement à la livraison</span>
      </header>

      {items.length === 0 ? (
        <div className="empty empty--page">
          <p className="empty__title">Votre panier est vide</p>
          <p>Ajoutez un article pour passer commande.</p>
          <Link to="/" className="btn btn--dark">Retour à la boutique</Link>
        </div>
      ) : (
        <div className="checkout__layout">
          <button type="button" className="checkout__toggle" onClick={() => setShowSummary(!showSummary)} aria-expanded={showSummary}>
            <span><Icon name="bag" size={18} /> {showSummary ? 'Masquer' : 'Afficher'} le récapitulatif</span>
            <strong>{price(total)}</strong>
          </button>

          <aside className="checkout__summary" data-open={showSummary} aria-label="Récapitulatif de la commande">
            <h2>Récapitulatif</h2>
            <Summary items={items} subtotal={subtotal} shipping={shipping} total={total} setQty={setQty} zone={zone} />
          </aside>

          <form className="checkout__form" onSubmit={submit} noValidate>
            <Link to="/" className="checkout__back">Continuer mes achats</Link>
            <h1>Finaliser ma commande</h1>
            <p className="checkout__lead">Pas de compte, pas de carte : remplissez ce formulaire, nous vous appelons pour confirmer, et vous payez à la livraison.</p>

            <fieldset className="co-block">
              <legend><span>1</span> Vos coordonnées</legend>
              <Field id="co-name" label="Nom et prénom" error={errors.name}>
                <input id="co-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'co-name-err' : undefined} />
              </Field>
              <Field id="co-phone" label="Téléphone" error={errors.phone} hint="Le livreur vous appellera sur ce numéro.">
                <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="05 50 12 34 56" value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'co-phone-err' : undefined} />
              </Field>
            </fieldset>

            <fieldset className="co-block">
              <legend><span>2</span> Livraison</legend>
              <div className="field-row">
                <Field id="co-wilaya" label="Wilaya" error={errors.wilaya}>
                  <span className="select select--field">
                    <select id="co-wilaya" value={f.wilaya} onChange={set('wilaya')} aria-invalid={!!errors.wilaya}>
                      <option value="">Choisir…</option>
                      {sortedWilayas.map((w) => <option key={w.code} value={w.code}>{String(w.code).padStart(2, '0')} · {w.name}</option>)}
                    </select>
                    <Icon name="chevronDown" size={16} />
                  </span>
                </Field>
                <Field id="co-commune" label="Commune" error={errors.commune}>
                  <input id="co-commune" autoComplete="address-level2" value={f.commune} onChange={set('commune')} aria-invalid={!!errors.commune} />
                </Field>
              </div>

              <div className="modes" role="radiogroup" aria-label="Mode de livraison">
                {[
                  { k: 'home', icon: 'home', t: 'À domicile', d: 'Le livreur vient chez vous.' },
                  { k: 'desk', icon: 'store', t: 'Au bureau', d: 'Retrait au bureau du transporteur.' },
                ].map((m) => (
                  <label key={m.k} className="mode" data-active={f.mode === m.k}>
                    <input type="radio" name="mode" value={m.k} checked={f.mode === m.k} onChange={set('mode')} />
                    <Icon name={m.icon} size={24} stroke={1.4} />
                    <span><strong>{m.t}</strong>{m.d}</span>
                    <em>{!zone ? '—' : zone[m.k] === null ? 'Indisponible' : free ? 'Offerte' : price(zone[m.k])}</em>
                  </label>
                ))}
              </div>

              <Field id="co-address" label={f.mode === 'home' ? 'Adresse' : 'Adresse'} optional={f.mode === 'desk'} error={errors.address}
                hint={f.mode === 'desk' ? 'Le bureau le plus proche de votre commune sera choisi.' : undefined}>
                <input id="co-address" autoComplete="street-address" placeholder="Cité, rue, bâtiment, étage…" value={f.address} onChange={set('address')} aria-invalid={!!errors.address} />
              </Field>
              <Field id="co-note" label="Remarque pour la livraison" optional>
                <textarea id="co-note" rows={2} value={f.note} onChange={set('note')} placeholder="Ex. : appeler après 17 h" />
              </Field>
            </fieldset>

            <fieldset className="co-block">
              <legend><span>3</span> Paiement</legend>
              <div className="pay-cod">
                <Icon name="cash" size={28} stroke={1.3} />
                <span><strong>Paiement à la livraison</strong>Vous payez <b>{price(total)}</b> en espèces au livreur, à la réception.</span>
                <Icon name="check" size={20} stroke={2} className="pay-cod__check" />
              </div>
            </fieldset>

            {errors.send ? (
              <p className="form-alert" role="alert">{errors.send}</p>
            ) : errors.mode ? (
              <p className="form-alert" role="alert">{errors.mode}</p>
            ) : touched && Object.keys(errors).length > 0 && (
              <p className="form-alert" role="alert">Quelques informations manquent : vérifiez les champs en rouge.</p>
            )}

            <button type="submit" className="btn btn--dark btn--block btn--xl" disabled={sending} data-loading={sending}>
              {sending ? <>Envoi de la commande…</> : <>Confirmer la commande · {price(total)}</>}
            </button>
            <p className="checkout__fine">En confirmant, vous acceptez d’être contacté par téléphone au sujet de cette commande.</p>
          </form>
        </div>
      )}
    </div>
  );
}
