import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../auth/AuthContext";

export default function Items() {
  const { logout } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title:"", description:"" });
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState("");

  async function safe(promise){
    try { return await promise; }
    catch(e){
      if (e?.response?.status === 401) logout();
      setErr(e?.response?.data?.error || "Error");
      throw e;
    }
  }

  async function load(){ const { data } = await safe(api.get("/items")); setItems(data); }
  useEffect(()=>{ load(); }, []);

  async function createItem(e){
    e.preventDefault();
    if(!form.title) return;
    await safe(api.post("/items", form));
    setForm({ title:"", description:"" });
    load();
  }

  async function startEdit(i){ setEditing(i.id); setForm({ title:i.title, description:i.description || "" }); }
  async function saveEdit(e){
    e.preventDefault();
    await safe(api.put(`/items/${editing}`, form));
    setEditing(null); setForm({ title:"", description:"" }); load();
  }
  async function remove(id){ await safe(api.delete(`/items/${id}`)); load(); }

  return (
    <div className="app-shell">
      <div className="card" style={{maxWidth:820, width:"100%"}}>
        <div className="header">
          <h2>Mis Items</h2>
          <button className="btn btn-ghost" onClick={logout}>Salir</button>
        </div>

        <form className="inline" onSubmit={editing ? saveEdit : createItem}>
          <input
            className="input"
            data-cy="title"
            placeholder="Título"
            value={form.title}
            onChange={(e)=>setForm({...form, title:e.target.value})}
          />
          <input
            className="input"
            data-cy="description"
            placeholder="Descripción"
            value={form.description}
            onChange={(e)=>setForm({...form, description:e.target.value})}
          />
          <button className="btn btn-primary" type="submit" data-cy="save">
            {editing ? "Guardar" : "Crear"}
          </button>
        </form>

        {err && <p className="muted" style={{color:"#ff9aa2", marginTop:12}}>{err}</p>}

        <div className="list">
          {items.map(i => (
            <div className="row" key={i.id} data-cy={`row-${i.id}`}>
              <div style={{overflow:"hidden"}}>
                <div style={{fontWeight:600}}>{i.title}</div>
                <div className="muted" style={{whiteSpace:"nowrap", textOverflow:"ellipsis", overflow:"hidden"}}>
                  {i.description || "—"}
                </div>
              </div>
              <div style={{display:"flex", gap:8}}>
                <button className="btn btn-ghost" onClick={()=>startEdit(i)} data-cy={`edit-${i.id}`}>Editar</button>
                <button className="btn btn-ghost" onClick={()=>remove(i.id)} data-cy={`del-${i.id}`}>Borrar</button>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <p className="muted" style={{marginTop:12}}>Aún no tienes items. Crea el primero ✨</p>
          )}
        </div>
      </div>
    </div>
  );
}
