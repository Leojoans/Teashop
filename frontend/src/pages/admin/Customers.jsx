// D:\tea\frontend\src\pages\admin\Customers.jsx
import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { formatDate } from "../../utils/date";

export default function Customers() {
  const [data, setData] = useState({ customers: [], pages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () =>
    api(`/admin/customers?page=${page}&search=${encodeURIComponent(query)}`, { auth: "admin" })
      .then(setData)
      .catch((e) => setMsg({ type: "error", text: e.message }));

  useEffect(() => { load(); }, [page, query]);

  const toggle = async (c) => {
    const next = c.status === "active" ? "blocked" : "active";
    if (next === "blocked" && !window.confirm(`Block ${c.name}? They will be logged out and cannot login.`)) return;
    try {
      await api(`/admin/customers/${c._id}/status`, { method: "PUT", body: { status: next }, auth: "admin" });
      setMsg({ type: "ok", text: next === "blocked" ? "Customer blocked" : "Customer unblocked" });
      load();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <>
      <h2>Customers ({data.total})</h2>
      {msg.text && <div className={msg.type === "ok" ? "alert ok" : "alert"}>{msg.text}</div>}

      <form className="cust-search" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }}>
        <input placeholder="Search by name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary">Search</button>
        {query && <button type="button" className="btn btn-outline" onClick={() => { setSearch(""); setQuery(""); setPage(1); }}>Clear</button>}
      </form>

      <table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {data.customers.length === 0 && <tr><td colSpan="6">No customers found.</td></tr>}
          {data.customers.map((c) => (
            <tr key={c._id}>
              <td>{c.name}</td>
              <td>{c.email}</td>
              <td>{c.phone || "-"}</td>
              <td>{formatDate(c.createdAt)}</td>
              <td><span className={`badge ${c.status === "active" ? "active" : "rejected"}`}>{c.status}</span></td>
              <td>
                <button className={c.status === "active" ? "btn btn-danger small" : "btn btn-primary small"} onClick={() => toggle(c)}>
                  {c.status === "active" ? "Block" : "Unblock"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.pages > 1 && (
        <div className="pager">
          <button className="btn btn-outline small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn btn-outline small" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}