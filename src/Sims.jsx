import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import useCollection from "../useCollection";

const empty = { number: "", owner: "", cnic: "", network: "Jazz", status: "Active", packageId: "", expiresOn: "" };

export default function Sims() {
  const sims = useCollection("sims");
  const packages = useCollection("packages");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(empty); setEditId(null); };
  const today = new Date().toISOString().slice(0, 10);

  async function save(e) {
    e.preventDefault();
    if (sims.some((s) => s.number === form.number && s.id !== editId)) {
      return alert("This number is already registered.");
    }
    try {
      if (editId) await updateDoc(doc(db, "sims", editId), form);
      else await addDoc(collection(db, "sims"), form);
      reset();
    } catch (err) {
      alert("Not saved: " + err.code);
    }
  }

  function edit({ id, ...data }) {
    setForm(data);
    setEditId(id);
  }

  async function remove(id) {
    if (confirm("Delete this SIM?")) await deleteDoc(doc(db, "sims", id));
  }

  // Subscribe or unsubscribe a package and set its expiry date
  async function assign(sim, packageId) {
    const pkg = packages.find((p) => p.id === packageId);
    let expiresOn = "";
    if (pkg) {
      const d = new Date();
      d.setDate(d.getDate() + Number(pkg.days));
      expiresOn = d.toISOString().slice(0, 10);
    }
    try {
      await updateDoc(doc(db, "sims", sim.id), { packageId, expiresOn });
    } catch (err) {
      alert("Not saved: " + err.code);
    }
  }

  const shown = sims.filter((s) =>
    (s.number + s.owner).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <form className="panel row g-2 mx-0 mb-3" onSubmit={save}>
        <div className="col-md-4">
          <input className="form-control" name="number" placeholder="Number (03001234567)" pattern="03[0-9]{9}"
            title="11 digits starting with 03" required value={form.number} onChange={change} />
        </div>
        <div className="col-md-4">
          <input className="form-control" name="owner" placeholder="Owner name" required value={form.owner} onChange={change} />
        </div>
        <div className="col-md-4">
          <input className="form-control" name="cnic" placeholder="CNIC (12345-1234567-1)" pattern="[0-9]{5}-[0-9]{7}-[0-9]"
            title="Format: 12345-1234567-1" required value={form.cnic} onChange={change} />
        </div>
        <div className="col-md-4">
          <select className="form-select" name="network" value={form.network}
            onChange={(e) => setForm({ ...form, network: e.target.value, packageId: "", expiresOn: "" })}>
            {["Jazz", "Zong", "Ufone", "Telenor"].map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
        <div className="col-md-4">
          <select className="form-select" name="status" value={form.status} onChange={change}>
            <option>Active</option>
            <option>Blocked</option>
          </select>
        </div>
        <div className="col-md-4">
          <button className="btn btn-primary me-2">{editId ? "Update SIM" : "Add SIM"}</button>
          {editId && <button type="button" className="btn btn-light" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <input className="form-control mb-3" placeholder="Search by number or owner"
        value={search} onChange={(e) => setSearch(e.target.value)} />

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>Number</th><th>Owner</th><th>CNIC</th><th>Network</th><th>Status</th><th>Package</th><th>Expiry</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s.id}>
                <td>{s.number}</td><td>{s.owner}</td><td className="text-nowrap">{s.cnic}</td><td>{s.network}</td>
                <td><span className={"badge " + (s.status === "Active" ? "bg-success" : "bg-danger")}>{s.status}</span></td>
                <td>
                  <select className="form-select form-select-sm" style={{ minWidth: 140 }} value={s.packageId}
                    disabled={s.status === "Blocked"} onChange={(e) => assign(s, e.target.value)}>
                    <option value="">No package</option>
                    {packages.filter((p) => p.network === s.network).map((p) => (
                      <option key={p.id} value={p.id}>{p.name} (Rs {p.price})</option>
                    ))}
                  </select>
                </td>
                <td className="text-nowrap">
                  {s.expiresOn || "-"} {s.expiresOn && s.expiresOn < today && <span className="badge bg-secondary">Expired</span>}
                </td>
                <td className="text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => edit(s)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(s.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="mt-3 mb-0">No SIMs found.</p>}
      </div>
    </>
  );
}
