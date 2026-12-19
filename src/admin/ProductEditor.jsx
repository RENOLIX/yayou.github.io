import { useCallback, useEffect, useRef, useState } from 'react';
import { deletePhotos, deleteProduct, getProduct, saveProduct, slugify, uploadPhoto } from './data.js';
import { Btn, ConfirmBtn, Field, IconBtn, Sheet, useToast } from './kit.jsx';
import { Icon } from './icons.jsx';
import { Photo } from './media.jsx';
import { useSession } from './session.jsx';
import Combo from './Combo.jsx';

const OPTION_NAMES = ['Taille', 'Pointure', 'Contenance'];
const PRESETS = {
  Taille: ['2 ans', '3 ans', '4 ans', '5 ans', '6 ans', '8 ans', '10 ans', '12 ans'],
  Pointure: ['24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35'],
  Contenance: ['50 ml', '100 ml'],
};

const num = (v) => String(v ?? '').replace(/[^\d]/g, '');
const blank = () => ({
  name: '', categories: [], type: '', line: '', color: '', optionName: 'Taille', price: '', oldPrice: '',
  variants: [], track: false, stock: '', images: [], description: '', composition: '', care: '', active: true, isNew: true, best: false,
});

/** Un type choisi comme catégorie (anciennes fiches) devient sa catégorie parente + le type */
function placed(flat, cats, type) {
  const out = [];
  let t = type;
  cats.forEach((slug) => {
    const c = flat.find((x) => x.slug === slug);
    const real = c?.parent || slug;
    if (c?.parent && !t) t = c.label;
    if (!out.includes(real)) out.push(real);
  });
  return { categories: out, type: t };
}

function fromDoc(d) {
  return {
    name: d.name || '', categories: [...(d.categories || [])], type: d.type || '', line: d.line || '', color: d.color || '',
    optionName: d.optionName || 'Taille', price: String(d.price ?? ''), oldPrice: d.oldPrice ? String(d.oldPrice) : '',
    variants: (d.variants || []).map((v) => ({ label: v.label || '', price: String(v.price ?? ''), stock: v.stock === null || v.stock === undefined ? '' : String(v.stock) })),
    track: d.stock !== null && d.stock !== undefined, stock: d.stock === null || d.stock === undefined ? '' : String(d.stock),
    images: [...(d.images || [])], description: d.description || '', composition: d.composition || '', care: d.care || '',
    active: d.active !== false, isNew: Boolean(d.isNew), best: Boolean(d.best),
  };
}

export default function ProductEditor({ productId, catalog, onClose }) {
  const isNew = productId === 'nouveau';
  const [doc, setDoc] = useState(isNew ? null : undefined);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (isNew) return undefined;
    let live = true;
    let tries = 0;
    const load = () => getProduct(productId).then((d) => { if (live) setDoc(d || null); }).catch(() => {
      if (!live) return;
      if (tries < 3) { tries += 1; setTimeout(load, 900 * tries); } else setFailed(true);
    });
    setFailed(false);
    load();
    return () => { live = false; };
  }, [productId, attempt]);

  if (!isNew && doc === undefined) {
    return (
      <Sheet open title="Produit" onClose={onClose} wide>
        {failed ? (
          <div className="aeditor-wait">
            <p>La fiche n’a pas pu être chargée (connexion lente).</p>
            <Btn icon="check" onClick={() => setAttempt((n) => n + 1)}>Réessayer</Btn>
          </div>
        ) : <div className="aeditor-wait" aria-busy="true"><span className="askel askel--photo" /><span className="askel askel--line" /><span className="askel askel--short" /></div>}
      </Sheet>
    );
  }
  if (!isNew && doc === null) {
    return (
      <Sheet open title="Produit introuvable" onClose={onClose}>
        <div className="aeditor-wait"><p>Ce produit a été supprimé.</p><Btn variant="line" onClick={onClose}>Fermer</Btn></div>
      </Sheet>
    );
  }
  return <EditorForm id={isNew ? null : productId} doc={doc} catalog={catalog} onClose={onClose} />;
}

