import React,{useEffect,useState} from 'react';
import {ConfigSchema,type Config} from '../lib/model';
import {rankingThemes} from '../lib/ranking-themes';
import {RankingBoard} from './ranking-board';
import AccountNav from './account-nav';
import './portal.css';

const article=(id:string)=>'/article?id='+encodeURIComponent(id);
const leader=(id:string)=>'/workspace#leader/'+encodeURIComponent(id);
export default function Portal(){
 const [config,setConfig]=useState<Config|null>(null),[error,setError]=useState('');
 useEffect(()=>{const controller=new AbortController();fetch('/api/state',{cache:'no-store',signal:controller.signal}).then(async r=>{if(!r.ok)throw Error('자료를 불러오지 못했습니다.');const b=await r.json();setConfig(ConfigSchema.parse(b.config))}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>controller.abort()},[]);
 const themes=config?rankingThemes(config,'metro'):[];
 const stories=config?.stories.filter(s=>s.visible)||[],feature=stories[0];
 const videos=stories.filter(s=>/youtube\.com|youtu\.be|vimeo\.com/.test((s.html||'')+' '+s.body));
 return <div className="portal">
  <div className="utility"><span>대한민국 지방정부를 위한 데이터저널리즘</span><span><AccountNav/></span></div>
  <header className="masthead"><a href="/" aria-label="tvU 메인">tvU</a><p>대한민국 지방정부의 오늘을 읽다</p></header>
  <nav aria-label="주요 메뉴"><a href="#ranking">이달의 지방정부</a><a href="#news">지방정부 기사</a><a href="#videos">TVU 인터뷰·영상</a><a href="#index">TVU INDEX</a><a href="/workspace">데이터랩</a></nav>
  <main>
   {error&&<div role="alert" className="portal-empty">{error} <button onClick={()=>location.reload()}>다시 불러오기</button></div>}
   <section className="monthly" id="ranking"><div className="section-head"><div><h2>이달의 지방정부</h2><p>랭킹으로 읽는 우리 지역, 데이터로 살펴보는 변화</p></div><span className="edition">tvU DATA LAB</span></div>
    {!config&&!error?<p role="status">평가자료를 불러오는 중입니다…</p>:null}
    <div className="winners">{themes.map(t=>{const r=t.result.rows[0];return <a key={t.id} href={r?leader(r.leader.id):'#index'}><small>{t.title}</small><div className="winner-body">{r?.leader.photo&&<img src={r.leader.photo} alt={r.leader.name}/>}<div><span>광역 <b>{r?.rank??'—'}위</b></span><h3>{r?.leader.name||'자료 준비 중'}</h3><p>{r?.leader.role}</p></div></div><span className="winner-link">지자체장 자세히 보기 ↗</span></a>})}</div>
    {config&&<RankingBoard config={config}/>}
    <div className="index-bottom"><span>등록된 평가자료 기준 · 비교 기준과 출처는 랭킹에서 확인하세요.</span><a href="/workspace">지도와 전체 데이터 보기 →</a></div>
   </section>
   <section id="news"><div className="section-head"><h2>지방정부의 오늘</h2><a href="/workspace">데이터와 함께 읽기 →</a></div>
    {feature?<div className="lead-news"><article><a href={article(feature.id)}><img src={feature.thumbnail||'/editorial/city.jpeg'} alt={feature.thumbnail?feature.title:'도시 전경 이미지'}/><small>tvU 지방정부</small><h1>{feature.title}</h1></a><p>{feature.subtitle}</p><a href={article(feature.id)}>기사 자세히 보기 →</a></article><aside>{stories.slice(1,7).map(s=><a className="portal-story" key={s.id} href={article(s.id)}><small>지방정부 기사</small><h3>{s.title}</h3><p>{s.subtitle}</p></a>)}{stories.length===1&&<p className="portal-empty">새로운 기사를 준비하고 있습니다.</p>}</aside></div>:<p className="portal-empty">발행된 기사를 준비하고 있습니다.</p>}
   </section>
   <section id="videos"><div className="section-head"><h2>TVU 인터뷰·영상</h2><span>현장의 목소리를 만나다</span></div><div className="video-grid">{videos.map(s=><a key={s.id} href={article(s.id)}>{s.thumbnail?<img src={s.thumbnail} alt=""/>:<div className="video-placeholder" aria-hidden="true">▶</div>}<h3>{s.title}</h3></a>)}</div>{!videos.length&&<div className="portal-empty">영상 콘텐츠를 준비하고 있습니다. 등록된 영상 기사는 이곳에 표시됩니다.</div>}</section>
   <section id="index"><div className="section-head"><h2>TVU INDEX — 대한민국 지방정부 랭킹</h2><a href="/workspace">전체 데이터 보기 →</a></div><div className="index-grid">{themes.map(t=><article key={t.id}><h3>{t.title}<small>광역 TOP 5</small></h3>{t.result.rows.slice(0,5).map(r=><a href={leader(r.leader.id)} key={r.leader.id}><b>{r.rank}</b>{r.leader.photo&&<img src={r.leader.photo} alt=""/>}<div><strong>{r.leader.name}</strong><small>{r.leader.role}</small></div><span>{r.score.toFixed(1)}</span></a>)}</article>)}</div></section>
   <section className="portal-data"><h2>숫자 너머, 우리 지역을 만나다</h2><p>지역별 지도와 지자체장 프로필, 육각지표와 원자료를 함께 살펴보세요.</p><a href="/workspace">tvU 데이터랩 열기 ↗</a></section>
  </main><footer><strong>tvU</strong><p>대한민국 지방정부의 오늘을 데이터로 읽습니다.</p><p>평가자료의 기준시점·출처와 산출 기준을 확인해 주세요.<br/>기사와 랭킹은 등록된 공개 자료를 바탕으로 표시합니다.</p><a href="/workspace">데이터랩</a></footer>
 </div>
}
