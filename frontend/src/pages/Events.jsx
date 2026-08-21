import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', event_date: '', venue: '', organizer: '', event_url: '', registration_url: '' });
  const canManage = ['HOD','Admin','Principal','Dean','Super Admin'].includes(user?.role);

  const load = () => api.get('/events/').then(r => setEvents(r.data || [])).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async e => {
    e.preventDefault();
    await api.post('/events/', { ...Object.fromEntries(Object.entries(form).map(([k,v]) => [k, v === '' ? null : v])), event_date: new Date(form.event_date).toISOString() });
    setForm({ title:'', description:'', event_date:'', venue:'', organizer:'', event_url:'', registration_url:'' });
    load();
  };

  const remove = async id => { if (window.confirm('Remove this event?')) { await api.delete(`/events/${id}`); load(); } };

  return <div className="py-5 bg-light">
    <div className="container">
      <div className="mb-4">
        <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 fw-bold">EVENTS & NOTICES</span>
        <h2 className="fw-bold mt-2">CSE Events</h2>
        <p className="text-muted">One place for seminars, workshops, conferences, competitions and department activities with their official links.</p>
      </div>
      {canManage && <form onSubmit={submit} className="card border-0 shadow-sm rounded-4 p-4 mb-4">
        <h5 className="fw-bold mb-3">Add Event</h5>
        <div className="row g-3">
          {['title','description','venue','organizer','event_url','registration_url'].map(k => <div key={k} className={k==='description'?'col-12': 'col-12 col-md-6'}><input required={k==='title'} className="form-control" placeholder={k.replace('_',' ').replace(/\b\w/g,m=>m.toUpperCase())} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>)}
          <div className="col-12 col-md-6"><input required type="datetime-local" className="form-control" value={form.event_date} onChange={e=>setForm({...form,event_date:e.target.value})}/></div>
        </div>
        <button className="btn btn-primary mt-3 rounded-pill px-4"><i className="fa-solid fa-plus me-2"/>Publish Event</button>
      </form>}
      <div className="row g-4">
        {events.map(ev => <div className="col-12 col-md-6 col-xl-4" key={ev.id}><div className="card border-0 shadow-sm rounded-4 h-100 p-4">
          <div className="d-flex justify-content-between gap-2"><span className="badge bg-info-subtle text-info-emphasis">{new Date(ev.event_date).toLocaleString()}</span>{canManage && <button className="btn btn-sm btn-outline-danger" onClick={()=>remove(ev.id)}><i className="fa-solid fa-trash"/></button>}</div>
          <h5 className="fw-bold mt-3">{ev.title}</h5><p className="text-muted small">{ev.description}</p>
          <div className="small text-secondary mb-3">{ev.venue && <div><i className="fa-solid fa-location-dot me-2"/>{ev.venue}</div>}{ev.organizer && <div><i className="fa-solid fa-user me-2"/>{ev.organizer}</div>}</div>
          <div className="mt-auto d-flex gap-2 flex-wrap">{ev.event_url && <a className="btn btn-dark btn-sm rounded-pill" href={ev.event_url} target="_blank" rel="noreferrer"><i className="fa-solid fa-link me-1"/>Event Link</a>}{ev.registration_url && <a className="btn btn-primary btn-sm rounded-pill" href={ev.registration_url} target="_blank" rel="noreferrer"><i className="fa-solid fa-arrow-up-right-from-square me-1"/>Register</a>}</div>
        </div></div>)}
        {!events.length && <div className="col-12"><div className="card border-0 shadow-sm rounded-4 p-5 text-center text-muted">No events published yet.</div></div>}
      </div>
    </div>
  </div>;
};
