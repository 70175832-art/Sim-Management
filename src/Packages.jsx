import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import useCollection from "../useCollection";

const empty = { name: "", network: "Jazz", price: "", data: "", minutes: "", sms: "", days: "" };
const numberFields = [
  ["price", "Price (Rs)"], ["data", "Data (GB)"], ["minutes", "Minutes"],
  ["sms", "SMS"], ["days", "Validity (days)"],
];

export default function Packages() {
  const packages = useCollection("packages");
  const sims = useCollection("sims");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(empty); setEditId(null); };

  async function save(e) {
    e.preventDefault();
    try {
      if (editId) await updateDoc(doc(db, "packages", editId), form);
      else await addDoc(collection(db, "packages"), form);
      reset();
    } catch (err) {
      alert("Not saved: " + err.code);
    }
  }

  async function remove(id) {
    if (sims.some((s) => s.packageId === id)) return alert("This package is assigned to a SIM.");
    if (confirm("Delete this package?")) await deleteDoc(doc(db, "packages", id));
  }

  function edit({ id, ...data }) {
    setForm(data);
    setEditId(id);
  }

  return (
    <>
      <form className="panel row g-2 mx-0 mb-3" onSubmit={save}>
        <div className="col-md-3">
          <input className="form-control" name="name" placeholder="Package name" required value={form.name} onChange={change} />
        </div>
        <div className="col-md-3">
          <select className="form-select" name="network" value={form.network} onChange={change} disabled={!!editId}>
            {["Jazz", "Zong", "Ufone", "Telenor"].map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
        {numberFields.map(([key, label]) => (
          <div className="col-6 col-md-2" key={key}>
            <input className="form-control" type="number" min={key === "days" ? 1 : 0} name={key}
              placeholder={label} required value={form[key]} onChange={change} />
          </div>
        ))}
        <div className="col-12">
          <button className="btn btn-primary me-2">{editId ? "Update package" : "Add package"}</button>
          {editId && <button type="button" className="btn btn-light" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>Name</th><th>Network</th><th>Price</th><th>GB</th><th>Min</th><th>SMS</th><th>Days</th><th></th></tr>
          </thead>
          <tbody>
            {packages.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.network}</td><td>Rs {p.price}</td><td>{p.data}</td>
                <td>{p.minutes}</td><td>{p.sms}</td><td>{p.days}</td>
                <td className="text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => edit(p)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {packages.length === 0 && <p className="mt-3 mb-0">No packages yet. Add one above.</p>}
      </div>
    </>
  );
}
