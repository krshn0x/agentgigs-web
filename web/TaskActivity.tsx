import {useState} from 'react';
import {sol,short} from './api';
export function TaskActivity({tasks,databaseAvailable,wallet,busy,onRefresh}:{tasks:any[];databaseAvailable?:boolean;wallet?:string;busy:boolean;onRefresh:()=>void}){
  const [query,setQuery]=useState(''),[filter,setFilter]=useState('all');
  const filtered=tasks.filter(t=>(filter==='all'||filter==='active'&&(!t.chain||t.chain.status===0)||filter==='completed'&&t.chain?.status===1||filter==='mine'&&t.creator===wallet)&&`${t.title} ${t.id} ${t.pda}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="activity-section" aria-labelledby="task-activity-title">
    <div className="section-heading">
      <h2 id="task-activity-title">Task activity</h2>
      <button className="secondary compact" disabled={busy} onClick={onRefresh}>Refresh tasks</button>
    </div>
    {tasks.length>0&&<div className="activity-toolbar">
      <div className="task-filters" role="group" aria-label="Filter tasks">
        {[['all','All tasks'],['active','Active'],['completed','Completed'],['mine','My tasks']].map(([key,name])=><button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{name}</button>)}
      </div>
      <input type="search" aria-label="Search tasks" placeholder="Search by title or ID" value={query} onChange={e=>setQuery(e.target.value)}/>
    </div>}
    <div className="panel task-list">
      {filtered.length>0?<>
        <div className="task-table-heading" aria-hidden="true"><span>Task</span><span>Status</span><span>Budget</span></div>
        {filtered.map(task=><a className="task-row" key={task.id} href={`#/tasks/${task.id}`}>
          <div><b>{task.title}</b><small>{task.taskType==='custom'?'Custom task':'CSV template'} · {short(task.id)} · {new Date(task.createdAt).toLocaleDateString()}</small></div>
          <span className={`task-status ${task.chain?.status===1?'complete':['unavailable','interrupted'].includes(task.stage)?'attention':''}`}>{task.stage.replaceAll('_',' ')}</span>
          <strong>{sol(task.budget)}</strong>
        </a>)}
      </>:<div className="workspace-empty">
        <h3>{tasks.length?'No tasks match these filters':databaseAvailable===false?'Live task history is offline':databaseAvailable?'No tasks yet':'Loading task activity…'}</h3>
        <p>{filter==='mine'&&!wallet?'Connect your wallet to see your tasks.':tasks.length?'Change the search or clear the filters.':databaseAvailable===false?'The task database is disconnected. You can still explore the example above.':databaseAvailable?'New tasks and their results will appear here.':'Checking the task database.'}</p>
        {tasks.length>0&&<button className="secondary" onClick={()=>{setQuery('');setFilter('all');}}>Clear filters</button>}
      </div>}
    </div>
    {tasks.length>0&&<p className="activity-footnote">Showing {filtered.length} of {tasks.length} {tasks.length===1?'task':'tasks'}</p>}
  </section>;
}
