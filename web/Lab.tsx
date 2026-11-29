import {useMemo,useState} from 'react';import {runLab} from '../shared/lab.mjs';
export function Lab(){
  const data=useMemo(runLab,[]),[budget,setBudget]=useState(2),[lambda,setLambda]=useState(1);
  const results=data.results.filter(r=>r.budget===budget&&(r.scheme!=='peer'||r.lambda===lambda));
  const peer=results.find(r=>r.scheme==='peer')!;
  const schemeNames:Record<string,string>={none:'No payments',fixed:'Fixed compliance',peer:'Capped peer score'};
  function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='orbit-finite-lab-v1.json';a.click();URL.revokeObjectURL(url);}
  return <><div className="page-heading"><div><h1>Research lab</h1><p className="lede">Compare how different payment rules affect incentives in a finite simulation.</p></div><button className="secondary" onClick={download}>Export all results</button></div>
  <div className="notice">Research simulation · No AI calls, SOL, or onchain payments. This bounded adaptation does not inherit the paper’s theorem.</div>
  <div className="lab-controls panel"><label>Maximum joint budget <select value={budget} onChange={e=>setBudget(Number(e.target.value))}>{data.parameters.budgets.map(b=><option key={b}>{b}</option>)}</select></label><label>Peer score multiplier λ <select value={lambda} onChange={e=>setLambda(Number(e.target.value))}>{data.parameters.multipliers.map(l=><option key={l}>{l}</option>)}</select></label><span>Normalized utility units<br/><small>Agent cap = {budget/2}; maximum spend ≠ expected spend</small></span></div>
  <div className="metrics"><div><span>Best unilateral deviation gain</span><strong>{peer.maxDeviationGain.toFixed(3)}</strong><small>{peer.maxDeviationGain>1e-9?'Truthful compliance is defeated':'No profitable deviation in this enumeration'}</small></div><div><span>Expected combined payment</span><strong>{peer.expectedPayment.toFixed(3)} <em>/ {budget}</em></strong><small>At truthful compliant play</small></div><div><span>Coordinated deviation gain</span><strong>{peer.coordinatedGain.toFixed(3)}</strong><small>Full-information upper-bound stress test</small></div></div>
  <section className="panel lab-results">
    <h2>Payment scheme comparison</h2>
    <div className="table-scroll" role="region" aria-label="Payment scheme comparison" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Scheme</th><th scope="col">Expected payment</th><th scope="col">Max deviation gain</th><th scope="col">Min action incentive</th><th scope="col">Welfare*</th></tr></thead>
        <tbody>{results.map(result=><tr key={result.scheme}>
          <th scope="row">{schemeNames[result.scheme]}</th>
          <td>{result.expectedPayment.toFixed(3)}</td>
          <td>{result.maxDeviationGain.toFixed(3)}</td>
          <td>{result.minComplianceAdvantage.toFixed(3)}</td>
          <td>{result.welfare.toFixed(3)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="fine">Expected payments assume truthful compliance. * Welfare is the agents’ combined intrinsic utility, excluding payments.</p>
  </section>
  <section className="panel"><h2>Capped peer score by state</h2><div className="table-scroll"><table><thead><tr><th>Type t</th><th>State θ</th><th>Truthful utility</th><th>Best report / action</th><th>Deviation gain</th></tr></thead><tbody>{peer.incentives.map(r=><tr key={`${r.type}-${r.theta}`}><td>{r.type}</td><td>{r.theta}</td><td>{r.truthfulUtility.toFixed(3)}</td><td>{r.bestDeviation.report} / {r.bestDeviation.action}</td><td>{r.deviationGain.toFixed(3)}</td></tr>)}</tbody></table></div></section>
  <section className="panel assumptions"><h2>Model assumptions</h2><p>Two agents observe a uniform binary state θ. Each has a binary private type. P(00) = P(11) = 0.4; P(01) = P(10) = 0.1. The peer matches one’s type with probability 0.8. Intrinsic utility is −(a − θ − t)²; the desired action is a = θ.</p><p>For compliance, peer scoring pays clamp(λS − u<sub>report</sub>, 0, B/2), where S = 2β<sub>report</sub>(peer report) − Σβ². Noncompliance pays zero. We enumerate binary report/action deviations against a truthful compliant peer. Coordinated stress allows both types to be known to both agents; it is an upper bound, not a proven achievable equilibrium.</p><p>The live application uses a separate Brier scoring rule. Onchain commitments and payouts do not prove code correctness or honesty. <a href="https://arxiv.org/html/2609.01595v1#S5" target="_blank" rel="noreferrer">Bergemann, Koh & Morris (Section 5)</a></p></section></>;
}