function EditorForm({ id, doc, catalog, onClose }) {
  const { me } = useSession();
  const toast = useToast();
  const { products, flat, tree } = catalog;
  const [f, setF] = useState(() => {
    if (!doc) return blank();
    const v = fromDoc(doc);
    return { ...v, ...placed(flat, v.categories, v.type) };
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploads, setUploads] = useState([]); // { key, name, state: 'busy'|'error' }
  const [dirty, setDirty] = useState(false);
  const fresh = useRef([]); // photos envoyées pendant cette édition (supprimées si on annule)
  const removed = useRef([]); // photos retirées (supprimées à l'enregistrement)
  const fileInput = useRef(null);

  const set = useCallback((patch) => { setF((v) => ({ ...v, ...(typeof patch === 'function' ? patch(v) : patch) })); setDirty(true); }, []);

  // ---------- Photos ----------
  const addFiles = async (files) => {
    const list = [...files].slice(0, 12);
    for (const file of list) {
      const key = `${file.name}-${Math.random()}`;
      setUploads((u) => [...u, { key, name: file.name, state: 'busy' }]);
      try {
        const mid = await uploadPhoto(file, me?.uid);
        fresh.current.push(mid);
        set((v) => ({ images: [...v.images, mid] }));
        setUploads((u) => u.filter((x) => x.key !== key));
      } catch (e) {
        setUploads((u) => u.map((x) => (x.key === key ? { ...x, state: 'error', why: e?.message === 'not-image' ? 'Pas une image' : e?.message === 'too-big' ? 'Image trop lourde' : 'Envoi échoué' } : x)));
      }
    }
  };
  const movePhoto = (i, d) => set((v) => {
    const images = [...v.images];
    const j = i + d;
    if (j < 0 || j >= images.length) return {};
    [images[i], images[j]] = [images[j], images[i]];
    return { images };
  });
  const removePhoto = (pid) => {
    if (fresh.current.includes(pid)) { deletePhotos([pid]); fresh.current = fresh.current.filter((x) => x !== pid); } else removed.current.push(pid);
    set((v) => ({ images: v.images.filter((x) => x !== pid) }));
  };

  // ---------- Catégories ----------
  // seules les vraies catégories du menu : les types (Ensembles, Robes…) se choisissent dans « Détails »
  const catOptions = flat.filter((c) => c.depth === 0).map((c) => ({ value: c.slug, label: c.label }));
  const setMain = (slug) => set((v) => ({ categories: [slug, ...v.categories.slice(1).filter((x) => x !== slug)] }));
  const addCat = (slug) => set((v) => (v.categories.includes(slug) ? {} : { categories: [...v.categories, slug] }));
  const dropCat = (slug) => set((v) => ({ categories: v.categories.filter((x) => x !== slug) }));
  const catLabel = (slug) => flat.find((c) => c.slug === slug)?.path || slug;

  // ---------- Options ----------
  const addVariant = () => set((v) => ({ variants: [...v.variants, { label: '', price: v.price || '', stock: '' }] }));
  const setVariant = (i, patch) => set((v) => ({ variants: v.variants.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
  const dropVariant = (i) => set((v) => ({ variants: v.variants.filter((_, k) => k !== i) }));
  const moveVariant = (i, d) => set((v) => {
    const list = [...v.variants];
    const j = i + d;
    if (j < 0 || j >= list.length) return {};
    [list[i], list[j]] = [list[j], list[i]];
    return { variants: list };
  });

  /** Remplit les options d'un coup avec les tailles ou pointures habituelles */
  const fillPreset = () => set((v) => ({
    variants: (PRESETS[v.optionName] || []).filter((label) => !v.variants.some((x) => x.label === label))
      .reduce((list, label) => [...list, { label, price: v.price || '', stock: '' }], v.variants),
  }));
  // types proposés : ceux de la catégorie principale (page Catégories)
  const types = (tree.find((c) => c.slug === f.categories[0])?.children || []).map((c) => ({ value: c.label, label: c.label }));

  // ---------- Enregistrer ----------
  const hasVariants = f.variants.length > 0;
  const validate = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Donnez un nom au produit.';
    if (!hasVariants && !(Number(f.price) > 0)) e.price = 'Indiquez un prix en DA.';
    if (f.oldPrice && Number(f.oldPrice) <= Number(f.price)) e.oldPrice = 'L’ancien prix doit être plus élevé que le prix.';
    if (!f.categories.length) e.categories = 'Choisissez au moins une catégorie.';
    if (hasVariants && f.variants.some((v) => !v.label.trim() || !(Number(v.price) > 0))) e.variants = 'Chaque option a besoin d’un nom et d’un prix.';
    if (uploads.some((u) => u.state === 'busy')) e.images = 'Attendez la fin de l’envoi des photos.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) { toast('Il manque des informations : voir les champs en rouge.', 'error'); return; }
    setSaving(true);
    let pid = id;
    if (!pid) {
      const base = slugify(f.name) || 'produit';
      pid = base;
      let n = 2;
      const taken = new Set(products.map((p) => p.id));
      while (taken.has(pid)) { pid = `${base}-${n}`; n += 1; }
    }
    const variants = f.variants.map((v) => ({ label: v.label.trim(), price: Math.round(Number(v.price)), stock: v.stock === '' ? null : Math.max(0, Math.round(Number(v.stock))) }));
    const price = hasVariants ? Math.min(...variants.map((v) => v.price)) : Math.round(Number(f.price));
    const data = {
      name: f.name.trim(), ...placed(flat, f.categories, f.type.trim()), line: f.line.trim(), color: f.color.trim(), optionName: f.optionName,
      price, oldPrice: f.oldPrice && Number(f.oldPrice) > price ? Math.round(Number(f.oldPrice)) : null,
      variants, stock: hasVariants || !f.track ? null : Math.max(0, Math.round(Number(f.stock) || 0)),
      images: f.images, description: f.description.trim(), composition: f.composition.trim(), care: f.care.trim(),
      active: f.active, isNew: f.isNew, best: f.best, rank: doc ? doc.rank ?? 0 : -Math.round(Date.now() / 1000),
    };
    try {
      await saveProduct(pid, data, me, !id);
      await deletePhotos(removed.current);
      fresh.current = [];
      toast(id ? 'Produit mis à jour.' : 'Produit ajouté : il est en ligne.');
      onClose();
    } catch {
      toast('Enregistrement impossible. Vérifiez la connexion et réessayez.', 'error');
      setSaving(false);
    }
  };

  const cancel = () => {
    if (saving) return;
    if (fresh.current.length) deletePhotos(fresh.current);
    onClose();
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteProduct(id, doc?.images || []);
      toast('Produit supprimé.');
      onClose();
    } catch {
      toast('Suppression impossible. Réessayez.', 'error');
      setDeleting(false);
    }
  };


  return (
    <Sheet open wide onClose={cancel} locked={saving}
      title={doc ? doc.name : 'Nouveau produit'}
      sub={doc ? 'Les changements s’affichent sur le site dès l’enregistrement.' : 'Il apparaît sur le site dès l’enregistrement.'}
      footer={(
        <>
          {id && <ConfirmBtn onConfirm={remove} busy={deleting} confirmLabel="Oui, supprimer">Supprimer</ConfirmBtn>}
          <span className="asheet__spacer" />
          <Btn variant="line" onClick={cancel} disabled={saving}>Annuler</Btn>
          <Btn icon="check" onClick={save} busy={saving}>{id ? 'Enregistrer' : 'Ajouter le produit'}</Btn>
        </>
      )}>
      <div className="aform">
        {/* Photos */}
        <section className="aform__block" aria-labelledby="ph-t">
          <header className="aform__head">
            <h3 id="ph-t">Photos</h3>
            <p>La première est la photo principale. Depuis un téléphone, vous pouvez choisir dans la galerie ou prendre la photo.</p>
          </header>
          <div className="aphotos">
            {f.images.map((pid, i) => (
              <figure key={pid} className="aphoto">
                <Photo src={pid} alt={`Photo ${i + 1}`} />
                {i === 0 && <span className="aphoto__main">Principale</span>}
                <span className="aphoto__tools">
                  <IconBtn icon="chevronLeft" label="Avancer la photo" onClick={() => movePhoto(i, -1)} disabled={i === 0} />
                  <IconBtn icon="chevronRight" label="Reculer la photo" onClick={() => movePhoto(i, 1)} disabled={i === f.images.length - 1} />
                  <IconBtn icon="trash" label="Supprimer la photo" className="aicon--danger" onClick={() => removePhoto(pid)} />
                </span>
              </figure>
            ))}
            {uploads.map((u) => (
              <figure key={u.key} className={`aphoto aphoto--up${u.state === 'error' ? ' is-error' : ''}`}>
                {u.state === 'busy' ? <span className="aphoto__spin" aria-label={`Envoi de ${u.name}`} /> : (
                  <span className="aphoto__err">
                    <Icon name="alert" size={20} /><small>{u.why}</small>
                    <button type="button" className="alink" onClick={() => setUploads((x) => x.filter((y) => y.key !== u.key))}>Fermer</button>
                  </span>
                )}
              </figure>
            ))}
            <button type="button" className="aphoto aphoto--add" onClick={() => fileInput.current?.click()}>
              <Icon name="imagePlus" size={26} stroke={1.4} />
              <span>Ajouter des photos</span>
              <small>Plusieurs à la fois. Affichées en entier, sur fond blanc carré.</small>
            </button>
            <input ref={fileInput} type="file" accept="image/*" multiple hidden
              onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          </div>
          {errors.images && <p className="afield__error" role="alert">{errors.images}</p>}
        </section>

        {/* Infos */}
        <section className="aform__block" aria-labelledby="in-t">
          <header className="aform__head"><h3 id="in-t">Informations</h3></header>
          <div className="agrid2">
            <Field label="Nom du produit" error={errors.name} className="span2">
              {(fid) => <input id={fid} className="ainput" value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ex : Robe en maille à col nœud" />}
            </Field>
            <Field label="Catégorie" error={errors.categories} hint="La catégorie principale du produit." className="span2">
              {(fid) => <Combo id={fid} value={f.categories[0] || ''} onChange={setMain} options={catOptions} placeholder="Choisir une catégorie" emptyText="Aucune catégorie ne correspond." />}
            </Field>
            <Field label="Autres catégories" optional className="span2" hint="Ex : un ensemble fille peut aussi aller dans « Hiver ».">
              {(fid) => (
                <div className="achips-field">
                  {f.categories.length > 1 && (
                    <ul className="achips">
                      {f.categories.slice(1).map((c) => (
                        <li key={c} className="achip">{catLabel(c)}<button type="button" onClick={() => dropCat(c)} aria-label={`Retirer ${catLabel(c)}`}><Icon name="x" size={14} /></button></li>
                      ))}
                    </ul>
                  )}
                  <Combo id={fid} value="" onChange={addCat} options={catOptions.filter((o) => !f.categories.includes(o.value))} placeholder="Ajouter une catégorie" />
                </div>
              )}
            </Field>
            {!hasVariants && (
              <>
                <Field label="Prix" error={errors.price}>
                  {(fid) => (
                    <span className="ainput-unit">
                      <input id={fid} className="ainput num" inputMode="numeric" value={f.price} onChange={(e) => set({ price: num(e.target.value) })} placeholder="0" />
                      <span>DA</span>
                    </span>
                  )}
                </Field>
                <Field label="Ancien prix" optional error={errors.oldPrice} hint="Affiché barré, pour une promotion.">
                  {(fid) => (
                    <span className="ainput-unit">
                      <input id={fid} className="ainput num" inputMode="numeric" value={f.oldPrice} onChange={(e) => set({ oldPrice: num(e.target.value) })} placeholder="—" />
                      <span>DA</span>
                    </span>
                  )}
                </Field>
              </>
            )}
            <div className="aswitches span2">
              <label className="aswitch"><input type="checkbox" checked={f.active} onChange={(e) => set({ active: e.target.checked })} /><span className="aswitch__ui" /> Visible sur le site</label>
              <label className="aswitch"><input type="checkbox" checked={f.isNew} onChange={(e) => set({ isNew: e.target.checked })} /><span className="aswitch__ui" /> Nouveauté</label>
              <label className="aswitch"><input type="checkbox" checked={f.best} onChange={(e) => set({ best: e.target.checked })} /><span className="aswitch__ui" /> Best-seller (en tête du tri « Pertinence »)</label>
            </div>
          </div>
        </section>

        {/* Détails */}
        <section className="aform__block" aria-labelledby="dt-t">
          <header className="aform__head">
            <h3 id="dt-t">Détails</h3>
            <p>Le type sert de filtre sur la page catégorie ; la ligne s’affiche en petites capitales au-dessus du nom.</p>
          </header>
          <div className="agrid2">
            <Field label="Type" optional hint="Ex : Ensembles, Robes, Baskets.">
              {(fid) => <Combo id={fid} value={f.type} onChange={(type) => set({ type })} options={types} free placeholder="Choisir ou écrire un type" />}
            </Field>
            <Field label="Ligne" optional hint="Ex : Fille · Hiver">
              {(fid) => <input id={fid} className="ainput" value={f.line} onChange={(e) => set({ line: e.target.value })} maxLength={40} />}
            </Field>
            <Field label="Couleur" optional>
              {(fid) => <input id={fid} className="ainput" value={f.color} onChange={(e) => set({ color: e.target.value })} placeholder="Ex : Écru & noir" maxLength={40} />}
            </Field>
          </div>
        </section>

        {/* Options et stock */}
        <section className="aform__block" aria-labelledby="op-t">
          <header className="aform__head">
            <h3 id="op-t">Options et stock</h3>
            <p>{hasVariants ? 'Chaque taille a son prix et son stock. Stock vide = non suivi (toujours en vente), 0 = épuisée sur le site.' : 'Ajoutez les tailles ou pointures disponibles : la cliente choisit la sienne avant d’ajouter au panier.'}</p>
          </header>
          <div className="aseg" role="radiogroup" aria-label="Nom des options">
            {OPTION_NAMES.map((o) => (
              <button key={o} type="button" role="radio" aria-checked={f.optionName === o} className={`aseg__btn${f.optionName === o ? ' is-on' : ''}`} onClick={() => set({ optionName: o })}>{o}</button>
            ))}
          </div>
          {hasVariants ? (
            <div className="avariants">
              <div className="avariants__head" aria-hidden="true"><span>Option</span><span>Prix</span><span>Stock</span><span /></div>
              {f.variants.map((v, i) => (
                <div key={i} className="avariant">
                  <input className="ainput" value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} placeholder={f.optionName === 'Pointure' ? 'Ex : 28' : f.optionName === 'Contenance' ? 'Ex : 100 ml' : 'Ex : 4 ans'} aria-label={`Nom de l’option ${i + 1}`} />
                  <span className="ainput-unit">
                    <input className="ainput num" inputMode="numeric" value={v.price} onChange={(e) => setVariant(i, { price: num(e.target.value) })} placeholder="0" aria-label={`Prix de l’option ${i + 1}`} />
                    <span>DA</span>
                  </span>
                  <input className={`ainput num${v.stock === '0' ? ' is-zero' : ''}`} inputMode="numeric" value={v.stock} onChange={(e) => setVariant(i, { stock: num(e.target.value) })} placeholder="libre" aria-label={`Stock de l’option ${i + 1}`} />
                  <span className="avariant__tools">
                    <IconBtn icon="arrowUp" label="Monter" onClick={() => moveVariant(i, -1)} disabled={i === 0} />
                    <IconBtn icon="trash" label="Supprimer l’option" className="aicon--danger" onClick={() => dropVariant(i)} />
                  </span>
                </div>
              ))}
              {errors.variants && <p className="afield__error" role="alert">{errors.variants}</p>}
              <span className="aform__row">
                <Btn variant="line" icon="plus" onClick={addVariant}>Ajouter une {f.optionName.toLowerCase()}</Btn>
                {PRESETS[f.optionName] && <Btn variant="ghost" onClick={fillPreset}>Compléter les {f.optionName === 'Taille' ? 'tailles' : f.optionName === 'Pointure' ? 'pointures' : 'contenances'} habituelles</Btn>}
              </span>
            </div>
          ) : (
            <div className="astock-simple">
              <label className="aswitch"><input type="checkbox" checked={f.track} onChange={(e) => set({ track: e.target.checked, stock: e.target.checked && f.stock === '' ? '0' : f.stock })} /><span className="aswitch__ui" /> Suivre le stock de ce produit</label>
              {f.track ? (
                <Field label="Quantité en stock" hint={Number(f.stock) === 0 ? 'À 0, le produit s’affiche « Épuisé » sur le site.' : 'Le stock baisse tout seul quand vous confirmez une commande.'}>
                  {(fid) => <input id={fid} className={`ainput num astock-qty${Number(f.stock) === 0 ? ' is-zero' : ''}`} inputMode="numeric" value={f.stock} onChange={(e) => set({ stock: num(e.target.value) })} onFocus={(e) => e.target.select()} />}
                </Field>
              ) : <p className="afield__hint">Stock non suivi : le produit reste toujours disponible à la commande.</p>}
              <span className="aform__row">
                <Btn variant="line" icon="plus" onClick={fillPreset}>Ajouter les {f.optionName === 'Taille' ? 'tailles' : f.optionName === 'Pointure' ? 'pointures' : 'contenances'} habituelles</Btn>
                <Btn variant="ghost" onClick={addVariant}>Ajouter une {f.optionName.toLowerCase()}</Btn>
              </span>
            </div>
          )}
        </section>

        {/* Description */}
        <section className="aform__block" aria-labelledby="de-t">
          <header className="aform__head">
            <h3 id="de-t">Description</h3>
            <p>Affichée sur la fiche produit. Laissez une ligne vide entre deux paragraphes.</p>
          </header>
          <Field label="Description" optional>
            {(fid) => <textarea id={fid} className="ainput" rows={5} value={f.description} onChange={(e) => set({ description: e.target.value })} placeholder="Coupe, matière, occasion…" />}
          </Field>
          <div className="agrid2">
            <Field label="Matière" optional>
              {(fid) => <textarea id={fid} className="ainput" rows={2} value={f.composition} onChange={(e) => set({ composition: e.target.value })} placeholder="Ex : Veste tweed polyester, jupe velours." />}
            </Field>
            <Field label="Entretien" optional>
              {(fid) => <textarea id={fid} className="ainput" rows={2} value={f.care} onChange={(e) => set({ care: e.target.value })} placeholder="Ex : Lavage à 30 °C, sécher à plat." />}
            </Field>
          </div>
        </section>
        {dirty && <p className="aform__dirty">Modifications non enregistrées</p>}
      </div>
    </Sheet>
  );
}
